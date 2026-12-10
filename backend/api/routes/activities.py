import csv
import io
from collections import Counter
from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import JSONResponse, StreamingResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from data.database import get_db
from data.models import Activity, ActivityLog
from data.schemas import ActivityCreate, ActivityOut, ActivityUpdate, TodayItemOut, TodayResponse

router = APIRouter(prefix="/api", tags=["Activities"])


def _is_due_today(
    activity: Activity,
    today: date,
    week_counts: Counter,
    completed_today_ids: set[int],
    completed_before_today_ids: set[int] | None = None,
) -> bool:
    """Return True if an active activity should appear on today's checklist."""
    if not activity.is_active:
        return False
    if activity.activity_type == "recurring":
        if activity.schedule_rule == "daily":
            return True
        if activity.schedule_rule == "weekly":
            return activity.schedule_day == today.weekday()
        if activity.schedule_rule == "custom_days" and activity.schedule_days:
            days = {d.strip() for d in activity.schedule_days.split(",") if d.strip()}
            return str(today.weekday()) in days
        return True
    if activity.activity_type == "flexible":
        if activity.weekly_target and activity.id not in completed_today_ids:
            return week_counts[activity.id] < activity.weekly_target
        return True
    if activity.activity_type == "one_time":
        if completed_before_today_ids and activity.id in completed_before_today_ids:
            return False
        if activity.due_date:
            return activity.due_date <= today
        return True
    return True


@router.get("/today", response_model=TodayResponse)
def get_today(db: Session = Depends(get_db)):
    today = date.today()
    week_start = today - timedelta(days=today.weekday())  # Monday of current week
    activities = (
        db.query(Activity)
        .filter(Activity.is_active == True)
        .order_by(Activity.scheduled_time.asc().nullslast(), Activity.id.asc())
        .all()
    )
    week_logs = db.query(ActivityLog).filter(ActivityLog.completed_date >= week_start).all()
    completed_ids = {log.activity_id for log in week_logs if log.completed_date == today}
    week_counts = Counter(log.activity_id for log in week_logs)
    completed_before_today_ids = {
        log.activity_id
        for log in db.query(ActivityLog.activity_id).filter(ActivityLog.completed_date < today).all()
    }

    business, personal = [], []
    for act in activities:
        if not _is_due_today(act, today, week_counts, completed_ids, completed_before_today_ids):
            continue
        item = TodayItemOut.model_validate(act)
        item.completed_today = act.id in completed_ids
        if act.category == "personal":
            personal.append(item)
        else:
            business.append(item)

    return TodayResponse(date=today, business=business, personal=personal)


@router.post("/activities/{activity_id}/toggle")
def toggle_activity_today(activity_id: int, db: Session = Depends(get_db)):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found")

    today = date.today()
    existing = (
        db.query(ActivityLog)
        .filter(ActivityLog.activity_id == activity_id, ActivityLog.completed_date == today)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"activity_id": activity_id, "completed_today": False}

    db.add(ActivityLog(activity_id=activity_id, completed_date=today))
    db.commit()
    return {"activity_id": activity_id, "completed_today": True}


@router.get("/activities", response_model=list[ActivityOut])
def list_activities(include_inactive: bool = False, db: Session = Depends(get_db)):
    q = db.query(Activity)
    if not include_inactive:
        q = q.filter(Activity.is_active == True)
    return q.order_by(Activity.id.desc()).all()


@router.post("/activities", response_model=ActivityOut, status_code=201)
def create_activity(payload: ActivityCreate, db: Session = Depends(get_db)):
    act = Activity(**payload.model_dump())
    db.add(act)
    db.commit()
    db.refresh(act)
    return act


@router.patch("/activities/{activity_id}", response_model=ActivityOut)
def update_activity(activity_id: int, payload: ActivityUpdate, db: Session = Depends(get_db)):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(act, field, value)
    db.commit()
    db.refresh(act)
    return act


@router.delete("/activities/{activity_id}")
def delete_activity(activity_id: int, db: Session = Depends(get_db)):
    act = db.query(Activity).filter(Activity.id == activity_id).first()
    if not act:
        raise HTTPException(status_code=404, detail="Activity not found")
    db.delete(act)
    db.commit()
    return {"deleted": True, "id": activity_id}


