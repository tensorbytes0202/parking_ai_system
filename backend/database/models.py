from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .connection import Base

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    plate_no = Column(String, unique=True, index=True, nullable=False)
    company = Column(String, nullable=True)
    model = Column(String, nullable=True)
    color = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    logs = relationship("ParkingLog", back_populates="vehicle")
    slots = relationship("ParkingSlot", back_populates="vehicle")

class ParkingLog(Base):
    __tablename__ = "parking_logs"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    entry_time = Column(DateTime, default=datetime.utcnow, nullable=False)
    exit_time = Column(DateTime, nullable=True)
    duration = Column(Float, nullable=True) # Duration in hours
    charges = Column(Float, nullable=True)
    status = Column(String, default="PARKED") # "PARKED", "EXITED"

    # Relationships
    vehicle = relationship("Vehicle", back_populates="logs")

class SecurityFlag(Base):
    __tablename__ = "security_flags"

    id = Column(Integer, primary_key=True, index=True)
    plate_no = Column(String, index=True, nullable=False)
    reason = Column(String, nullable=False)
    alert_level = Column(String, default="HIGH") # "HIGH", "MEDIUM", "LOW"
    timestamp = Column(DateTime, default=datetime.utcnow)

class ParkingSlot(Base):
    __tablename__ = "parking_slots"

    id = Column(Integer, primary_key=True, index=True)
    slot_number = Column(String, unique=True, index=True, nullable=False)
    status = Column(String, default="EMPTY") # "EMPTY", "OCCUPIED"
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=True)

    # Relationships
    vehicle = relationship("Vehicle", back_populates="slots")
