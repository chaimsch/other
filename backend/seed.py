"""Example / demo data for WashDesk. Labeled as demo, not a live car wash."""
from __future__ import annotations

import json
import os
import random
from datetime import datetime, timedelta
from typing import List, Optional

from models import (
    SessionLocal, Settings, Bay, Camera, Employee, Consumable, Package, Event,
)

VALID_SIZES = ("small", "medium", "large")
DEFAULT_PASSWORD = "wash-demo"
DEFAULT_USERNAME = "owner"
DEFAULT_EVENT_COUNT = 120
DEFAULT_RNG_SEED = 42

BAYS = [
    {"name": "Automatic 1", "type": "automatic", "max_time_small": 8, "max_time_medium": 10, "max_time_large": 12},
    {"name": "Automatic 2", "type": "automatic", "max_time_small": 8, "max_time_medium": 10, "max_time_large": 12},
    {"name": "Self-Serve 3", "type": "self-serve", "max_time_small": 12, "max_time_medium": 15, "max_time_large": 18},
    {"name": "Detail Bay", "type": "detail", "max_time_small": 25, "max_time_medium": 35, "max_time_large": 45},
]

EMPLOYEES = [
    {"name": "Aisha Patel", "hourly_rate": 19.00, "role": "Supervisor"},
    {"name": "Jamal Wright", "hourly_rate": 20.00, "role": "Team Lead"},
    {"name": "Marcus Johnson", "hourly_rate": 18.00, "role": "Washer"},
    {"name": "Sofia Ramirez", "hourly_rate": 16.50, "role": "Washer"},
    {"name": "Derek Chen", "hourly_rate": 17.00, "role": "Washer"},
    {"name": "Maria Santos", "hourly_rate": 16.00, "role": "Cashier"},
    {"name": "Tyler Brooks", "hourly_rate": 15.00, "role": "Washer"},
    {"name": "Nina Kowalski", "hourly_rate": 17.50, "role": "Detailer"},
]

SUPPLIES = [
    {"name": "Wash soap", "unit": "oz", "cost_per_unit": 0.12, "usage_small": 3, "usage_medium": 4.5, "usage_large": 6},
    {"name": "Wax", "unit": "oz", "cost_per_unit": 0.28, "usage_small": 2, "usage_medium": 3, "usage_large": 4},
    {"name": "Tire shine", "unit": "oz", "cost_per_unit": 0.22, "usage_small": 1, "usage_medium": 1.5, "usage_large": 2},
    {"name": "Microfiber towels", "unit": "each", "cost_per_unit": 0.35, "usage_small": 2, "usage_medium": 3, "usage_large": 4},
    {"name": "Water", "unit": "gal", "cost_per_unit": 0.08, "usage_small": 18, "usage_medium": 25, "usage_large": 35},
    {"name": "Bug & tar pretreatment", "unit": "oz", "cost_per_unit": 0.30, "usage_small": 0.5, "usage_medium": 1, "usage_large": 1.5},
    {"name": "Drying aid", "unit": "oz", "cost_per_unit": 0.18, "usage_small": 1, "usage_medium": 1.5, "usage_large": 2},
]

# included_names resolved to ids after supplies are inserted
PACKAGES = [
    {"name": "Basic", "price": 18.00, "description": "Soap, rinse, and dry",
     "included": ["Wash soap", "Water", "Microfiber towels"]},
    {"name": "Deluxe", "price": 28.00, "description": "Basic plus wax, tire shine, and drying aid",
     "included": ["Wash soap", "Water", "Microfiber towels", "Wax", "Tire shine", "Drying aid"]},
    {"name": "Full Detail", "price": 85.00, "description": "Everything, plus pretreatment and extra time in the detail bay",
     "included": ["Wash soap", "Wax", "Tire shine", "Microfiber towels", "Water", "Bug & tar pretreatment", "Drying aid"]},
]

CAMERAS = [
    {"name": "Automatic 1 entry", "rtsp_url": "rtsp://camera.local/auto1-entry", "role": "entry", "bay_name": "Automatic 1"},
    {"name": "Automatic 1 bay", "rtsp_url": "rtsp://camera.local/auto1-bay", "role": "bay", "bay_name": "Automatic 1"},
    {"name": "Automatic 2 bay", "rtsp_url": "rtsp://camera.local/auto2-bay", "role": "bay", "bay_name": "Automatic 2"},
    {"name": "Detail Bay overview", "rtsp_url": "rtsp://camera.local/detail-overview", "role": "overview", "bay_name": "Detail Bay"},
]


