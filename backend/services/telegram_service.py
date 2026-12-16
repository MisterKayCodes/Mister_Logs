"""Telegram Bot notification & interactive finance-logging service."""
from datetime import date as date_type
import json
import os
import re
from typing import Any

from dotenv import load_dotenv
import httpx
from sqlalchemy.orm import Session

from data.models import PendingTelegramBatch, PurchaseItem, Transaction
from data.schemas import TransactionCreate

load_dotenv()


def save_pending_batch(db: Session, message_id: int, batch: list[dict[str, Any]]) -> None:
    """Persist a pending Telegram batch in SQLite so any worker can resolve it."""
    existing = db.query(PendingTelegramBatch).filter(PendingTelegramBatch.message_id == message_id).first()
    if existing:
        existing.payload_json = json.dumps(batch)
    else:
        db.add(PendingTelegramBatch(message_id=message_id, payload_json=json.dumps(batch)))
    db.commit()


def get_pending_batch(db: Session, message_id: int) -> list[dict[str, Any]] | None:
    """Retrieve a pending Telegram batch from SQLite without deleting it."""
    row = db.query(PendingTelegramBatch).filter(PendingTelegramBatch.message_id == message_id).first()
    return json.loads(row.payload_json) if row else None


def pop_pending_batch(db: Session, message_id: int) -> list[dict[str, Any]] | None:
    """Retrieve and delete a pending Telegram batch from SQLite."""
    row = db.query(PendingTelegramBatch).filter(PendingTelegramBatch.message_id == message_id).first()
    if not row:
        return None
    batch = json.loads(row.payload_json)
    db.delete(row)
    db.commit()
    return batch

FINANCE_PROMPT_TEMPLATE = """You are a strict JSON formatter for my personal finance tracker (Mister Log).
Convert my messy voice/text dump into a JSON array of transactions.

OUTPUT RULES:
1. Output ONLY a valid JSON array inside a single ```json code block. No intro, no outro, no explanations.
2. Keep each ```json code block under 3,800 characters. If there are more transactions, split them into multiple separate ```json code blocks so each fits in one Telegram message.
3. Default account is "PalmPay" unless another bank ("UBA", "Sterling", "FCMB", "Kuda", "Cash", "Bybit") is stated.
4. Moving money between my own banks (e.g. UBA -> PalmPay, Sterling -> PalmPay) is "internal_transfer" with category "Transfer", NEVER "income".
5. Whenever multiple items or quantities/units are bought, include an "items" array and ensure sum(item.amount) == transaction.amount. "quantity" in items must ALWAYS be a number (default 1, NEVER null).
6. ALWAYS fill "notes" with the "Why" (the reason/context for the spend or transfer, e.g. "Cooking beans for the week", "Funding PalmPay for groceries"). Never leave "notes" null unless zero context was given.

SCHEMA PER OBJECT:
{
  "tx_date": "YYYY-MM-DD",
  "tx_time": "HH:MM",
  "tx_type": "expense | income | internal_transfer | gift_given | gift_received | refund",
  "amount": 1400,
  "account": "PalmPay | UBA | Sterling | FCMB | Kuda | Cash | Bybit",
  "category": "Data & Airtime | Betting | Food & Groceries | Transport | Utilities | Transfer | Telegram Stars | Entertainment | Other",
  "description": "Short clean summary",
  "notes": "Why/context for this transaction (required when context is given)",
  "items": [
    {"item_name": "Beans", "quantity": 3, "unit": "cups", "seller": "Mummy Precious", "amount": 900}
  ]
}

EXAMPLE INPUT:
"dec 13 at 11:17am i received 2500 from uba, then at 11:24am spent 1400 on 3 cups beans at 300 each and 3 onions for 500"

EXAMPLE OUTPUT:
```json
[
  {"tx_date":"2026-12-13","tx_time":"11:17","tx_type":"internal_transfer","amount":2500,"account":"PalmPay","category":"Transfer","description":"Received from UBA","notes":"Funding PalmPay for groceries","items":[]},
  {"tx_date":"2026-12-13","tx_time":"11:24","tx_type":"expense","amount":1400,"account":"PalmPay","category":"Food & Groceries","description":"Beans (3 cups) & Onions (3)","notes":"Cooking beans","items":[{"item_name":"Beans","quantity":3,"unit":"cups","seller":null,"amount":900},{"item_name":"Onions","quantity":3,"unit":"pcs","seller":null,"amount":500}]}
]
```

Now format this:
"""


