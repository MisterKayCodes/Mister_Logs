"""Seed 20 realistic finance transactions across today, this week, and this month."""
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from data.database import SessionLocal, init_db
from data.models import Transaction

SAMPLES = [
    (0, "PalmPay", "Bought food", "Needs", "expense", 3500),
    (0, "UBA", "MTN Data 10GB", "Needs", "expense", 2500),
    (0, "PalmPay", "Client payment", "Income", "income", 40000),
    (1, "Kuda", "Bolt ride to Ikeja", "Needs", "expense", 4200),
    (1, "Sterling", "Domain renewal", "Engineering", "expense", 18500),
    (2, "PalmPay", "Foodstuffs market run", "Needs", "expense", 5000),
    (3, "Crypto", "VPS hosting top-up", "Engineering", "expense", 12000),
    (4, "PalmPay", "Move to Kuda", "Transfer", "internal_transfer", 15000),
    (5, "Cash", "Barber", "Wants", "expense", 2000),
    (6, "UBA", "Dash younger brother", "Wants", "gift_given", 5000),
    (8, "PalmPay", "Freelance bot setup", "Income", "income", 75000),
    (9, "FCMB", "PiggyVest savings", "Savings", "expense", 20000),
    (10, "Sterling", "Electricity token", "Needs", "expense", 10000),
    (12, "Kuda", "Failed POS reversal", "Refund", "refund", 4500),
    (14, "PalmPay", "Shawarma & drink", "Wants", "expense", 3800),
    (16, "UBA", "Birthday gift from friend", "Gift", "gift_received", 10000),
    (18, "Crypto", "API credits", "Business Growth", "expense", 15000),
    (20, "PalmPay", "Telegram ads", "Business Growth", "expense", 8000),
    (22, "FCMB", "Treasury bill top-up", "Investment", "expense", 30000),
    (25, "Cash", "Water & snacks", "Needs", "expense", 1200),
]


def run():
    init_db()
    db = SessionLocal()
    today = date.today()
    for days_ago, account, desc, cat, tx_type, amount in SAMPLES:
        db.add(
            Transaction(
                tx_date=today - timedelta(days=days_ago),
                account=account,
                description=desc,
                category=cat,
                tx_type=tx_type,
                amount=amount,
            )
        )
    db.commit()
    db.close()
    print(f"Seeded {len(SAMPLES)} transactions.")


if __name__ == "__main__":
    run()