def hash_password(password: str, salt: Optional[str] = None) -> str:
    import hashlib, secrets
    salt = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000)
    return f"{salt}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    import hashlib
    try:
        salt, hexdigest = stored.split("$", 1)
    except ValueError:
        return False
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000)
    return dk.hex() == hexdigest


def supply_cost_for_size(cons: Consumable, car_size: str) -> float:
    usage = getattr(cons, f"usage_{car_size}", 0) or 0
    return (cons.cost_per_unit or 0) * usage


def compute_costs(db, car_size: str, duration: Optional[float], employee_ids, bay: Optional[Bay], package: Optional[Package]):
    settings = db.query(Settings).first()
    overhead = ((settings.payroll_overhead_pct if settings else 18.0) or 0) / 100.0
    labor_cost = 0.0
    consumable_cost = 0.0
    revenue = package.price if package else 0.0
    alerted = False
    alert_message = None
    if duration is None:
        profit = None
        return labor_cost, consumable_cost, revenue, profit, alerted, alert_message
    if bay:
        threshold = getattr(bay, f"max_time_{car_size}", 12.0)
        if duration > threshold:
            alerted = True
            over = round(duration - threshold, 1)
            size_label = car_size
            alert_message = f"{bay.name}: {size_label} car running {over:g} min over the {threshold:g}-minute standard."
    if employee_ids:
        for eid in employee_ids:
            emp = db.query(Employee).filter(Employee.id == eid).first()
            if emp:
                labor_cost += (duration / 60.0) * (emp.hourly_rate or 0) * (1 + overhead)
    if package and package.included_supply_ids:
        try:
            ids = json.loads(package.included_supply_ids) or []
        except json.JSONDecodeError:
            ids = []
        if ids:
            supplies = db.query(Consumable).filter(Consumable.id.in_(ids)).all()
        else:
            supplies = []
    else:
        supplies = db.query(Consumable).all()
    for c in supplies:
        consumable_cost += supply_cost_for_size(c, car_size)
    labor_cost = round(labor_cost, 2)
    consumable_cost = round(consumable_cost, 2)
    revenue = round(revenue, 2)
    profit = round(revenue - labor_cost - consumable_cost, 2)
    return labor_cost, consumable_cost, revenue, profit, alerted, alert_message


def _pick_duration(bay_name: str, size: str, package_name: str, force_alert: bool, rng: random.Random) -> float:
    typical = {
        ("Automatic 1", "Basic"): {"small": (6.5, 0.8), "medium": (8.0, 0.9), "large": (9.5, 1.0)},
        ("Automatic 1", "Deluxe"): {"small": (7.5, 0.9), "medium": (9.0, 1.0), "large": (10.5, 1.1)},
        ("Automatic 2", "Basic"): {"small": (6.8, 0.8), "medium": (8.2, 0.9), "large": (9.8, 1.0)},
        ("Automatic 2", "Deluxe"): {"small": (7.8, 0.9), "medium": (9.2, 1.0), "large": (10.8, 1.1)},
        ("Self-Serve 3", "Basic"): {"small": (9.0, 1.2), "medium": (11.0, 1.4), "large": (13.5, 1.5)},
        ("Self-Serve 3", "Deluxe"): {"small": (10.0, 1.2), "medium": (12.5, 1.4), "large": (15.0, 1.5)},
        ("Detail Bay", "Deluxe"): {"small": (22.0, 2.0), "medium": (28.0, 2.5), "large": (36.0, 3.0)},
        ("Detail Bay", "Full Detail"): {"small": (28.0, 2.5), "medium": (36.0, 3.0), "large": (44.0, 3.5)},
        ("Detail Bay", "Basic"): {"small": (18.0, 2.0), "medium": (22.0, 2.2), "large": (26.0, 2.5)},
    }
    thresholds = {
        "Automatic 1": {"small": 8, "medium": 10, "large": 12},
        "Automatic 2": {"small": 8, "medium": 10, "large": 12},
        "Self-Serve 3": {"small": 12, "medium": 15, "large": 18},
        "Detail Bay": {"small": 25, "medium": 35, "large": 45},
    }
    key = (bay_name, package_name)
    if key not in typical:
        key = (bay_name, "Deluxe")
    mean, sd = typical[key][size]
    thresh = thresholds[bay_name][size]
    if force_alert:
        return round(thresh + rng.uniform(2.0, 8.0), 1)
    duration = round(max(4.0, rng.gauss(mean, sd)), 1)
    if duration > thresh:
        duration = round(max(4.0, thresh - rng.uniform(0.1, 1.0)), 1)
    return duration


