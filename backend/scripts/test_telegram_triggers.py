"""Test script to trigger Telegram notifications and verify DB stats fetch."""
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from services.reminder_scheduler import TRIGGERS
from services.telegram_service import send_telegram

print("1. Sending basic connection test message...")
ok = send_telegram("Testing Mister Log Telegram connection boss 🫡 Everything is wired up!")
print("   Connection status:", "SUCCESS ✅" if ok else "FAILED ❌")

print("\n2. Sending Trigger 1 (Morning kickoff)...")
TRIGGERS["morning"]()

print("\n3. Sending Trigger 7 (Daily scorecard from DB stats)...")
TRIGGERS["summary"]()

print("\nFinished dispatching tests!")
