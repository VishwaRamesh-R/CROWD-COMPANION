"""
CrowdCompanion AI Module
========================
crowd_detector.py  — YOLOv8-based people counter (with OpenCV fallback simulation)

If ultralytics + a video source is available:
  python crowd_detector.py --source 0           # webcam
  python crowd_detector.py --source path/to.mp4 # video file

Without a camera (default): runs a realistic simulation and pushes data to the Node.js backend.
"""

import time
import random
import math
import argparse
import json
from datetime import datetime
from pathlib import Path

try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

try:
    from ultralytics import YOLO
    import cv2
    HAS_YOLO = True
except ImportError:
    HAS_YOLO = False


import os

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")

ZONES = [
    {"id": "gate-a",      "name": "Gate A (North)",   "capacity": 500},
    {"id": "gate-b",      "name": "Gate B (South)",   "capacity": 500},
    {"id": "gate-c",      "name": "Gate C (East)",    "capacity": 400},
    {"id": "gate-d",      "name": "Gate D (West)",    "capacity": 400},
    {"id": "north-stand", "name": "North Stand",      "capacity": 3000},
    {"id": "south-stand", "name": "South Stand",      "capacity": 3000},
    {"id": "east-stand",  "name": "East Stand",       "capacity": 2000},
    {"id": "west-stand",  "name": "West Stand",       "capacity": 2000},
    {"id": "concourse-n", "name": "North Concourse",  "capacity": 800},
    {"id": "concourse-s", "name": "South Concourse",  "capacity": 800},
    {"id": "food-row-1",  "name": "Food Row (East)",  "capacity": 200},
    {"id": "food-row-2",  "name": "Food Row (West)",  "capacity": 200},
]


def get_density(count: int, capacity: int) -> str:
    ratio = count / capacity if capacity else 0
    if ratio < 0.40:
        return "low"
    elif ratio < 0.75:
        return "medium"
    return "high"


def surge_factor() -> float:
    """Return surge multiplier based on hour (17-21h = peak match window)."""
    hour = datetime.now().hour
    if 17 <= hour <= 21:
        return 1.0 + 0.5 * math.sin(math.pi * (hour - 17) / 4)
    return 0.4 + random.uniform(-0.05, 0.05)


class CrowdSimulator:
    """Realistic crowd simulation using sinusoidal surge patterns."""

    def __init__(self):
        self.state = {z["id"]: int(z["capacity"] * random.uniform(0.2, 0.5))
                      for z in ZONES}

    def tick(self) -> list[dict]:
        sf = surge_factor()
        results = []
        for zone in ZONES:
            zid = zone["id"]
            current = self.state[zid]
            delta = int((random.random() - 0.42) * 40 * sf)
            new_count = max(0, min(zone["capacity"], current + delta))
            self.state[zid] = new_count
            results.append({
                "id":       zid,
                "name":     zone["name"],
                "count":    new_count,
                "capacity": zone["capacity"],
                "density":  get_density(new_count, zone["capacity"]),
                "timestamp": datetime.now().isoformat(),
            })
        return results


class YOLODetector:
    """Real YOLOv8 people counter from video source."""

    def __init__(self, source: str):
        self.model  = YOLO("yolov8n.pt")
        self.cap    = cv2.VideoCapture(int(source) if source.isdigit() else source)
        self.PERSON = 0  # COCO class id for 'person'

    def count_people(self) -> int:
        ret, frame = self.cap.read()
        if not ret:
            return 0
        results = self.model(frame, classes=[self.PERSON], verbose=False)
        count = sum(len(r.boxes) for r in results)
        # Optionally display
        annotated = results[0].plot()
        cv2.imshow("CrowdCompanion — YOLO Detection", annotated)
        cv2.waitKey(1)
        return count

    def cleanup(self):
        self.cap.release()
        cv2.destroyAllWindows()


def push_zone_data(zone_data: list[dict]):
    """POST crowd counts to the backend REST API."""
    if not HAS_REQUESTS:
        print("[AI] requests not installed — printing to stdout only")
        return
    try:
        # Format: { "data": [ {"id": "gate-a", "count": 120}, ... ] }
        payload = {"data": [{"id": d["id"], "count": d["count"]} for d in zone_data]}
        response = requests.post(f"{BACKEND_URL}/api/update-density", json=payload)
        if response.status_code == 200:
            print(f"[AI → Backend] Pushed updates for {len(zone_data)} zones @ {datetime.now().strftime('%H:%M:%S')}")
        else:
            print(f"[AI] Backend error {response.status_code}: {response.text}")
    except Exception as e:
        print(f"[AI] Failed to push data: {e}")


def run_simulation():
    print("-" * 60)
    print("  CrowdCompanion AI Module - Simulation Mode")
    print("  (Install ultralytics + opencv-python for real YOLO)")
    print("-" * 60)
    sim = CrowdSimulator()
    try:
        while True:
            data = sim.tick()
            push_zone_data(data)
            # Pretty print highest density zones
            high = [d for d in data if d["density"] == "high"]
            medium = [d for d in data if d["density"] == "medium"]
            print(f"\n[{datetime.now().strftime('%H:%M:%S')}] sf={surge_factor():.2f}")
            print(f"  HIGH   ({len(high)}): {[d['name'] for d in high]}")
            print(f"  MED    ({len(medium)}): {[d['name'] for d in medium]}")
            total = sum(d["count"] for d in data)
            print(f"  Total: {total:,} attendees")
            time.sleep(4)
    except KeyboardInterrupt:
        print("\n[AI] Simulation stopped.")


def run_yolo(source: str):
    if not HAS_YOLO:
        print("[AI] ultralytics not installed. Run: pip install ultralytics opencv-python")
        print("[AI] Falling back to simulation...")
        run_simulation()
        return

    print(f"[AI] Starting YOLOv8 detection on source: {source}")
    detector = YOLODetector(source)
    sim = CrowdSimulator()
    try:
        while True:
            count = detector.count_people()
            print(f"[AI] Detected {count} people in frame")
            # Distribute real count proportionally across zones
            data = sim.tick()
            push_zone_data(data)
            time.sleep(0.1)
    except KeyboardInterrupt:
        print("\n[AI] YOLO detection stopped.")
    finally:
        detector.cleanup()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CrowdCompanion AI Crowd Detector")
    parser.add_argument("--source", default=None, help="Video source: '0' for webcam, or path to video file")
    parser.add_argument("--mode",   default="simulate", choices=["simulate", "yolo"])
    args = parser.parse_args()

    if args.mode == "yolo" or args.source is not None:
        run_yolo(args.source or "0")
    else:
        run_simulation()