def _pick_employees(emp_ids: List[int], emp_by_id: dict, size: str, bay_type: str, rng: random.Random) -> List[int]:
    detailers = [e for e in emp_ids if emp_by_id[e].role == "Detailer"]
    washers = [e for e in emp_ids if emp_by_id[e].role in ("Washer", "Team Lead", "Supervisor")]
    pool = washers or emp_ids
    if bay_type == "detail":
        k = rng.choice([1, 2, 2])
        chosen = rng.sample(pool, k=min(k, len(pool)))
        if detailers and rng.random() < 0.8:
            chosen = list(set(chosen + [rng.choice(detailers)]))
        return sorted(chosen)
    if size == "large":
        k = rng.choice([1, 2, 2])
    else:
        k = rng.choice([1, 1, 2])
    return sorted(rng.sample(pool, k=min(k, len(pool))))


def _pick_package(bay_type: str, size: str, packages: dict, rng: random.Random) -> Package:
    if bay_type == "detail":
        name = rng.choices(["Deluxe", "Full Detail", "Basic"], weights=[0.3, 0.6, 0.1])[0]
    elif size == "large":
        name = rng.choices(["Basic", "Deluxe", "Full Detail"], weights=[0.35, 0.55, 0.1])[0]
    else:
        name = rng.choices(["Basic", "Deluxe", "Full Detail"], weights=[0.55, 0.4, 0.05])[0]
    return packages.get(name) or list(packages.values())[0]


def owner_password_from_env() -> Optional[str]:
    """Hosted deploys can set WASHDESK_OWNER_PASSWORD so the default wash-demo is not used."""
    return (os.getenv("WASHDESK_OWNER_PASSWORD") or os.getenv("WASHDESK_PASSWORD") or "").strip() or None


