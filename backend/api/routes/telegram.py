"""Thin Telegram webhook route for /prompt and batch finance logging."""
import os

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from data.database import get_db
from services.telegram_service import (
    FINANCE_PROMPT_TEMPLATE,
    extract_json_array,
    format_preview,
    get_pending_batch,
    pop_pending_batch,
    save_batch,
    save_pending_batch,
    tg_call,
)

router = APIRouter(prefix="/api/telegram", tags=["telegram"])


@router.post("/webhook")
async def telegram_webhook(request: Request, db: Session = Depends(get_db)):
    update = await request.json()
    allowed_chat_id = str(os.getenv("TELEGRAM_CHAT_ID", "")).strip()

    callback = update.get("callback_query")
    if callback:
        cb_id = callback["id"]
        msg = callback.get("message", {})
        chat_id = str(msg.get("chat", {}).get("id", ""))
        msg_id = msg.get("message_id")
        data = callback.get("data", "")

        if allowed_chat_id and chat_id != allowed_chat_id:
            return {"ok": True}

        if data == "tg_log_cancel":
            pop_pending_batch(db, msg_id)
            tg_call("answerCallbackQuery", {"callback_query_id": cb_id, "text": "Cancelled"})
            tg_call("editMessageText", {"chat_id": chat_id, "message_id": msg_id, "text": "❌ Cancelled."})
            return {"ok": True}

        if data == "tg_log_send":
            batch = get_pending_batch(db, msg_id)
            if not batch:
                tg_call("answerCallbackQuery", {"callback_query_id": cb_id, "text": "Batch expired or already sent."})
                return {"ok": True}

            try:
                saved = save_batch(db, batch)
            except Exception as exc:
                tg_call("answerCallbackQuery", {"callback_query_id": cb_id, "text": f"Error: {exc}"[:180]})
                return {"ok": True}

            pop_pending_batch(db, msg_id)
            tg_call("answerCallbackQuery", {"callback_query_id": cb_id, "text": f"Logged {saved} transactions!"})
            tg_call("editMessageText", {"chat_id": chat_id, "message_id": msg_id, "text": f"✅ Logged {saved} transaction(s) to Mister Log!"})
            return {"ok": True}

    message = update.get("message")
    if not message:
        return {"ok": True}

    chat_id = str(message.get("chat", {}).get("id", ""))
    if allowed_chat_id and chat_id != allowed_chat_id:
        return {"ok": True}

    text = (message.get("text") or "").strip()
    if not text:
        return {"ok": True}

    if text.startswith("/prompt"):
        tg_call("sendMessage", {"chat_id": chat_id, "text": FINANCE_PROMPT_TEMPLATE})
        return {"ok": True}

    if "[" in text and "{" in text:
        try:
            batch = extract_json_array(text)
            preview = format_preview(batch)
            sent = tg_call("sendMessage", {
                "chat_id": chat_id,
                "text": preview,
                "reply_markup": {
                    "inline_keyboard": [[
                        {"text": "✅ Send", "callback_data": "tg_log_send"},
                        {"text": "❌ Cancel", "callback_data": "tg_log_cancel"},
                    ]]
                },
            })
            preview_id = sent.get("result", {}).get("message_id")
            if preview_id:
                save_pending_batch(db, preview_id, batch)
        except Exception as exc:
            tg_call("sendMessage", {"chat_id": chat_id, "text": f"⚠️ Could not parse JSON: {exc}"})

    return {"ok": True}
