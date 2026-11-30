from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Request, Response, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse, JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime, timedelta
from pathlib import Path
from contextlib import asynccontextmanager
from collections import defaultdict
from urllib.parse import urlparse
import json, os, re, sys, uuid, secrets, csv, io, urllib.request, urllib.error

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from models import SessionLocal, Settings, AuthSession, Bay, Camera, Employee, Consumable, Package, Event, migrate_schema
from seed import (
    VALID_SIZES, DEFAULT_PASSWORD, DEFAULT_USERNAME,
    compute_costs, seed_demo, seed_if_empty, ensure_settings, clear_business_data,
    hash_password, verify_password,
)

FRONTEND_DIR = (BASE_DIR.parent / "frontend").resolve()
UPLOAD_DIR = BASE_DIR / "uploads"
SESSION_HOURS = 14 * 24
COOKIE = "washdesk_session"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    migrate_schema()
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(title="WashDesk", version="2.0", lifespan=lifespan)


# ---------- Auth ----------
def _new_session(db: Session) -> str:
    token = secrets.token_urlsafe(32)
    now = datetime.now()
    db.add(AuthSession(token=token, created_at=now, expires_at=now + timedelta(hours=SESSION_HOURS)))
    db.commit()
    return token


def current_settings(request: Request, db: Session = Depends(get_db)) -> Settings:
    token = request.cookies.get(COOKIE)
    if not token:
        raise HTTPException(status_code=401, detail="Please sign in.")
    session = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not session or session.expires_at < datetime.now():
        raise HTTPException(status_code=401, detail="Please sign in.")
    settings = db.query(Settings).first()
    if not settings:
        settings = ensure_settings(db)
    return settings


class LoginIn(BaseModel):
    username: str
    password: str


@app.post("/api/auth/login")
def login(body: LoginIn, response: Response, db: Session = Depends(get_db)):
    settings = ensure_settings(db)
    username = (body.username or "").strip().lower()
    if username != DEFAULT_USERNAME or not verify_password(body.password, settings.password_hash or ""):
        raise HTTPException(status_code=401, detail="That username or password is not right.")
    token = _new_session(db)
    response.set_cookie(COOKIE, token, httponly=True, samesite="lax", max_age=SESSION_HOURS * 3600, path="/")
    return {"ok": True, "username": DEFAULT_USERNAME, "setup_complete": settings.setup_complete, "demo_mode": settings.demo_mode}


