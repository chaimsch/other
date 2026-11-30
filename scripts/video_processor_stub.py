"""
EXTENSION POINT: Video processor stub.
Replace this with real YOLO / Jev / tracking code.
Call POST /events/ when a car finishes.
"""
import requests
from datetime import datetime

def process_finished_car(bay_id: int, car_size: str, entry: datetime, exit_t: datetime, employee_ids=None):
    payload = {
        "bay_id": bay_id,
        "car_size": car_size,
        "entry_time": entry.isoformat(),
        "exit_time": exit_t.isoformat(),
        "employee_ids": employee_ids or []
    }
    requests.post("http://localhost:8000/events/", json=payload)
    print(f"Logged car in bay {bay_id}")

# Example usage once you have detections:
# process_finished_car(1, "medium", entry_time, exit_time, [2, 3])
