from datetime import date, datetime
from sqlalchemy import Boolean, Column, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from data.database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(50), nullable=False, default="business")  # business | personal
    activity_type = Column(String(50), nullable=False, default="flexible")  # recurring | flexible | one_time
    schedule_rule = Column(String(50), nullable=True)  # daily | weekly | custom_days | None
    schedule_day = Column(Integer, nullable=True)  # 0 (Mon) - 6 (Sun) for weekly
    schedule_days = Column(String(50), nullable=True)  # comma-separated e.g. "0,2,4"
    weekly_target = Column(Integer, nullable=True)  # e.g. 2 or 3 times/week for flexible
    scheduled_time = Column(String(10), nullable=True)  # "HH:MM"
    due_date = Column(Date, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    logs = relationship("ActivityLog", back_populates="activity", cascade="all, delete-orphan")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    activity_id = Column(Integer, ForeignKey("activities.id", ondelete="CASCADE"), nullable=False, index=True)
    completed_date = Column(Date, nullable=False, default=date.today, index=True)
    completed_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    activity = relationship("Activity", back_populates="logs")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    tx_date = Column(Date, nullable=False, default=date.today, index=True)
    tx_time = Column(String(10), nullable=True)  # HH:MM (24h)
    account = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    notes = Column(Text, nullable=True)
    category = Column(String(100), nullable=False)
    tx_type = Column(String(50), nullable=False, default="expense")  # expense | income | transfer | bank_charge
    amount = Column(Float, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    purchase_items = relationship("PurchaseItem", back_populates="transaction", cascade="all, delete-orphan")


class PurchaseItem(Base):
    __tablename__ = "purchase_items"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id", ondelete="CASCADE"), nullable=False, index=True)
    item_name = Column(String(255), nullable=False)
    quantity = Column(Float, nullable=False, default=1)
    unit = Column(String(50), nullable=True)   # Piece | Sachet | Nylon | Loaf | Cup | Bulb | kg | etc.
    seller = Column(String(100), nullable=True)
    amount = Column(Float, nullable=False)
    notes = Column(String(255), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    transaction = relationship("Transaction", back_populates="purchase_items")


class AccountOpeningBalance(Base):
    __tablename__ = "account_opening_balances"

    id = Column(Integer, primary_key=True, index=True)
    account = Column(String(100), nullable=False, unique=True)
    opening_date = Column(Date, nullable=False)
    amount = Column(Float, nullable=False, default=0.0)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    folder = Column(String(100), nullable=False, default="General")
    content = Column(String, nullable=False, default="")
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)


class NoteFolder(Base):
    __tablename__ = "note_folders"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)


class AuthSession(Base):
    __tablename__ = "auth_sessions"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String(255), unique=True, index=True, nullable=False)
    device_name = Column(String(100), nullable=True)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)


class PendingTelegramBatch(Base):
    __tablename__ = "pending_telegram_batches"

    message_id = Column(Integer, primary_key=True, index=True)
    payload_json = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

