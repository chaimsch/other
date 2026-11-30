from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, text
from sqlalchemy.orm import sessionmaker, relationship, declarative_base
import os

_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_DEFAULT_DB = os.path.join(_BASE_DIR, "data", "washdesk.db")
os.makedirs(os.path.dirname(_DEFAULT_DB), exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///" + _DEFAULT_DB)
_connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=_connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Settings(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True)
    business_name = Column(String, default="My Car Wash")
    password_hash = Column(String)
    payroll_overhead_pct = Column(Float, default=18.0)
    typical_shift_hours = Column(Float, default=8.0)
    setup_complete = Column(Boolean, default=False)
    demo_mode = Column(Boolean, default=False)
    skip_auto_seed = Column(Boolean, default=False)
    roboflow_api_key = Column(String, nullable=True)
    roboflow_model_id = Column(String, default="coco/50")


class AuthSession(Base):
    __tablename__ = "auth_sessions"
    token = Column(String, primary_key=True)
    created_at = Column(DateTime)
    expires_at = Column(DateTime)


class Bay(Base):
    __tablename__ = "bays"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    type = Column(String, default="automatic")  # self-serve, automatic, detail
    max_time_small = Column(Float, default=10.0)
    max_time_medium = Column(Float, default=12.0)
    max_time_large = Column(Float, default=15.0)
    cameras = relationship("Camera", back_populates="bay")


class Camera(Base):
    __tablename__ = "cameras"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    rtsp_url = Column(String, default="")
    role = Column(String, default="bay")  # entry, bay, exit, overview
    bay_id = Column(Integer, ForeignKey("bays.id"), nullable=True)
    bay = relationship("Bay", back_populates="cameras")
    model_type = Column(String, default="yolo")
    last_tested_ok = Column(Boolean, nullable=True)
    last_tested_at = Column(DateTime, nullable=True)
    last_test_message = Column(String, nullable=True)


class Employee(Base):
    __tablename__ = "employees"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    hourly_rate = Column(Float)
    role = Column(String, default="Washer")
    face_embedding = Column(Text, nullable=True)
    photo_path = Column(String, nullable=True)
    active = Column(Boolean, default=True)


class Consumable(Base):
    __tablename__ = "consumables"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    unit = Column(String, default="bottle")
    cost_per_unit = Column(Float, default=0.0)
    usage_small = Column(Float, default=0.0)
    usage_medium = Column(Float, default=0.0)
    usage_large = Column(Float, default=0.0)


class Package(Base):
    __tablename__ = "packages"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    price = Column(Float, default=0.0)
    description = Column(String, default="")
    included_supply_ids = Column(Text, default="[]")  # JSON list of consumable ids


class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    bay_id = Column(Integer, ForeignKey("bays.id"), nullable=True)
    package_id = Column(Integer, ForeignKey("packages.id"), nullable=True)
    car_size = Column(String)  # small, medium, large
    entry_time = Column(DateTime)
    exit_time = Column(DateTime, nullable=True)
    duration_minutes = Column(Float, nullable=True)
    employee_ids = Column(Text, nullable=True)
    alerted = Column(Boolean, default=False)
    alert_message = Column(Text, nullable=True)
    labor_cost = Column(Float, nullable=True)
    consumable_cost = Column(Float, nullable=True)
    revenue = Column(Float, nullable=True)
    profit = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)


Base.metadata.create_all(bind=engine)


def migrate_schema():
    """Add new columns to existing SQLite databases without wiping data."""
    with engine.begin() as conn:
        rows = conn.execute(text("PRAGMA table_info(settings)")).fetchall()
        cols = {r[1] for r in rows}
        if "roboflow_api_key" not in cols:
            conn.execute(text("ALTER TABLE settings ADD COLUMN roboflow_api_key VARCHAR"))
        if "roboflow_model_id" not in cols:
            conn.execute(text("ALTER TABLE settings ADD COLUMN roboflow_model_id VARCHAR DEFAULT 'coco/50'"))
