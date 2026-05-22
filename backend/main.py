from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.connection import engine, SessionLocal, Base
from database.models import ParkingSlot, Vehicle, ParkingLog, SecurityFlag
from routes import vehicle, dashboard, camera
from routes.camera import simulator_instance, manager
from datetime import datetime, timedelta
import asyncio
import math
import traceback

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Parking Surveillance & Dashboard System API",
    description="High-performance FastAPI backend incorporating YOLOv8 and EasyOCR algorithms.",
    version="1.0.0"
)

# CORS configuration for smooth frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(vehicle.router)
app.include_router(dashboard.router)
app.include_router(camera.router)

# Seed database on startup: Populate parking slots
def seed_slots():
    db = SessionLocal()
    try:
        # Check if slots already exist
        slot_count = db.query(ParkingSlot).count()
        if slot_count == 0:
            print("Seeding default parking slots A1-A12 and B1-B12...")
            # Create 24 parking slots
            for section in ["A", "B"]:
                for num in range(1, 13):
                    slot_number = f"{section}{num}"
                    slot = ParkingSlot(slot_number=slot_number, status="EMPTY")
                    db.add(slot)
            db.commit()
            print("Successfully seeded 24 slots!")
    except Exception as e:
        print(f"Error seeding slots: {e}")
    finally:
        db.close()

# Seeding slot run
seed_slots()

# Background task to monitor camera events
async def monitor_camera_events():
    """
    Asynchronous task that polls the live simulator feed for processing events.
    When a car is scanned (entry/exit), it commits the change directly to the database
    and broadcasts a real-time event via WebSockets to the React frontend dashboard!
    """
    print("AI Security Camera background monitor started.")
    while True:
        try:
            # Poll event
            event = simulator_instance.get_last_event()
            if event:
                print(f"[AI CAMERA EVENT] Detected {event['event'].upper()} - Plate: {event['plate_no']}")
                
                db = SessionLocal()
                try:
                    plate_clean = event["plate_no"].strip().upper()
                    
                    # 1. Fetch or create vehicle
                    vehicle_obj = db.query(Vehicle).filter(Vehicle.plate_no == plate_clean).first()
                    if not vehicle_obj:
                        vehicle_obj = Vehicle(
                            plate_no=plate_clean,
                            company=event["company"],
                            model=event["model"],
                            color=event["color"]
                        )
                        db.add(vehicle_obj)
                        db.commit()
                        db.refresh(vehicle_obj)
                        
                    # 2. Check if blacklisted and log security alert
                    if event["is_blacklist"]:
                        # Insert security flag if it doesn't already exist for this event session
                        alert = SecurityFlag(
                            plate_no=plate_clean,
                            reason=event["reason"] or "Security alert flagged",
                            alert_level="HIGH"
                        )
                        db.add(alert)
                        db.commit()
                        print(f"[SECURITY ALERT] Blacklisted vehicle {plate_clean} recorded!")

                    slot_allocated = None
                    duration_hours = 0.0
                    charges = 0.0
                    
                    # 3. Log Entry or Exit
                    if event["event"] == "entry":
                        # Add entry log if not currently parked
                        existing_log = db.query(ParkingLog).filter(
                            ParkingLog.vehicle_id == vehicle_obj.id,
                            ParkingLog.status == "PARKED"
                        ).first()
                        
                        if not existing_log:
                            log = ParkingLog(
                                vehicle_id=vehicle_obj.id,
                                entry_time=datetime.utcnow(),
                                status="PARKED"
                            )
                            db.add(log)
                            
                            # Find and occupy empty slot
                            slot = db.query(ParkingSlot).filter(ParkingSlot.status == "EMPTY").first()
                            if slot:
                                slot.status = "OCCUPIED"
                                slot.vehicle_id = vehicle_obj.id
                                slot_allocated = slot.slot_number
                            db.commit()
                            
                    elif event["event"] == "exit":
                        # Check exit logic
                        log = db.query(ParkingLog).filter(
                            ParkingLog.vehicle_id == vehicle_obj.id,
                            ParkingLog.status == "PARKED"
                        ).first()
                        
                        if log:
                            exit_time = datetime.utcnow()
                            duration_delta = exit_time - log.entry_time
                            duration_hours = round(duration_delta.total_seconds() / 3600.0, 3)
                            
                            # Calculate charges: ₹50/hour, min 1 hour
                            billable_hours = max(1.0, math.ceil(duration_hours * 10) / 10.0)
                            charges = round(billable_hours * 50.0, 2)
                            
                            log.exit_time = exit_time
                            log.duration = duration_hours
                            log.charges = charges
                            log.status = "EXITED"
                            
                            # Release slot
                            slot = db.query(ParkingSlot).filter(ParkingSlot.vehicle_id == vehicle_obj.id).first()
                            if slot:
                                slot.status = "EMPTY"
                                slot.vehicle_id = None
                            db.commit()
                    
                    # 4. Construct live event payload to broadcast via WebSocket
                    ws_payload = {
                        "type": "AI_EVENT",
                        "action": event["event"],
                        "plate_no": plate_clean,
                        "company": event["company"],
                        "model": event["model"],
                        "color": event["color"],
                        "slot": slot_allocated,
                        "is_blacklist": event["is_blacklist"],
                        "reason": event["reason"],
                        "timestamp": datetime.utcnow().isoformat(),
                        "duration": duration_hours,
                        "charges": charges
                    }
                    
                    # Broadcast to all connected dashboard client tabs
                    await manager.broadcast(ws_payload)
                    
                except Exception as e:
                    print(f"Error executing camera DB transaction: {e}")
                    traceback.print_exc()
                finally:
                    db.close()
                    
            # Check every 200 milliseconds for low latency response
            await asyncio.sleep(0.2)
        except Exception as e:
            print(f"Background monitor outer error: {e}")
            await asyncio.sleep(1)

@app.on_event("startup")
async def startup_event():
    # Run the camera monitor in the event loop as a background task
    asyncio.create_task(monitor_camera_events())

@app.get("/")
def read_root():
    return {"message": "AI Parking Surveillance API is active. Navigate to /docs for interactive swagger docs."}
