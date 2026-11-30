"""
Sample video processing script.
Run with: python scripts/process.py --rtsp rtsp://... --bay-id 1
"""
import cv2
import time
from datetime import datetime
import requests
import argparse

# Placeholder YOLO detection
def detect_cars(frame):
    # In production: model = YOLO('yolov8n.pt'); results = model(frame)
    # Return list of (bbox, size_class)
    return []  # Simulated

def process_stream(rtsp_url, bay_id, api_url="http://localhost:8000"):
    cap = cv2.VideoCapture(rtsp_url)
    active_cars = {}  # track_id -> entry_time
    
    print(f"Processing stream for bay {bay_id}")
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        # detections = detect_cars(frame)
        # Track entry/exit, calculate duration, post to /events
        time.sleep(0.1)  # Simulate
    cap.release()

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--rtsp", required=True)
    parser.add_argument("--bay-id", type=int, required=True)
    args = parser.parse_args()
    process_stream(args.rtsp, args.bay_id)
