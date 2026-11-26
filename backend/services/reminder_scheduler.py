"""Notification Engine: scheduled Email + Telegram reminders with jitter."""
import os
from collections import Counter
from datetime import date, datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

from api.routes.activities import _is_due_today
from data.database import SessionLocal
from data.models import Activity, ActivityLog, Note, Transaction
from services.email_service import send_email
from services.email_templates import (
    render_morning_html,
    render_nudge_html,
    render_slacking_html,
    render_summary_html,
)
from services.reminder_messages import (
    celebration_telegram,
    finance_1_email,
    finance_1_telegram,
    finance_2_email,
    finance_2_telegram,
    morning_email,
    morning_telegram,
    slacking_email,
    slacking_telegram,
    summary_email,
    summary_telegram,
)
from services.telegram_service import send_telegram

TZ = "Africa/Lagos"
scheduler = BackgroundScheduler(timezone=TZ)


def _app_url() -> str:
    return os.getenv("APP_URL", "http://localhost:5173").rstrip("/")


def _today_stats(db):
    today = date.today()
    week_start = today - timedelta(days=today.weekday())
    activities = db.query(Activity).filter(Activity.is_active == True).all()  # noqa: E712
    week_logs = db.query(ActivityLog).filter(ActivityLog.completed_date >= week_start).all()
    completed_ids = {log.activity_id for log in week_logs if log.completed_date == today}
    week_counts = Counter(log.activity_id for log in week_logs)

    due = [a for a in activities if _is_due_today(a, today, week_counts, completed_ids)]
    pending = [a for a in due if a.id not in completed_ids]
    completed = [a for a in due if a.id in completed_ids]
    txs = db.query(Transaction).filter(Transaction.tx_date == today).all()
    notes_today = db.query(Note).filter(Note.created_at >= datetime.combine(today, datetime.min.time())).count()
    return due, pending, completed, txs, notes_today


def trigger_morning_kickoff():
    """Trigger 1: 8:00 AM ± 10m — Today's plan."""
    db = SessionLocal()
    try:
        due, _, _, _, _ = _today_stats(db)
        if not due:
            return
        biz = [a for a in due if a.category == "business"]
        per = [a for a in due if a.category == "personal"]
        url = _app_url()

        sub, body = morning_email(biz, per, url)
        html = render_morning_html(biz, per, url)
        send_email(sub, body, html=html)
        send_telegram(morning_telegram(len(due), len(biz), len(per), url))
    finally:
        db.close()


def trigger_finance_nudge_1():
    """Trigger 2: 1:00 PM ± 15m — 0 transactions recorded today."""
    db = SessionLocal()
    try:
        _, _, _, txs, _ = _today_stats(db)
        if len(txs) > 0:
            return
        url = _app_url()
        sub, body = finance_1_email(url)
        html = render_nudge_html("It's 1PM and your Finance page is EMPTY 😬", body, f"{url}/finance", "Log Expenses Now")
        send_email(sub, body, html=html)
        send_telegram(finance_1_telegram(url))
    finally:
        db.close()


def trigger_finance_nudge_2():
    """Trigger 3: 8:30 PM ± 15m — Still 0 transactions today."""
    db = SessionLocal()
    try:
        _, _, _, txs, _ = _today_stats(db)
        if len(txs) > 0:
            return
        url = _app_url()
        sub, body = finance_2_email(url)
        html = render_nudge_html("Last Call Boss ⏳", body, f"{url}/finance", "Record Before Bed")
        send_email(sub, body, html=html)
        send_telegram(finance_2_telegram(url))
    finally:
        db.close()


def trigger_evening_check():
    """Trigger 4 (Slacking >50% undone) or Trigger 4b (100% done celebration) at 9:00 PM ± 10m."""
    db = SessionLocal()
    try:
        due, pending, completed, _, _ = _today_stats(db)
        if not due:
            return
        url = _app_url()

        if len(pending) == 0:
            send_telegram(celebration_telegram(len(due)))
            return

        if len(pending) / len(due) > 0.5:
            sub, body = slacking_email(pending, len(due), len(completed), url)
            html = render_slacking_html(pending, len(due), len(completed), url)
            send_email(sub, body, html=html)
            send_telegram(slacking_telegram(len(due), len(completed), len(pending), url))
    finally:
        db.close()


def trigger_daily_summary():
    """Trigger 7: 10:00 PM ± 10m — Daily scorecard."""
    db = SessionLocal()
    try:
        due, _, completed, txs, notes_today = _today_stats(db)
        pct = int((len(completed) / len(due)) * 100) if due else 0
        total_spent = sum(t.amount for t in txs if t.tx_type in ("expense", "gift_given"))
        today_str = date.today().strftime("%A %b %d")
        url = _app_url()

        sub, body = summary_email(today_str, len(completed), len(due), pct, len(txs), total_spent, notes_today)
        html = render_summary_html(today_str, len(completed), len(due), pct, len(txs), total_spent, notes_today, url)
        send_email(sub, body, html=html)
        send_telegram(summary_telegram(len(completed), len(due), pct, len(txs), total_spent, notes_today))
    finally:
        db.close()


TRIGGERS = {
    "morning": trigger_morning_kickoff,
    "finance_1": trigger_finance_nudge_1,
    "finance_2": trigger_finance_nudge_2,
    "evening": trigger_evening_check,
    "summary": trigger_daily_summary,
}


def start_scheduler():
    if scheduler.running:
        return
    scheduler.add_job(trigger_morning_kickoff, CronTrigger(hour=8, minute=0, timezone=TZ), jitter=600, id="morning", replace_existing=True)
    scheduler.add_job(trigger_finance_nudge_1, CronTrigger(hour=13, minute=0, timezone=TZ), jitter=900, id="finance_1", replace_existing=True)
    scheduler.add_job(trigger_finance_nudge_2, CronTrigger(hour=20, minute=30, timezone=TZ), jitter=900, id="finance_2", replace_existing=True)
    scheduler.add_job(trigger_evening_check, CronTrigger(hour=21, minute=0, timezone=TZ), jitter=600, id="evening", replace_existing=True)
    scheduler.add_job(trigger_daily_summary, CronTrigger(hour=22, minute=0, timezone=TZ), jitter=600, id="summary", replace_existing=True)
    scheduler.start()


def shutdown_scheduler():
    if scheduler.running:
        scheduler.shutdown(wait=False)