@app.post("/api/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(COOKIE)
    if token:
        db.query(AuthSession).filter(AuthSession.token == token).delete()
        db.commit()
    response.delete_cookie(COOKIE, path="/")
    return {"ok": True}


@app.get("/api/auth/me")
def me(request: Request, db: Session = Depends(get_db)):
    token = request.cookies.get(COOKIE)
    if not token:
        return {"authenticated": False}
    session = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not session or session.expires_at < datetime.now():
        return {"authenticated": False}
    settings = ensure_settings(db)
    return {
        "authenticated": True,
        "username": DEFAULT_USERNAME,
        "business_name": settings.business_name,
        "setup_complete": settings.setup_complete,
        "demo_mode": settings.demo_mode,
        "default_username": DEFAULT_USERNAME,
        "default_password_hint": DEFAULT_PASSWORD if verify_password(DEFAULT_PASSWORD, settings.password_hash or "") else None,
    }


class PasswordIn(BaseModel):
    current_password: str
    new_password: str


@app.post("/api/auth/password")
def change_password(body: PasswordIn, settings: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    if not verify_password(body.current_password, settings.password_hash or ""):
        raise HTTPException(status_code=400, detail="Current password is not right.")
    if len(body.new_password or "") < 6:
        raise HTTPException(status_code=400, detail="New password should be at least 6 characters.")
    settings.password_hash = hash_password(body.new_password)
    db.commit()
    return {"ok": True}


# ---------- Settings / setup / demo ----------
class SettingsIn(BaseModel):
    business_name: Optional[str] = None
    payroll_overhead_pct: Optional[float] = None
    typical_shift_hours: Optional[float] = None
    setup_complete: Optional[bool] = None
    roboflow_api_key: Optional[str] = None
    clear_roboflow_api_key: Optional[bool] = None
    roboflow_model_id: Optional[str] = None


DEFAULT_ROBOFLOW_MODEL = "coco/50"


def settings_out(s: Settings):
    key = s.roboflow_api_key or ""
    return {
        "business_name": s.business_name,
        "payroll_overhead_pct": s.payroll_overhead_pct,
        "typical_shift_hours": s.typical_shift_hours,
        "setup_complete": s.setup_complete,
        "demo_mode": s.demo_mode,
        "username": DEFAULT_USERNAME,
        "using_default_password": verify_password(DEFAULT_PASSWORD, s.password_hash or ""),
        "default_password": DEFAULT_PASSWORD if verify_password(DEFAULT_PASSWORD, s.password_hash or "") else None,
        "roboflow_api_key_set": bool(key),
        "roboflow_api_key_hint": ("••••" + key[-4:]) if len(key) >= 4 else (None if not key else "••••"),
        "roboflow_model_id": s.roboflow_model_id or DEFAULT_ROBOFLOW_MODEL,
    }


@app.get("/api/settings")
def get_settings(settings: Settings = Depends(current_settings)):
    return settings_out(settings)


@app.put("/api/settings")
def update_settings(body: SettingsIn, settings: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    if body.business_name is not None:
        settings.business_name = body.business_name.strip() or settings.business_name
    if body.payroll_overhead_pct is not None:
        settings.payroll_overhead_pct = max(0.0, float(body.payroll_overhead_pct))
    if body.typical_shift_hours is not None:
        settings.typical_shift_hours = max(1.0, float(body.typical_shift_hours))
    if body.setup_complete is not None:
        settings.setup_complete = body.setup_complete
    if body.clear_roboflow_api_key:
        settings.roboflow_api_key = None
    elif body.roboflow_api_key is not None and body.roboflow_api_key.strip():
        settings.roboflow_api_key = body.roboflow_api_key.strip()
    if body.roboflow_model_id is not None:
        mid = body.roboflow_model_id.strip() or DEFAULT_ROBOFLOW_MODEL
        settings.roboflow_model_id = mid
    db.commit()
    db.refresh(settings)
    return settings_out(settings)


@app.post("/api/setup/complete")
def complete_setup(settings: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    settings.setup_complete = True
    settings.demo_mode = False
    db.commit()
    return settings_out(settings)


@app.post("/api/demo/load")
def load_demo(settings: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    seed_demo(db)
    db.refresh(settings)
    return settings_out(db.query(Settings).first())


@app.post("/api/demo/clear")
def clear_demo(settings: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    clear_business_data(db)
    s = db.query(Settings).first()
    s.business_name = "My Car Wash"
    s.setup_complete = False
    s.demo_mode = False
    s.skip_auto_seed = True
    s.payroll_overhead_pct = 18.0
    s.typical_shift_hours = 8.0
    db.commit()
    return settings_out(s)


# ---------- Serializers ----------
def bay_out(b: Bay):
    return {
        "id": b.id, "name": b.name, "type": b.type,
        "max_time_small": b.max_time_small, "max_time_medium": b.max_time_medium, "max_time_large": b.max_time_large,
    }


def camera_out(c: Camera):
    return {
        "id": c.id, "name": c.name, "rtsp_url": c.rtsp_url, "role": c.role, "bay_id": c.bay_id,
        "model_type": c.model_type, "last_tested_ok": c.last_tested_ok,
        "last_tested_at": c.last_tested_at.isoformat() if c.last_tested_at else None,
        "last_test_message": c.last_test_message,
    }


def employee_out(e: Employee):
    photo = None
    if e.photo_path:
        photo = "/uploads/" + Path(e.photo_path).name
    return {"id": e.id, "name": e.name, "hourly_rate": e.hourly_rate, "role": e.role, "photo_url": photo, "active": e.active}


def supply_out(c: Consumable):
    return {
        "id": c.id, "name": c.name, "unit": c.unit, "cost_per_unit": c.cost_per_unit,
        "usage_small": c.usage_small, "usage_medium": c.usage_medium, "usage_large": c.usage_large,
        "cost_small": round((c.cost_per_unit or 0) * (c.usage_small or 0), 2),
        "cost_medium": round((c.cost_per_unit or 0) * (c.usage_medium or 0), 2),
        "cost_large": round((c.cost_per_unit or 0) * (c.usage_large or 0), 2),
    }


def package_out(p: Package):
    try:
        ids = json.loads(p.included_supply_ids or "[]")
    except json.JSONDecodeError:
        ids = []
    return {"id": p.id, "name": p.name, "price": p.price, "description": p.description, "included_supply_ids": ids}


def parse_ids(raw) -> List[int]:
    if not raw:
        return []
    if isinstance(raw, list):
        return [int(x) for x in raw]
    try:
        return [int(x) for x in json.loads(raw)]
    except (json.JSONDecodeError, TypeError, ValueError):
        return []


def wash_out(e: Event, db: Session = None, bays=None, packages=None, employees=None):
    ids = parse_ids(e.employee_ids)
    names = []
    if employees:
        names = [employees[i].name for i in ids if i in employees]
    elif db is not None and ids:
        names = [r.name for r in db.query(Employee).filter(Employee.id.in_(ids)).all()]
    bay_name = None
    if e.bay_id:
        if bays and e.bay_id in bays:
            bay_name = bays[e.bay_id].name
        elif db is not None:
            b = db.query(Bay).filter(Bay.id == e.bay_id).first()
            bay_name = b.name if b else None
    package_name = None
    package_price = None
    if e.package_id:
        if packages and e.package_id in packages:
            package_name = packages[e.package_id].name
            package_price = packages[e.package_id].price
        elif db is not None:
            p = db.query(Package).filter(Package.id == e.package_id).first()
            if p:
                package_name, package_price = p.name, p.price
    return {
        "id": e.id, "bay_id": e.bay_id, "bay_name": bay_name, "package_id": e.package_id,
        "package_name": package_name, "package_price": package_price, "car_size": e.car_size,
        "entry_time": e.entry_time.isoformat() if e.entry_time else None,
        "exit_time": e.exit_time.isoformat() if e.exit_time else None,
        "duration_minutes": e.duration_minutes, "employee_ids": ids, "employee_names": names,
        "alerted": e.alerted, "alert_message": e.alert_message,
        "labor_cost": e.labor_cost, "consumable_cost": e.consumable_cost,
        "revenue": e.revenue, "profit": e.profit, "notes": e.notes,
        "in_progress": e.exit_time is None,
    }


# ---------- Bays ----------
class BayIn(BaseModel):
    name: str
    type: str = "automatic"
    max_time_small: float = 10
    max_time_medium: float = 12
    max_time_large: float = 15


@app.get("/api/bays")
def list_bays(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    return [bay_out(b) for b in db.query(Bay).order_by(Bay.id).all()]


@app.post("/api/bays")
def create_bay(body: BayIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    if db.query(Bay).filter(Bay.name == body.name.strip()).first():
        raise HTTPException(400, "A bay with that name already exists.")
    row = Bay(name=body.name.strip(), type=body.type, max_time_small=body.max_time_small,
              max_time_medium=body.max_time_medium, max_time_large=body.max_time_large)
    db.add(row); db.commit(); db.refresh(row)
    return bay_out(row)


@app.put("/api/bays/{bay_id}")
def update_bay(bay_id: int, body: BayIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Bay).filter(Bay.id == bay_id).first()
    if not row:
        raise HTTPException(404, "Bay not found.")
    other = db.query(Bay).filter(Bay.name == body.name.strip(), Bay.id != bay_id).first()
    if other:
        raise HTTPException(400, "A bay with that name already exists.")
    row.name, row.type = body.name.strip(), body.type
    row.max_time_small, row.max_time_medium, row.max_time_large = body.max_time_small, body.max_time_medium, body.max_time_large
    db.commit(); db.refresh(row)
    return bay_out(row)


@app.delete("/api/bays/{bay_id}")
def delete_bay(bay_id: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Bay).filter(Bay.id == bay_id).first()
    if not row:
        raise HTTPException(404, "Bay not found.")
    db.query(Camera).filter(Camera.bay_id == bay_id).update({Camera.bay_id: None})
    db.delete(row); db.commit()
    return {"ok": True}


# ---------- Employees ----------
@app.get("/api/employees")
def list_employees(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    return [employee_out(e) for e in db.query(Employee).order_by(Employee.name).all()]


def _save_photo(photo: UploadFile) -> Optional[str]:
    if not photo or not photo.filename:
        return None
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    raw = Path(photo.filename).name
    safe = re.sub(r"[^A-Za-z0-9._-]", "_", raw)
    stem, ext = os.path.splitext(safe)
    if ext.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
        ext = ".img"
    dest = UPLOAD_DIR / f"{stem or 'photo'}_{uuid.uuid4().hex[:8]}{ext}"
    dest.write_bytes(photo.file.read() if hasattr(photo, "file") else b"")
    return str(dest)


@app.post("/api/employees")
async def create_employee(
    name: str = Form(...),
    hourly_rate: float = Form(...),
    role: str = Form("Washer"),
    photo: UploadFile = File(None),
    _: Settings = Depends(current_settings),
    db: Session = Depends(get_db),
):
    photo_path = None
    if photo and photo.filename:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        raw = Path(photo.filename).name
        safe = re.sub(r"[^A-Za-z0-9._-]", "_", raw)
        stem, ext = os.path.splitext(safe)
        if ext.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            ext = ".img"
        dest = UPLOAD_DIR / f"{stem or 'photo'}_{uuid.uuid4().hex[:8]}{ext}"
        dest.write_bytes(await photo.read())
        photo_path = str(dest)
    row = Employee(name=name.strip(), hourly_rate=hourly_rate, role=role or "Washer", photo_path=photo_path)
    db.add(row); db.commit(); db.refresh(row)
    return employee_out(row)


@app.put("/api/employees/{emp_id}")
async def update_employee(
    emp_id: int,
    name: str = Form(...),
    hourly_rate: float = Form(...),
    role: str = Form("Washer"),
    active: bool = Form(True),
    photo: UploadFile = File(None),
    _: Settings = Depends(current_settings),
    db: Session = Depends(get_db),
):
    row = db.query(Employee).filter(Employee.id == emp_id).first()
    if not row:
        raise HTTPException(404, "Employee not found.")
    row.name, row.hourly_rate, row.role, row.active = name.strip(), hourly_rate, role or row.role, active
    if photo and photo.filename:
        raw = Path(photo.filename).name
        safe = re.sub(r"[^A-Za-z0-9._-]", "_", raw)
        stem, ext = os.path.splitext(safe)
        if ext.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            ext = ".img"
        dest = UPLOAD_DIR / f"{stem or 'photo'}_{uuid.uuid4().hex[:8]}{ext}"
        dest.write_bytes(await photo.read())
        row.photo_path = str(dest)
    db.commit(); db.refresh(row)
    return employee_out(row)


@app.delete("/api/employees/{emp_id}")
def delete_employee(emp_id: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Employee).filter(Employee.id == emp_id).first()
    if not row:
        raise HTTPException(404, "Employee not found.")
    db.delete(row); db.commit()
    return {"ok": True}


# ---------- Cameras ----------
class CameraIn(BaseModel):
    name: str
    rtsp_url: str = ""
    role: str = "bay"
    bay_id: Optional[int] = None
    model_type: str = "yolo"


@app.get("/api/cameras")
def list_cameras(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    return [camera_out(c) for c in db.query(Camera).order_by(Camera.id).all()]


@app.post("/api/cameras")
def create_camera(body: CameraIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = Camera(name=body.name.strip(), rtsp_url=body.rtsp_url.strip(), role=body.role,
                 bay_id=body.bay_id, model_type=body.model_type or "yolo")
    db.add(row); db.commit(); db.refresh(row)
    return camera_out(row)


@app.put("/api/cameras/{cam_id}")
def update_camera(cam_id: int, body: CameraIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Camera).filter(Camera.id == cam_id).first()
    if not row:
        raise HTTPException(404, "Camera not found.")
    row.name, row.rtsp_url, row.role, row.bay_id = body.name.strip(), body.rtsp_url.strip(), body.role, body.bay_id
    row.model_type = body.model_type or row.model_type
    db.commit(); db.refresh(row)
    return camera_out(row)


@app.delete("/api/cameras/{cam_id}")
def delete_camera(cam_id: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Camera).filter(Camera.id == cam_id).first()
    if not row:
        raise HTTPException(404, "Camera not found.")
    db.delete(row); db.commit()
    return {"ok": True}


@app.post("/api/cameras/{cam_id}/test")
def test_camera(cam_id: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Camera).filter(Camera.id == cam_id).first()
    if not row:
        raise HTTPException(404, "Camera not found.")
    url = (row.rtsp_url or "").strip()
    row.last_tested_at = datetime.now()
    if not url:
        row.last_tested_ok = False
        row.last_test_message = "Add a stream address first (it usually starts with rtsp:// or http://)."
    else:
        parsed = urlparse(url)
        if parsed.scheme not in ("rtsp", "rtsps", "http", "https"):
            row.last_tested_ok = False
            row.last_test_message = "That address should start with rtsp:// or http://."
        elif not parsed.netloc:
            row.last_tested_ok = False
            row.last_test_message = "That address is missing the camera's host name or IP."
        else:
            row.last_tested_ok = True
            if parsed.scheme in ("rtsp", "rtsps"):
                row.last_test_message = (
                    "The address looks valid. This online WashDesk server cannot watch a live RTSP "
                    "feed on your shop's Wi-Fi unless the camera is reachable from the internet "
                    "(port forwarding) or you run WashDesk on a computer at the wash. You can still "
                    "save the address and count cars by uploading a snapshot."
                )
            else:
                row.last_test_message = (
                    "The address looks valid. If this is a public snapshot (http/https) link, "
                    "WashDesk can try to count cars in it. A local 192.168… address is only "
                    "reachable from a computer on the same shop network."
                )
    db.commit(); db.refresh(row)
    return camera_out(row)


# ---------- Supplies ----------
class SupplyIn(BaseModel):
    name: str
    unit: str = "oz"
    cost_per_unit: float = 0
    usage_small: float = 0
    usage_medium: float = 0
    usage_large: float = 0


@app.get("/api/supplies")
def list_supplies(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    return [supply_out(c) for c in db.query(Consumable).order_by(Consumable.name).all()]


@app.post("/api/supplies")
def create_supply(body: SupplyIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = Consumable(**body.model_dump())
    row.name = body.name.strip()
    db.add(row); db.commit(); db.refresh(row)
    return supply_out(row)


@app.put("/api/supplies/{sid}")
def update_supply(sid: int, body: SupplyIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Consumable).filter(Consumable.id == sid).first()
    if not row:
        raise HTTPException(404, "Supply not found.")
    for k, v in body.model_dump().items():
        setattr(row, k, v.strip() if k in ("name", "unit") and isinstance(v, str) else v)
    db.commit(); db.refresh(row)
    return supply_out(row)


@app.delete("/api/supplies/{sid}")
def delete_supply(sid: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Consumable).filter(Consumable.id == sid).first()
    if not row:
        raise HTTPException(404, "Supply not found.")
    db.delete(row); db.commit()
    return {"ok": True}


# ---------- Packages ----------
class PackageIn(BaseModel):
    name: str
    price: float
    description: str = ""
    included_supply_ids: List[int] = Field(default_factory=list)


@app.get("/api/packages")
def list_packages(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    return [package_out(p) for p in db.query(Package).order_by(Package.price).all()]


@app.post("/api/packages")
def create_package(body: PackageIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    if db.query(Package).filter(Package.name == body.name.strip()).first():
        raise HTTPException(400, "A package with that name already exists.")
    row = Package(name=body.name.strip(), price=body.price, description=body.description or "",
                  included_supply_ids=json.dumps(body.included_supply_ids or []))
    db.add(row); db.commit(); db.refresh(row)
    return package_out(row)


@app.put("/api/packages/{pid}")
def update_package(pid: int, body: PackageIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Package).filter(Package.id == pid).first()
    if not row:
        raise HTTPException(404, "Package not found.")
    row.name, row.price, row.description = body.name.strip(), body.price, body.description or ""
    row.included_supply_ids = json.dumps(body.included_supply_ids or [])
    db.commit(); db.refresh(row)
    return package_out(row)


@app.delete("/api/packages/{pid}")
def delete_package(pid: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    row = db.query(Package).filter(Package.id == pid).first()
    if not row:
        raise HTTPException(404, "Package not found.")
    db.delete(row); db.commit()
    return {"ok": True}


# ---------- Washes ----------
class WashIn(BaseModel):
    bay_id: int
    package_id: Optional[int] = None
    car_size: str = "medium"
    entry_time: Optional[datetime] = None
    exit_time: Optional[datetime] = None
    employee_ids: List[int] = Field(default_factory=list)
    notes: Optional[str] = None


def _apply_wash(db, ev: Event, in_progress=False):
    if ev.car_size not in VALID_SIZES:
        raise HTTPException(400, "Car size must be small, medium, or large.")
    bay = db.query(Bay).filter(Bay.id == ev.bay_id).first()
    package = db.query(Package).filter(Package.id == ev.package_id).first() if ev.package_id else None
    ids = parse_ids(ev.employee_ids)
    if in_progress or not ev.exit_time:
        ev.duration_minutes = None
        ev.labor_cost = None
        ev.profit = None
        ev.revenue = package.price if package else 0
        _, cons, revenue, _, alerted, msg = compute_costs(db, ev.car_size, None, ids, bay, package)
        ev.consumable_cost = cons
        ev.revenue = revenue
        ev.alerted = False
        ev.alert_message = None
        return ev
    duration = (ev.exit_time - ev.entry_time).total_seconds() / 60.0
    if duration < 0:
        raise HTTPException(400, "Finish time must be after the start time.")
    labor, cons, revenue, profit, alerted, msg = compute_costs(db, ev.car_size, duration, ids, bay, package)
    ev.duration_minutes = round(duration, 1)
    ev.labor_cost, ev.consumable_cost = labor, cons
    ev.revenue, ev.profit = revenue, profit
    ev.alerted, ev.alert_message = alerted, msg
    return ev


@app.get("/api/washes")
def list_washes(limit: int = 300, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    bays = {b.id: b for b in db.query(Bay).all()}
    packages = {p.id: p for p in db.query(Package).all()}
    employees = {e.id: e for e in db.query(Employee).all()}
    rows = db.query(Event).order_by(Event.entry_time.desc()).limit(limit).all()
    return [wash_out(e, bays=bays, packages=packages, employees=employees) for e in rows]


@app.post("/api/washes")
def create_wash(body: WashIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    ev = Event(
        bay_id=body.bay_id, package_id=body.package_id, car_size=body.car_size,
        entry_time=body.entry_time or datetime.now(), exit_time=body.exit_time,
        employee_ids=json.dumps(body.employee_ids or []), notes=body.notes,
    )
    _apply_wash(db, ev, in_progress=body.exit_time is None)
    db.add(ev); db.commit(); db.refresh(ev)
    return wash_out(ev, db=db)


@app.put("/api/washes/{wid}")
def update_wash(wid: int, body: WashIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == wid).first()
    if not ev:
        raise HTTPException(404, "Wash not found.")
    ev.bay_id, ev.package_id, ev.car_size = body.bay_id, body.package_id, body.car_size
    ev.entry_time = body.entry_time or ev.entry_time
    ev.exit_time = body.exit_time
    ev.employee_ids = json.dumps(body.employee_ids or [])
    ev.notes = body.notes
    _apply_wash(db, ev, in_progress=body.exit_time is None)
    db.commit(); db.refresh(ev)
    return wash_out(ev, db=db)


@app.delete("/api/washes/{wid}")
def delete_wash(wid: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == wid).first()
    if not ev:
        raise HTTPException(404, "Wash not found.")
    db.delete(ev); db.commit()
    return {"ok": True}


class SimulateIn(BaseModel):
    bay_id: int
    package_id: Optional[int] = None
    car_size: str = "medium"
    duration_min: float = 11.0
    employee_ids: List[int] = Field(default_factory=list)


@app.post("/api/washes/simulate")
def simulate_wash(body: SimulateIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    entry = datetime.now() - timedelta(minutes=body.duration_min)
    ev = Event(
        bay_id=body.bay_id, package_id=body.package_id, car_size=body.car_size,
        entry_time=entry, exit_time=datetime.now(),
        employee_ids=json.dumps(body.employee_ids or []),
    )
    _apply_wash(db, ev)
    db.add(ev); db.commit(); db.refresh(ev)
    return wash_out(ev, db=db)


class StartWashIn(BaseModel):
    bay_id: int
    package_id: Optional[int] = None
    car_size: str = "medium"
    employee_ids: List[int] = Field(default_factory=list)


@app.post("/api/washes/start")
def start_wash(body: StartWashIn, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    open_one = db.query(Event).filter(Event.bay_id == body.bay_id, Event.exit_time.is_(None)).first()
    if open_one:
        raise HTTPException(400, "That bay already has a car in it. Finish or delete that wash first.")
    ev = Event(
        bay_id=body.bay_id, package_id=body.package_id, car_size=body.car_size,
        entry_time=datetime.now(), exit_time=None,
        employee_ids=json.dumps(body.employee_ids or []),
    )
    _apply_wash(db, ev, in_progress=True)
    db.add(ev); db.commit(); db.refresh(ev)
    return wash_out(ev, db=db)


@app.post("/api/washes/{wid}/finish")
def finish_wash(wid: int, _: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    ev = db.query(Event).filter(Event.id == wid).first()
    if not ev:
        raise HTTPException(404, "Wash not found.")
    ev.exit_time = datetime.now()
    _apply_wash(db, ev)
    db.commit(); db.refresh(ev)
    return wash_out(ev, db=db)


# ---------- Dashboard & reports ----------
def _flag(avg_min, team_avg):
    if team_avg <= 0:
        return "green"
    ratio = avg_min / team_avg
    if ratio <= 1.05:
        return "green"
    if ratio <= 1.15:
        return "yellow"
    return "red"


@app.get("/api/dashboard")
def dashboard(_: Settings = Depends(current_settings), db: Session = Depends(get_db)):
    now = datetime.now()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    bays = db.query(Bay).order_by(Bay.id).all()
    packages = {p.id: p for p in db.query(Package).all()}
    employees = {e.id: e for e in db.query(Employee).all()}
    events = db.query(Event).all()
    done = [e for e in events if e.exit_time is not None]
    today = [e for e in done if e.entry_time and e.entry_time >= today_start]
    live = [e for e in events if e.exit_time is None]

    def avg(rows, attr):
        vals = [getattr(r, attr) or 0 for r in rows]
        return round(sum(vals) / len(vals), 2) if vals else 0

    week_start = today_start - timedelta(days=7)
    week = [e for e in done if e.entry_time and e.entry_time >= week_start]
    # After hours or a quiet morning shouldn't empty the headline numbers.
    if len(today) >= 8:
        kpi_src = today
        kpi_scope = "today"
    elif week:
        kpi_src = week
        kpi_scope = "week"
    else:
        kpi_src = done
        kpi_scope = "all_demo_days"

    cars_today = len(today) + sum(1 for e in live if not e.entry_time or e.entry_time >= today_start)
    avg_min = round(sum(e.duration_minutes or 0 for e in kpi_src) / len(kpi_src), 1) if kpi_src else 0
    if kpi_src:
        cost = round(sum((e.labor_cost or 0) + (e.consumable_cost or 0) for e in kpi_src) / len(kpi_src), 2)
        profit = round(sum(e.profit or 0 for e in kpi_src) / len(kpi_src), 2)
        labor_total = round(sum(e.labor_cost or 0 for e in kpi_src), 2)
        supply_total = round(sum(e.consumable_cost or 0 for e in kpi_src), 2)
        revenue_today = round(sum(e.revenue or 0 for e in today), 2)
    else:
        cost = profit = labor_total = supply_total = revenue_today = 0

    hours = list(range(8, 19))
    hour_counts = {h: 0 for h in hours}
    for e in kpi_src:
        if e.entry_time:
            h = e.entry_time.hour
            if h in hour_counts:
                hour_counts[h] += 1
    day_span = {e.entry_time.date() for e in kpi_src if e.entry_time} or {today_start.date()}
    n_days = max(1, len(day_span))
    if kpi_scope == "today":
        cars_per_hour = [{"hour": f"{h}:00", "count": hour_counts[h]} for h in hours]
    else:
        cars_per_hour = [{"hour": f"{h}:00", "count": round(hour_counts[h] / n_days, 1)} for h in hours]

    # busiest-times heatmap: last 7 days x hours
    heatmap = []
    for dback in range(6, -1, -1):
        day = (today_start - timedelta(days=dback)).date()
        row = []
        for h in hours:
            n = sum(1 for e in done if e.entry_time and e.entry_time.date() == day and e.entry_time.hour == h)
            row.append(n)
        heatmap.append({"date": day.isoformat(), "label": day.strftime("%a %-d"), "counts": row})

    # bay board
    board = []
    alerts = []
    for bay in bays:
        ev = next((e for e in live if e.bay_id == bay.id), None)
        if not ev:
            board.append({"id": bay.id, "name": bay.name, "type": bay.type, "status": "free"})
            continue
        elapsed = (now - ev.entry_time).total_seconds() / 60.0 if ev.entry_time else 0
        threshold = getattr(bay, f"max_time_{ev.car_size}", 12.0)
        over = elapsed - threshold
        status = "overtime" if over > 0 else "busy"
        names = [employees[i].name for i in parse_ids(ev.employee_ids) if i in employees]
        pkg = packages.get(ev.package_id)
        item = {
            "id": bay.id, "name": bay.name, "type": bay.type, "status": status,
            "wash_id": ev.id, "car_size": ev.car_size, "package_name": pkg.name if pkg else None,
            "elapsed_min": round(elapsed, 1), "standard_min": threshold,
            "over_by": round(over, 1) if over > 0 else 0, "employee_names": names,
            "entry_time": ev.entry_time.isoformat() if ev.entry_time else None,
        }
        board.append(item)
        if over > 0:
            alerts.append({
                "id": f"live-{ev.id}",
                "severity": "danger",
                "message": f"{bay.name}: {ev.car_size} car running {over:.0f} min over the {threshold:g}-minute standard.",
                "time": ev.entry_time.isoformat() if ev.entry_time else None,
            })

    # recent completed alerts
    for e in sorted([x for x in done if x.alerted], key=lambda x: x.entry_time or now, reverse=True)[:8]:
        alerts.append({
            "id": f"done-{e.id}",
            "severity": "warning",
            "message": e.alert_message or f"A {e.car_size} wash ran long.",
            "time": (e.exit_time or e.entry_time).isoformat() if (e.exit_time or e.entry_time) else None,
        })

    # leaderboard from all completed; compare each person to washes in the same bay types
    team_avg = round(sum(e.duration_minutes or 0 for e in done) / len(done), 1) if done else 0
    bay_type = {b.id: b.type for b in bays}
    by_emp = defaultdict(list)
    for e in done:
        for eid in parse_ids(e.employee_ids):
            by_emp[eid].append(e)
    settings = db.query(Settings).first()
    overhead = ((settings.payroll_overhead_pct if settings else 18) or 0) / 100.0
    leaderboard = []
    for eid, rows in by_emp.items():
        emp = employees.get(eid)
        if not emp:
            continue
        avg_m = sum(r.duration_minutes or 0 for r in rows) / len(rows)
        types = {bay_type.get(r.bay_id) for r in rows}
        peers = [e for e in done if bay_type.get(e.bay_id) in types] or done
        peer_avg = sum(e.duration_minutes or 0 for e in peers) / len(peers)
        own_labor = [((r.duration_minutes or 0) / 60.0) * (emp.hourly_rate or 0) * (1 + overhead) for r in rows]
        avg_own = sum(own_labor) / len(own_labor)
        leaderboard.append({
            "id": eid, "name": emp.name, "role": emp.role, "photo_url": employee_out(emp)["photo_url"],
            "cars": len(rows), "avg_min": round(avg_m, 1),
            "vs_avg_min": round(avg_m - peer_avg, 1),
            "labor_per_car": round(avg_own, 2),
            "flag": _flag(avg_m, peer_avg),
        })
    leaderboard.sort(key=lambda r: r["avg_min"])

    return {
        "kpis": {
            "cars_today": cars_today,
            "avg_minutes": avg_min,
            "cost_per_car": cost,
            "profit_per_car": profit,
            "revenue_today": revenue_today,
            "open_alerts": sum(1 for a in alerts if a["severity"] == "danger"),
        },
        "cost_split": {"labor": labor_total, "supplies": supply_total},
        "kpi_scope": kpi_scope,
        "cars_per_hour": cars_per_hour,
        "heatmap": {"hours": [f"{h}:00" for h in hours], "days": heatmap},
        "bays": board,
        "alerts": alerts[:10],
        "leaderboard": leaderboard,
        "team_avg_min": team_avg,
        "demo_mode": (db.query(Settings).first() or Settings()).demo_mode,
        "business_name": (db.query(Settings).first() or Settings()).business_name,
    }


def _filtered_washes(db, period, bay_id, employee_id, car_size, package_id):
    now = datetime.now()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    q = db.query(Event).filter(Event.exit_time.isnot(None))
    if period == "daily":
        q = q.filter(Event.entry_time >= today_start)
    elif period == "weekly":
        q = q.filter(Event.entry_time >= today_start - timedelta(days=7))
    elif period == "monthly":
        q = q.filter(Event.entry_time >= today_start - timedelta(days=30))
    if bay_id:
        q = q.filter(Event.bay_id == bay_id)
    if car_size:
        q = q.filter(Event.car_size == car_size)
    if package_id:
        q = q.filter(Event.package_id == package_id)
    rows = q.order_by(Event.entry_time.desc()).all()
    if employee_id:
        rows = [e for e in rows if employee_id in parse_ids(e.employee_ids)]
    return rows


@app.get("/api/reports")
def reports(
    period: str = "weekly",
    bay_id: Optional[int] = None,
    employee_id: Optional[int] = None,
    car_size: Optional[str] = None,
    package_id: Optional[int] = None,
    _: Settings = Depends(current_settings),
    db: Session = Depends(get_db),
):
    rows = _filtered_washes(db, period, bay_id, employee_id, car_size, package_id)
    bays = {b.id: b for b in db.query(Bay).all()}
    packages = {p.id: p for p in db.query(Package).all()}
    employees = {e.id: e for e in db.query(Employee).all()}
    n = len(rows)
    summary = {
        "cars": n,
        "avg_minutes": round(sum(e.duration_minutes or 0 for e in rows) / n, 1) if n else 0,
        "avg_labor": round(sum(e.labor_cost or 0 for e in rows) / n, 2) if n else 0,
        "avg_supplies": round(sum(e.consumable_cost or 0 for e in rows) / n, 2) if n else 0,
        "avg_cost": round(sum((e.labor_cost or 0) + (e.consumable_cost or 0) for e in rows) / n, 2) if n else 0,
        "avg_revenue": round(sum(e.revenue or 0 for e in rows) / n, 2) if n else 0,
        "avg_profit": round(sum(e.profit or 0 for e in rows) / n, 2) if n else 0,
        "total_revenue": round(sum(e.revenue or 0 for e in rows), 2),
        "total_cost": round(sum((e.labor_cost or 0) + (e.consumable_cost or 0) for e in rows), 2),
        "total_profit": round(sum(e.profit or 0 for e in rows), 2),
        "alerts": sum(1 for e in rows if e.alerted),
    }
    by_day = defaultdict(list)
    for e in rows:
        if e.entry_time:
            by_day[e.entry_time.date().isoformat()].append(e)
    daily = []
    for day in sorted(by_day):
        rs = by_day[day]
        k = len(rs)
        daily.append({
            "day": day, "cars": k,
            "avg_minutes": round(sum(e.duration_minutes or 0 for e in rs) / k, 1),
            "avg_cost": round(sum((e.labor_cost or 0) + (e.consumable_cost or 0) for e in rs) / k, 2),
            "avg_profit": round(sum(e.profit or 0 for e in rs) / k, 2),
            "revenue": round(sum(e.revenue or 0 for e in rs), 2),
        })
    return {
        "period": period, "summary": summary, "daily": daily,
        "washes": [wash_out(e, bays=bays, packages=packages, employees=employees) for e in rows[:200]],
    }


@app.get("/api/reports/export.csv")
def export_csv(
    period: str = "weekly",
    bay_id: Optional[int] = None,
    employee_id: Optional[int] = None,
    car_size: Optional[str] = None,
    package_id: Optional[int] = None,
    _: Settings = Depends(current_settings),
    db: Session = Depends(get_db),
):
    rows = _filtered_washes(db, period, bay_id, employee_id, car_size, package_id)
    bays = {b.id: b for b in db.query(Bay).all()}
    packages = {p.id: p for p in db.query(Package).all()}
    employees = {e.id: e for e in db.query(Employee).all()}
    buf = io.StringIO()
    buf.write("\ufeff")  # Excel-friendly UTF-8 BOM
    w = csv.writer(buf)
    w.writerow(["Date", "Bay", "Package", "Car size", "Minutes", "Employees",
                "Labor", "Supplies", "Cost", "Revenue", "Profit", "Alert"])
    for e in rows:
        out = wash_out(e, bays=bays, packages=packages, employees=employees)
        cost = (e.labor_cost or 0) + (e.consumable_cost or 0)
        w.writerow([
            out["entry_time"] or "", out["bay_name"] or "", out["package_name"] or "",
            e.car_size, e.duration_minutes or "", "; ".join(out["employee_names"]),
            e.labor_cost or 0, e.consumable_cost or 0, round(cost, 2),
            e.revenue or 0, e.profit or 0, "Yes" if e.alerted else "No",
        ])
    data = buf.getvalue().encode("utf-8")
    filename = f"washdesk-report-{period}.csv"
    return StreamingResponse(
        io.BytesIO(data),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/api/health")
def health():
    return {"ok": True}



# ---------- Car detection (Roboflow) ----------
VEHICLE_CLASSES = {
    "car", "truck", "bus", "motorcycle", "motorbike", "van", "vehicle",
    "automobile", "pickup", "suv", "coupe", "sedan", "taxi", "lorry",
}

def _is_private_host(host: str) -> bool:
    import ipaddress
    host = (host or "").split("%")[0].strip().strip("[]").lower()
    if not host or host in ("localhost", "127.0.0.1", "::1"):
        return True
    if host.endswith(".local"):
        return True
    try:
        ip = ipaddress.ip_address(host)
        return ip.is_private or ip.is_loopback or ip.is_link_local
    except ValueError:
        return False


def _fetch_image_from_url(url: str) -> bytes:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(400, "WashDesk can only fetch a still photo from an http:// or https:// address, not a live rtsp:// stream.")
    if not parsed.netloc:
        raise HTTPException(400, "That photo address is missing a host name.")
    host = parsed.hostname or ""
    if _is_private_host(host):
        raise HTTPException(
            400,
            "That camera is on a private shop network (for example a 192.168… address). "
            "This online WashDesk server cannot reach it. Upload a snapshot instead, "
            "or run WashDesk on a computer at the wash, or publish a public snapshot link "
            "after careful port forwarding.",
        )
    req = urllib.request.Request(url, headers={"User-Agent": "WashDesk/2.0"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = resp.read(8 * 1024 * 1024 + 1)
    except Exception as exc:
        raise HTTPException(400, f"Could not download that photo: {exc}") from exc
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(400, "That photo is too large (max 8 MB).")
    if not data:
        raise HTTPException(400, "That address did not return a photo.")
    return data


def _roboflow_infer(api_key: str, model_id: str, image_bytes: bytes) -> dict:
    import base64
    mid = (model_id or DEFAULT_ROBOFLOW_MODEL).strip().strip("/")
    if "/" not in mid:
        raise HTTPException(400, "The model name should look like coco/50 (name, then a slash, then a version).")
    url = "https://serverless.roboflow.com/" + mid
    b64 = base64.b64encode(image_bytes).decode("ascii")
    req = urllib.request.Request(url, data=b64.encode("ascii"), method="POST")
    req.add_header("Authorization", "Bearer " + api_key)
    req.add_header("Content-Type", "application/x-www-form-urlencoded")
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            raw = resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:400]
        if exc.code in (401, 403):
            raise HTTPException(400, "Roboflow did not accept that API key. Open Settings and paste the Private API Key again.") from exc
        raise HTTPException(400, f"Roboflow returned an error ({exc.code}). {detail}") from exc
    except Exception as exc:
        raise HTTPException(400, f"Could not reach Roboflow: {exc}") from exc
    try:
        return json.loads(raw)
    except json.JSONDecodeError as exc:
        raise HTTPException(400, "Roboflow returned a response that was not JSON.") from exc


def _count_vehicles(payload: dict) -> dict:
    preds = payload.get("predictions") or payload.get("preds") or []
    if isinstance(payload, list):
        preds = payload
    vehicles = []
    for p in preds:
        if not isinstance(p, dict):
            continue
        label = str(p.get("class") or p.get("class_name") or p.get("label") or "").strip().lower()
        conf = p.get("confidence", p.get("score"))
        try:
            conf = round(float(conf), 3) if conf is not None else None
        except (TypeError, ValueError):
            conf = None
        if label in VEHICLE_CLASSES:
            vehicles.append({"class": label, "confidence": conf})
    by = {}
    for v in vehicles:
        by[v["class"]] = by.get(v["class"], 0) + 1
    return {
        "vehicle_count": len(vehicles),
        "by_class": by,
        "predictions": vehicles,
    }


@app.post("/api/detection/count")
async def count_vehicles(
    file: Optional[UploadFile] = File(None),
    snapshot_url: Optional[str] = Form(None),
    camera_id: Optional[int] = Form(None),
    settings: Settings = Depends(current_settings),
    db: Session = Depends(get_db),
):
    if not (settings.roboflow_api_key or "").strip():
        raise HTTPException(400, "Add your free Roboflow API key in Settings first. The Cameras page has step-by-step signup instructions.")
    model_id = (settings.roboflow_model_id or DEFAULT_ROBOFLOW_MODEL).strip()
    image_bytes = None
    source = "upload"
    if file is not None and file.filename:
        image_bytes = await file.read()
        source = "upload"
        if not image_bytes:
            raise HTTPException(400, "That file was empty. Try another photo.")
        if len(image_bytes) > 8 * 1024 * 1024:
            raise HTTPException(400, "That photo is too large (max 8 MB).")
    elif snapshot_url and snapshot_url.strip():
        image_bytes = _fetch_image_from_url(snapshot_url.strip())
        source = "url"
    elif camera_id:
        cam = db.query(Camera).filter(Camera.id == camera_id).first()
        if not cam:
            raise HTTPException(404, "Camera not found.")
        url = (cam.rtsp_url or "").strip()
        if not url:
            raise HTTPException(400, "This camera has no stream address yet.")
        image_bytes = _fetch_image_from_url(url)
        source = "camera"
    else:
        raise HTTPException(400, "Upload a photo, or paste an http/https snapshot address.")
    payload = _roboflow_infer(settings.roboflow_api_key.strip(), model_id, image_bytes)
    counted = _count_vehicles(payload)
    return {
        "ok": True,
        "source": source,
        "model_id": model_id,
        "vehicle_count": counted["vehicle_count"],
        "by_class": counted["by_class"],
        "predictions": counted["predictions"],
        "note": (
            "This counted vehicles in a still photo. Live counting from a Reolink camera on your shop Wi-Fi "
            "needs either a public snapshot link, or WashDesk running on a computer at the wash."
        ),
    }


# ---------- Static frontend ----------
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
if (FRONTEND_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIR / "assets")), name="assets")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/")
def root():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/{path:path}")
def spa(path: str):
    # Let API 404s stay 404; serve frontend files or the SPA shell.
    if path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not found")
    safe = Path(path)
    if ".." in safe.parts:
        raise HTTPException(404)
    candidate = FRONTEND_DIR / path
    if candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(FRONTEND_DIR / "index.html")
