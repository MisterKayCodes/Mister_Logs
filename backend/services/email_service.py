"""Gmail SMTP email service (zero external dependencies, safe console fallback)."""
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional
from dotenv import load_dotenv

load_dotenv()


def send_email(subject: str, text: str, html: Optional[str] = None, to: Optional[str] = None) -> bool:
    """Send an email via Gmail SMTP. Logs to console if SMTP_PASSWORD is not configured."""
    recipient = to or os.getenv("REMINDER_TO_EMAIL") or os.getenv("EMAIL_FROM", "")
    sender = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    port = int(os.getenv("SMTP_PORT", "587"))

    if not recipient or not sender or not password:
        print(f"[email_service] MOCK SEND -> To: {recipient or '(unset)'} | Subject: {subject}\n{text}")
        return True

    try:
        msg = MIMEMultipart("alternative")
        msg["From"] = f"Mister Log <{sender}>"
        msg["To"] = recipient
        msg["Subject"] = subject
        msg.attach(MIMEText(text, "plain", "utf-8"))
        if html:
            msg.attach(MIMEText(html, "html", "utf-8"))

        with smtplib.SMTP(host, port, timeout=15) as server:
            server.starttls()
            server.login(sender, password)
            server.sendmail(sender, [recipient], msg.as_string())
        return True
    except Exception as exc:
        print(f"[email_service] Failed to send email: {exc}")
        return False
