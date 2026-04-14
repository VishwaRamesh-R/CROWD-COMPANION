"""
CrowdCompanion — Simulated Dataset Generator
============================================
Generates a realistic 30-day historical crowd dataset (CSV + JSON)
for training and testing the surge prediction model.

Usage:
  python data_simulator.py
  python data_simulator.py --days 7 --output ./data
"""

import random
import math
import json
import csv
import argparse
from datetime import datetime, timedelta
from pathlib import Path

ZONES = [
    ("gate-a",      "Gate A (North)",   500),
    ("gate-b",      "Gate B (South)",   500),
    ("gate-c",      "Gate C (East)",    400),
    ("gate-d",      "Gate D (West)",    400),
    ("north-stand", "North Stand",      3000),
    ("south-stand", "South Stand",      3000),
    ("east-stand",  "East Stand",       2000),
    ("west-stand",  "West Stand",       2000),
    ("concourse-n", "North Concourse",  800),
    ("concourse-s", "South Concourse",  800),
    ("food-row-1",  "Food Row (East)",  200),
    ("food-row-2",  "Food Row (West)",  200),
]

# Match schedule — Saturday/Sunday evenings are busiest
MATCH_DAYS   = {5, 6}  # Saturday=5, Sunday=6
MATCH_HOURS  = {17, 18, 19, 20, 21}  # Match window

def hour_factor(dt: datetime) -> float:
    """Return traffic multiplier based on time of day + match schedule."""
    is_match   = dt.weekday() in MATCH_DAYS
    is_peak    = dt.hour in MATCH_HOURS
    base = 0.15 + 0.5 * math.sin(math.pi * (dt.hour - 6) / 18) if 6 <= dt.hour <= 24 else 0.05
    if is_match and is_peak:
        base = min(1.0, base * 2.2)
    elif is_match:
        base = min(0.8, base * 1.4)
    return max(0.02, base + random.gauss(0, 0.04))


def get_density(count: int, cap: int) -> str:
    r = count / cap if cap else 0
    return "high" if r >= 0.75 else "medium" if r >= 0.40 else "low"


def generate_dataset(days: int = 30, interval_minutes: int = 5) -> list[dict]:
    records = []
    now = datetime.now().replace(second=0, microsecond=0)
    start = now - timedelta(days=days)
    t = start
    zone_counts = {zid: int(cap * 0.1) for zid, _, cap in ZONES}

    while t <= now:
        hf = hour_factor(t)
        row: dict = {"timestamp": t.isoformat(), "hour": t.hour, "weekday": t.weekday(), "match_day": int(t.weekday() in MATCH_DAYS)}
        total = 0
        for zid, zname, cap in ZONES:
            delta = int((random.random() - 0.45) * 30 * hf * (cap / 500))
            count = max(0, min(cap, zone_counts[zid] + delta))
            zone_counts[zid] = count
            density = get_density(count, cap)
            row[f"{zid}_count"]   = count
            row[f"{zid}_density"] = density
            total += count
        row["total_count"] = total
        row["avg_density_pct"] = round(sum(zone_counts[zid] / cap for zid, _, cap in ZONES) / len(ZONES), 3)
        records.append(row)
        t += timedelta(minutes=interval_minutes)

    return records


def save_csv(records: list[dict], path: Path):
    if not records:
        return
    with open(path, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=records[0].keys())
        writer.writeheader()
        writer.writerows(records)
    print(f"  CSV saved: {path}  ({len(records):,} rows)")


def save_json(records: list[dict], path: Path):
    with open(path, "w") as f:
        json.dump(records[-500:], f, indent=2)  # last 500 records for quick load
    print(f"  JSON saved: {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CrowdCompanion Dataset Generator")
    parser.add_argument("--days",     type=int, default=30,     help="Number of days to simulate")
    parser.add_argument("--interval", type=int, default=5,      help="Interval in minutes")
    parser.add_argument("--output",   type=str, default="./data", help="Output directory")
    args = parser.parse_args()

    out_dir = Path(args.output)
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"\nCrowdCompanion Dataset Generator")
    print(f"   Generating {args.days} days × {24 * 60 // args.interval} intervals/day...")
    records = generate_dataset(days=args.days, interval_minutes=args.interval)
    print(f"   Total records: {len(records):,}")

    save_csv(records,  out_dir / "crowd_history.csv")
    save_json(records, out_dir / "crowd_recent.json")

    print("\nDataset generation complete!")