def send_telegram(text: str) -> bool:
    """Send a plain chat message via Telegram Bot API. Logs to console if not configured."""
    token = os.getenv("TELEGRAM_BOT_TOKEN", "")
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "")

    if not token or not chat_id:
        print(f"[telegram_service] MOCK SEND -> Chat: {chat_id or '(unset)'}\n{text}")
        return True

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    try:
        resp = httpx.post(url, json={"chat_id": chat_id, "text": text}, timeout=10)
        resp.raise_for_status()
        return True
    except Exception as exc:
        print(f"[telegram_service] Failed to send Telegram message: {exc}")
        return False


def tg_call(method: str, payload: dict[str, Any]) -> dict[str, Any]:
    """Call any Telegram Bot API method."""
    token = os.getenv("TELEGRAM_BOT_TOKEN", "")
    if not token:
        return {}
    url = f"https://api.telegram.org/bot{token}/{method}"
    resp = httpx.post(url, json=payload, timeout=10)
    resp.raise_for_status()
    return resp.json()


def extract_json_array(text: str) -> list[dict[str, Any]]:
    """Extract and validate a JSON array of transactions from raw text or ```json fences."""
    cleaned = text.strip()
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", cleaned, re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    data = json.loads(cleaned)
    if not isinstance(data, list) or not data:
        raise ValueError("Expected a non-empty JSON array of transactions.")
    for tx in data:
        TransactionCreate(
            tx_date=date_type.fromisoformat(tx["tx_date"]) if tx.get("tx_date") else None,
            tx_time=tx.get("tx_time"),
            account=tx.get("account", "PalmPay"),
            description=tx["description"],
            notes=tx.get("notes"),
            category=tx.get("category", "Other"),
            tx_type=tx.get("tx_type", "expense"),
            amount=float(tx["amount"]),
        )
    return data


def format_preview(batch: list[dict[str, Any]]) -> str:
    """Format a human-readable preview of parsed transactions for Telegram confirmation."""
    lines = [f"📋 Ready to log {len(batch)} transaction(s):\n"]
    totals = {"expense": 0.0, "income": 0.0, "internal_transfer": 0.0}

    for idx, tx in enumerate(batch, 1):
        t_type = tx.get("tx_type", "expense")
        amt = float(tx.get("amount", 0))
        if t_type in totals:
            totals[t_type] += amt

        dt = f"{tx.get('tx_date', '')} {tx.get('tx_time') or ''}".strip()
        lines.append(
            f"{idx}. [{dt}] ₦{amt:,.0f} • {t_type} ({tx.get('account', 'PalmPay')})\n"
            f"   {tx.get('description', '')} [{tx.get('category', 'Other')}]"
        )
        for item in tx.get("items") or []:
            qty = item.get("quantity", 1)
            unit = item.get("unit") or ""
            lines.append(
                f"   • {item.get('item_name')}: {qty} {unit} = ₦{float(item.get('amount', 0)):,.0f}".replace("  ", " ")
            )

    lines.append(
        f"\nExpense: ₦{totals['expense']:,.0f} | Income: ₦{totals['income']:,.0f} | Transfers: ₦{totals['internal_transfer']:,.0f}"
    )
    preview = "\n".join(lines)
    return preview[:3900] + ("\n...(truncated)" if len(preview) > 3900 else "")


def save_batch(db: Session, batch: list[dict[str, Any]]) -> int:
    """Persist a validated batch of transactions and their purchase items."""
    saved = 0
    for raw_tx in batch:
        items = raw_tx.get("items") or []
        tx_payload = TransactionCreate(
            tx_date=date_type.fromisoformat(raw_tx["tx_date"]) if raw_tx.get("tx_date") else date_type.today(),
            tx_time=raw_tx.get("tx_time"),
            account=raw_tx.get("account", "PalmPay"),
            description=raw_tx["description"],
            notes=raw_tx.get("notes"),
            category=raw_tx.get("category", "Other"),
            tx_type=raw_tx.get("tx_type", "expense"),
            amount=float(raw_tx["amount"]),
        )
        tx_row = Transaction(**tx_payload.model_dump())
        db.add(tx_row)
        db.flush()
        for it in items:
            db.add(PurchaseItem(
                transaction_id=tx_row.id,
                item_name=it["item_name"],
                quantity=float(it.get("quantity") or 1),
                unit=it.get("unit"),
                seller=it.get("seller"),
                amount=float(it["amount"]),
                notes=it.get("notes"),
            ))
        saved += 1
    db.commit()
    return saved
