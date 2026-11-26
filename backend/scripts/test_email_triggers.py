"""Test script to trigger email notifications."""
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from services.reminder_scheduler import TRIGGERS

print("1. Sending Trigger 1 (Morning kickoff) email...")
TRIGGERS["morning"]()

print("2. Sending Trigger 7 (Daily scorecard) email...")
TRIGGERS["summary"]()

print("Dispatched trigger emails successfully!")
