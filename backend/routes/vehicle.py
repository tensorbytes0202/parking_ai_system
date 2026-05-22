from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import Vehicle, ParkingLog, SecurityFlag, ParkingSlot
from pydantic import BaseModel
from datetime import datetime, timedelta
import math

router = APIRouter(prefix="/api/vehicles", tags=["vehicles"])

# Rate per hour in local currency (e.g., ₹50/hr)
PARKING_RATE_PER_HOUR = 50.0

class VehicleEntrySchema(BaseModel):
    plate_no: str
    company: str | None = None
    model: str | None = None
    color: str | None = None

class VehicleExitSchema(BaseModel):
    plate_no: str

@router.post("/entry")
def vehicle_entry(payload: VehicleEntrySchema, db: Session = Depends(get_db)):
    plate_cleaned = payload.plate_no.strip().upper()
    
    # 1. Fetch or create vehicle
    vehicle = db.query(Vehicle).filter(Vehicle.plate_no == plate_cleaned).first()
    if not vehicle:
        vehicle = Vehicle(
            plate_no=plate_cleaned,
            company=payload.company,
            model=payload.model,
            color=payload.color
        )
        db.add(vehicle)
        db.commit()
        db.refresh(vehicle)
    else:
        # Update attributes in case they changed
        if payload.company: vehicle.company = payload.company
        if payload.model: vehicle.model = payload.model
        if payload.color: vehicle.color = payload.color
        db.commit()

    # 2. Check if already parked
    existing_log = db.query(ParkingLog).filter(
        ParkingLog.vehicle_id == vehicle.id,
        ParkingLog.status == "PARKED"
    ).first()
    
    if existing_log:
        return {"status": "already_parked", "log_id": existing_log.id, "vehicle": vehicle}

    # 3. Create entry parking log
    log = ParkingLog(
        vehicle_id=vehicle.id,
        entry_time=datetime.utcnow(),
        status="PARKED"
    )
    db.add(log)
    
    # 4. Allocate parking slot dynamically
    slot = db.query(ParkingSlot).filter(ParkingSlot.status == "EMPTY").first()
    if slot:
        slot.status = "OCCUPIED"
        slot.vehicle_id = vehicle.id
    
    db.commit()
    db.refresh(log)
    
    return {"status": "success", "action": "entry", "log_id": log.id, "vehicle": vehicle, "slot": slot.slot_number if slot else "LOT FULL"}

@router.post("/exit")
def vehicle_exit(payload: VehicleExitSchema, db: Session = Depends(get_db)):
    plate_cleaned = payload.plate_no.strip().upper()
    
    # 1. Get vehicle
    vehicle = db.query(Vehicle).filter(Vehicle.plate_no == plate_cleaned).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found in database")

    # 2. Get active parking log
    log = db.query(ParkingLog).filter(
        ParkingLog.vehicle_id == vehicle.id,
        ParkingLog.status == "PARKED"
    ).first()
    
    if not log:
        raise HTTPException(status_code=400, detail="Vehicle is not currently parked")

    # 3. Calculate duration and billing charges
    exit_time = datetime.utcnow()
    duration_delta = exit_time - log.entry_time
    duration_hours = duration_delta.total_seconds() / 3600.0
    
    # Round duration upwards to nearest 0.1 hr or min charge 1 hour
    billable_hours = max(1.0, math.ceil(duration_hours * 10) / 10.0)
    charges = round(billable_hours * PARKING_RATE_PER_HOUR, 2)

    # Update log
    log.exit_time = exit_time
    log.duration = round(duration_hours, 3)
    log.charges = charges
    log.status = "EXITED"

    # 4. Release parking slot
    slot = db.query(ParkingSlot).filter(ParkingSlot.vehicle_id == vehicle.id).first()
    if slot:
        slot.status = "EMPTY"
        slot.vehicle_id = None

    db.commit()
    db.refresh(log)

    return {
        "status": "success",
        "action": "exit",
        "log_id": log.id,
        "entry_time": log.entry_time,
        "exit_time": log.exit_time,
        "duration_hours": log.duration,
        "charges": log.charges,
        "vehicle": vehicle
    }

@router.get("/search")
def search_vehicles(
    q: str = Query(None, description="Search query matching plate, brand, color, or model"),
    db: Session = Depends(get_db)
):
    query = db.query(ParkingLog).join(Vehicle)
    
    if q:
        q_clean = f"%{q.strip().upper()}%"
        query = query.filter(
            (Vehicle.plate_no.like(q_clean)) |
            (Vehicle.company.like(q_clean)) |
            (Vehicle.model.like(q_clean)) |
            (Vehicle.color.like(q_clean))
        )
        
    logs = query.order_by(ParkingLog.entry_time.desc()).limit(100).all()
    
    results = []
    for log in logs:
        # Get active slot
        slot = db.query(ParkingSlot).filter(ParkingSlot.vehicle_id == log.vehicle.id).first()
        results.append({
            "id": log.id,
            "plate_no": log.vehicle.plate_no,
            "company": log.vehicle.company,
            "model": log.vehicle.model,
            "color": log.vehicle.color,
            "entry_time": log.entry_time,
            "exit_time": log.exit_time,
            "duration": log.duration,
            "charges": log.charges,
            "status": log.status,
            "slot_number": slot.slot_number if slot and log.status == "PARKED" else None
        })
    return results

@router.get("/active")
def active_parked_vehicles(db: Session = Depends(get_db)):
    active_slots = db.query(ParkingSlot).filter(ParkingSlot.status == "OCCUPIED").all()
    results = []
    for slot in active_slots:
        if slot.vehicle:
            # Find matching active log
            log = db.query(ParkingLog).filter(
                ParkingLog.vehicle_id == slot.vehicle_id,
                ParkingLog.status == "PARKED"
            ).first()
            
            results.append({
                "slot_number": slot.slot_number,
                "plate_no": slot.vehicle.plate_no,
                "company": slot.vehicle.company,
                "model": slot.vehicle.model,
                "color": slot.vehicle.color,
                "entry_time": log.entry_time if log else slot.vehicle.created_at
            })
    return results
