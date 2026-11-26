"""Seed 10 business and 10 personal tasks due today for inspecting TodayPage."""
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from data.database import SessionLocal, init_db
from data.models import Activity

TODAY = date.today()

BUSINESS_TASKS = [
    ("Review client messages & follow-ups", "recurring", "daily", None, "09:00", None),
    ("Ship Mister Log TodayPage polish", "one_time", None, None, "10:30", TODAY),
    ("Check VPS uptime and PM2 logs", "recurring", "daily", None, "11:00", None),
    ("Update project README & changelog", "flexible", None, 3, None, None),
    ("Send invoice to freelance client", "one_time", None, None, "13:00", TODAY),
    ("Test mobile layout on real phone", "flexible", None, 2, None, None),
    ("Review Telegram bot analytics", "recurring", "daily", None, "15:00", None),
    ("Back up SQLite database snapshot", "flexible", None, 2, None, None),
    ("Plan tomorrow's top 3 priorities", "recurring", "daily", None, "18:00", None),
    ("Clean up unused branches in git", "one_time", None, None, None, TODAY),
]

PERSONAL_TASKS = [
    ("Morning prayer & gratitude", "recurring", "daily", None, "06:30", None),
    ("Drink 2L of water", "recurring", "daily", None, None, None),
    ("30-minute walk or stretch", "flexible", None, 4, "07:30", None),
    ("Read 15 pages of a book", "flexible", None, 5, None, None),
    ("Buy groceries & foodstuffs", "one_time", None, None, "16:30", TODAY),
    ("Call family to check in", "flexible", None, 2, "19:30", None),
    ("Tidy desk and workspace", "recurring", "daily", None, "20:00", None),
    ("Log today's expenses in Finance", "recurring", "daily", None, "21:00", None),
    ("Prep clothes for tomorrow", "recurring", "daily", None, "21:30", None),
    ("No screens 30 mins before sleep", "recurring", "daily", None, "22:30", None),
]


def run():
    init_db()
    db = SessionLocal()
    try:
        for title, activity_type, schedule_rule, weekly_target, scheduled_time, due_date in BUSINESS_TASKS:
            db.add(
                Activity(
                    title=title,
                    category="business",
                    activity_type=activity_type,
                    schedule_rule=schedule_rule,
                    weekly_target=weekly_target,
                    scheduled_time=scheduled_time,
                    due_date=due_date,
                    is_active=True,
                )
            )
        for title, activity_type, schedule_rule, weekly_target, scheduled_time, due_date in PERSONAL_TASKS:
            db.add(
                Activity(
                    title=title,
                    category="personal",
                    activity_type=activity_type,
                    schedule_rule=schedule_rule,
                    weekly_target=weekly_target,
                    scheduled_time=scheduled_time,
                    due_date=due_date,
                    is_active=True,
                )
            )
        db.commit()
        print("Seeded 10 business + 10 personal tasks for today.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