@router.get("/activities/stats")
def get_activity_stats(
    period: Literal["today", "week", "month", "all"] = Query("all"),
    db: Session = Depends(get_db),
):
    """Return completion counts and last-done dates per activity for a time period."""
    today = date.today()
    start_date = None
    if period == "today":
        start_date = today
    elif period == "week":
        start_date = today - timedelta(days=today.weekday())
    elif period == "month":
        start_date = today.replace(day=1)

    log_q = db.query(
        ActivityLog.activity_id,
        func.count(ActivityLog.id).label("completions"),
        func.min(ActivityLog.completed_date).label("first_done"),
        func.max(ActivityLog.completed_date).label("last_done"),
    )
    if start_date is not None:
        log_q = log_q.filter(ActivityLog.completed_date >= start_date)
    log_rows = {row.activity_id: row for row in log_q.group_by(ActivityLog.activity_id).all()}

    activities = db.query(Activity).order_by(Activity.id.asc()).all()
    items = []
    for act in activities:
        row = log_rows.get(act.id)
        items.append({
            "id": act.id,
            "title": act.title,
            "category": act.category,
            "activity_type": act.activity_type,
            "schedule_rule": act.schedule_rule,
            "weekly_target": act.weekly_target,
            "is_active": act.is_active,
            "completions": row.completions if row else 0,
            "first_done": row.first_done.isoformat() if row and row.first_done else None,
            "last_done": row.last_done.isoformat() if row and row.last_done else None,
        })

    items.sort(key=lambda x: (-x["completions"], x["id"]))
    total_completions = sum(x["completions"] for x in items)
    top_activity = items[0] if items and items[0]["completions"] > 0 else None

    return {
        "period": period,
        "total_completions": total_completions,
        "top_activity": top_activity["title"] if top_activity else None,
        "top_completions": top_activity["completions"] if top_activity else 0,
        "items": items,
    }


@router.get("/activities/export")
def export_activities(
    format: Literal["csv", "json"] = Query("csv"),
    scope: Literal["activities", "logs"] = Query("activities"),
    db: Session = Depends(get_db),
):
    if scope == "logs":
        logs = (
            db.query(ActivityLog, Activity.title, Activity.category)
            .join(Activity, ActivityLog.activity_id == Activity.id)
            .order_by(ActivityLog.completed_date.desc(), ActivityLog.id.desc())
            .all()
        )
        if format == "json":
            data = [
                {
                    "log_id": log.id,
                    "activity_id": log.activity_id,
                    "title": title,
                    "category": category,
                    "completed_date": log.completed_date.isoformat(),
                    "completed_at": log.completed_at.isoformat(),
                }
                for log, title, category in logs
            ]
            return JSONResponse(
                content=data,
                headers={"Content-Disposition": "attachment; filename=mister_log_activity_logs.json"},
            )
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["log_id", "activity_id", "title", "category", "completed_date", "completed_at"])
        for log, title, category in logs:
            writer.writerow([log.id, log.activity_id, title, category, log.completed_date.isoformat(), log.completed_at.isoformat()])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=mister_log_activity_logs.csv"},
        )

    activities = db.query(Activity).order_by(Activity.id.asc()).all()
    if format == "json":
        data = [ActivityOut.model_validate(a).model_dump(mode="json") for a in activities]
        return JSONResponse(
            content=data,
            headers={"Content-Disposition": "attachment; filename=mister_log_activities.json"},
        )

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        ["id", "title", "category", "activity_type", "schedule_rule", "schedule_day", "schedule_days", "weekly_target", "scheduled_time", "due_date", "is_active", "created_at"]
    )
    for a in activities:
        writer.writerow([
            a.id, a.title, a.category, a.activity_type,
            a.schedule_rule or "", a.schedule_day if a.schedule_day is not None else "",
            a.schedule_days or "", a.weekly_target if a.weekly_target is not None else "",
            a.scheduled_time or "", a.due_date.isoformat() if a.due_date else "",
            a.is_active, a.created_at.isoformat(),
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=mister_log_activities.csv"},
    )
