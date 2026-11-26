import csv
import io
import math
from datetime import date, timedelta
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import JSONResponse, StreamingResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from data.database import get_db
from data.models import Transaction
from data.schemas import (
    PaginatedTransactions,
    TransactionCreate,
    TransactionOut,
    TransactionUpdate,
)

router = APIRouter(prefix="/api/finance", tags=["Finance"])


def _apply_period(q, period: Optional[str]):
    today = date.today()
    if period == "today":
        return q.filter(Transaction.tx_date == today)
    if period == "week":
        return q.filter(Transaction.tx_date >= today - timedelta(days=6))
    if period == "month":
        return q.filter(
            Transaction.tx_date >= today.replace(day=1)
        )
    return q


@router.get("/transactions", response_model=PaginatedTransactions)
def list_transactions(
    period: Optional[str] = None,
    search: Optional[str] = None,
    tx_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Transaction)
    q = _apply_period(q, period)

    if tx_type:
        q = q.filter(Transaction.tx_type == tx_type)

    if search:
        term = f"%{search}%"
        q = q.filter(
            or_(
                Transaction.description.ilike(term),
                Transaction.account.ilike(term),
                Transaction.category.ilike(term),
            )
        )

    total = q.count()
    pages = max(1, math.ceil(total / limit))
    items = (
        q.order_by(Transaction.tx_date.desc(), Transaction.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return PaginatedTransactions(items=items, total=total, page=page, pages=pages)


@router.post("/transactions", response_model=TransactionOut, status_code=201)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    if data["tx_date"] is None:
        data["tx_date"] = date.today()
    tx = Transaction(**data)
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.patch("/transactions/{tx_id}", response_model=TransactionOut)
def update_transaction(tx_id: int, payload: TransactionUpdate, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(tx, field, value)
    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/transactions/{tx_id}")
def delete_transaction(tx_id: int, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"deleted": True, "id": tx_id}


@router.get("/export")
def export_transactions(
    format: Literal["csv", "json"] = Query("csv"),
    db: Session = Depends(get_db),
):
    rows = db.query(Transaction).order_by(Transaction.tx_date.desc(), Transaction.id.desc()).all()
    if format == "json":
        data = [TransactionOut.model_validate(r).model_dump(mode="json") for r in rows]
        return JSONResponse(
            content=data,
            headers={"Content-Disposition": "attachment; filename=mister_log_finance.json"},
        )
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "tx_date", "account", "description", "category", "tx_type", "amount", "created_at"])
    for r in rows:
        writer.writerow([
            r.id, r.tx_date.isoformat(), r.account, r.description,
            r.category, r.tx_type, r.amount, r.created_at.isoformat(),
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=mister_log_finance.csv"},
    )