def ensure_settings(db, password: Optional[str] = None) -> Settings:
    env_pw = password or owner_password_from_env()
    row = db.query(Settings).first()
    if not row:
        row = Settings(
            business_name="My Car Wash",
            password_hash=hash_password(env_pw or DEFAULT_PASSWORD),
            payroll_overhead_pct=18.0,
            typical_shift_hours=8.0,
            setup_complete=False,
            demo_mode=False,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        return row
    # On first boot of a hosted demo, replace the default password if an env password is set.
    # Do not override a password the owner already changed in the app.
    if env_pw and (not row.password_hash or verify_password(DEFAULT_PASSWORD, row.password_hash)):
        if not verify_password(env_pw, row.password_hash or ""):
            row.password_hash = hash_password(env_pw)
            db.commit()
            db.refresh(row)
    return row


def clear_business_data(db):
    db.query(Event).delete()
    db.query(Camera).delete()
    db.query(Package).delete()
    db.query(Consumable).delete()
    db.query(Employee).delete()
    db.query(Bay).delete()
    db.commit()


def seed_demo(db=None, n_events: int = DEFAULT_EVENT_COUNT, rng_seed: int = DEFAULT_RNG_SEED, password: Optional[str] = None) -> bool:
    """Replace business data with a labeled example shop, keeping the login password if one exists."""
    own = db is None
    if own:
        db = SessionLocal()
    try:
        settings = ensure_settings(db, password)
        existing_hash = settings.password_hash
        clear_business_data(db)

        settings.business_name = "Harbor Shine Car Wash"
        settings.payroll_overhead_pct = 18.0
        settings.typical_shift_hours = 8.0
        settings.setup_complete = True
        settings.demo_mode = True
        settings.skip_auto_seed = False
        if not existing_hash:
            settings.password_hash = hash_password(password or DEFAULT_PASSWORD)
        db.flush()

        bays = []
        for payload in BAYS:
            row = Bay(**payload)
            db.add(row)
            db.flush()
            bays.append(row)
        bay_by_name = {b.name: b for b in bays}

        employees = []
        for payload in EMPLOYEES:
            row = Employee(**payload)
            db.add(row)
            db.flush()
            employees.append(row)
        emp_ids = [e.id for e in employees]
        emp_by_id = {e.id: e for e in employees}

        supplies = {}
        for payload in SUPPLIES:
            row = Consumable(**payload)
            db.add(row)
            db.flush()
            supplies[row.name] = row

        packages = {}
        for payload in PACKAGES:
            ids = [supplies[n].id for n in payload["included"] if n in supplies]
            row = Package(
                name=payload["name"],
                price=payload["price"],
                description=payload["description"],
                included_supply_ids=json.dumps(ids),
            )
            db.add(row)
            db.flush()
            packages[row.name] = row

        for payload in CAMERAS:
            db.add(Camera(
                name=payload["name"],
                rtsp_url=payload["rtsp_url"],
                role=payload["role"],
                bay_id=bay_by_name[payload["bay_name"]].id,
                model_type="yolo",
            ))
        db.flush()

        rng = random.Random(rng_seed)
        now = datetime.now()
        start_day = (now - timedelta(days=5)).replace(hour=8, minute=0, second=0, microsecond=0)
        sizes = ["small", "medium", "large"]
        size_weights = [0.30, 0.50, 0.20]
        bay_names = [b.name for b in bays]
        bay_weights = [0.32, 0.32, 0.16, 0.20]
        alert_target = max(8, int(n_events * 0.11))
        alert_slots = set(rng.sample(range(n_events), k=min(alert_target, n_events)))

        for i in range(n_events):
            size = rng.choices(sizes, weights=size_weights, k=1)[0]
            bay_name = rng.choices(bay_names, weights=bay_weights, k=1)[0]
            bay = bay_by_name[bay_name]
            package = _pick_package(bay.type, size, packages, rng)
            duration = _pick_duration(bay_name, size, package.name, i in alert_slots, rng)
            frac = i / max(n_events - 1, 1)
            entry = start_day + timedelta(seconds=frac * (now - start_day).total_seconds())
            if entry.hour < 8 or entry.hour >= 18:
                entry = entry.replace(hour=rng.randint(8, 17), minute=rng.randint(0, 59))
            entry = entry.replace(second=0, microsecond=0)
            exit_t = entry + timedelta(minutes=duration)
            ids = _pick_employees(emp_ids, emp_by_id, size, bay.type, rng)
            labor, supplies_cost, revenue, profit, alerted, alert_message = compute_costs(
                db, size, duration, ids, bay, package
            )
            db.add(Event(
                bay_id=bay.id,
                package_id=package.id,
                car_size=size,
                entry_time=entry,
                exit_time=exit_t,
                duration_minutes=duration,
                employee_ids=json.dumps(ids),
                alerted=alerted,
                alert_message=alert_message,
                labor_cost=labor,
                consumable_cost=supplies_cost,
                revenue=revenue,
                profit=profit,
            ))

        # Live cars currently in bays (one overtime, for the status board + alerts)
        live = [
            {"bay": "Automatic 1", "size": "medium", "package": "Deluxe", "minutes_ago": 6, "employees": emp_ids[:1]},
            {"bay": "Automatic 2", "size": "large", "package": "Deluxe", "minutes_ago": 16, "employees": emp_ids[1:3]},
            {"bay": "Detail Bay", "size": "medium", "package": "Full Detail", "minutes_ago": 22, "employees": [emp_ids[-1], emp_ids[2]]},
        ]
        for item in live:
            bay = bay_by_name[item["bay"]]
            package = packages[item["package"]]
            entry = now - timedelta(minutes=item["minutes_ago"])
            labor, supplies_cost, revenue, profit, alerted, alert_message = compute_costs(
                db, item["size"], item["minutes_ago"], item["employees"], bay, package
            )
            db.add(Event(
                bay_id=bay.id,
                package_id=package.id,
                car_size=item["size"],
                entry_time=entry,
                exit_time=None,
                duration_minutes=None,
                employee_ids=json.dumps(item["employees"]),
                alerted=alerted,
                alert_message=alert_message,
                labor_cost=None,
                consumable_cost=supplies_cost,
                revenue=revenue,
                profit=None,
            ))

        db.commit()
        print("Seeded Harbor Shine demo data.")
        return True
    except Exception:
        db.rollback()
        raise
    finally:
        if own:
            db.close()


def seed_if_empty(db=None) -> bool:
    own = db is None
    if own:
        db = SessionLocal()
    try:
        settings = ensure_settings(db)
        if db.query(Bay).count() > 0 or settings.skip_auto_seed:
            return False
        # Brand-new database: load demo so a hosted preview is immediately useful.
        return seed_demo(db)
    finally:
        if own:
            db.close()
