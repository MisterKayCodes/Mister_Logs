"""One-way Telegram Bot notification service (safe console fallback)."""
import os
from dotenv import load_dotenv
import httpx

load_dotenv()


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
