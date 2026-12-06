from datetime import date, datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict


CategoryType = Literal["business", "personal"]
ActivityType = Literal["recurring", "flexible", "one_time"]
ScheduleRuleType = Literal["daily", "weekly", "custom_days"]


class ActivityCreate(BaseModel):
    title: str
    category: CategoryType = "business"
    activity_type: ActivityType = "flexible"
    schedule_rule: Optional[ScheduleRuleType] = None
    schedule_day: Optional[int] = None
    schedule_days: Optional[str] = None
    weekly_target: Optional[int] = None
    scheduled_time: Optional[str] = None
    due_date: Optional[date] = None


class ActivityUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[CategoryType] = None
    activity_type: Optional[ActivityType] = None
    schedule_rule: Optional[ScheduleRuleType] = None
    schedule_day: Optional[int] = None
    schedule_days: Optional[str] = None
    weekly_target: Optional[int] = None
    scheduled_time: Optional[str] = None
    due_date: Optional[date] = None
    is_active: Optional[bool] = None


class ActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    category: str
    activity_type: str
    schedule_rule: Optional[str] = None
    schedule_day: Optional[int] = None
    schedule_days: Optional[str] = None
    weekly_target: Optional[int] = None
    scheduled_time: Optional[str] = None
    due_date: Optional[date] = None
    is_active: bool
    created_at: datetime


class TodayItemOut(ActivityOut):
    completed_today: bool = False


class TodayResponse(BaseModel):
    date: date
    business: list[TodayItemOut]
    personal: list[TodayItemOut]


TxType = Literal["expense", "income", "internal_transfer", "gift_given", "gift_received", "refund"]


class TransactionCreate(BaseModel):
    tx_date: Optional[date] = None
    tx_time: Optional[str] = None
    account: str
    description: str
    notes: Optional[str] = None
    category: str
    tx_type: TxType = "expense"
    amount: float


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tx_date: date
    tx_time: Optional[str] = None
    account: str
    description: str
    notes: Optional[str] = None
    category: str
    tx_type: str
    amount: float
    created_at: datetime


class NoteCreate(BaseModel):
    title: str
    folder: str = "General"
    content: str = ""


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    folder: Optional[str] = None
    content: Optional[str] = None


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    folder: str
    content: str
    created_at: datetime
    updated_at: datetime


class TransactionUpdate(BaseModel):
    tx_date: Optional[date] = None
    tx_time: Optional[str] = None
    account: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None
    category: Optional[str] = None
    tx_type: Optional[TxType] = None
    amount: Optional[float] = None


class PaginatedTransactions(BaseModel):
    items: list[TransactionOut]
    total: int
    page: int
    pages: int


class OpeningBalanceCreate(BaseModel):
    account: str
    opening_date: date
    amount: float


class AccountBalanceOut(BaseModel):
    account: str
    opening_date: Optional[date] = None
    opening: float
    closing: float


class BalancesSummaryOut(BaseModel):
    period: str
    total_opening: float
    total_closing: float
    accounts: list[AccountBalanceOut]


class ReconcileIn(BaseModel):
    account: str
    actual_balance: float


class PurchaseItemCreate(BaseModel):
    item_name: str
    quantity: float = 1
    unit: Optional[str] = None
    seller: Optional[str] = None
    amount: float
    notes: Optional[str] = None


class PurchaseItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    transaction_id: int
    item_name: str
    quantity: float
    unit: Optional[str] = None
    seller: Optional[str] = None
    amount: float
    notes: Optional[str] = None
    created_at: datetime


class FolderCreate(BaseModel):
    name: str


class FolderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
