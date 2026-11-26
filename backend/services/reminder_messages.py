"""Notification message templates and copy for Mister Log (Emails & Telegram)."""

# ── 1. Morning Kickoff (8:00 AM) ─────────────────────────────────────────────
def morning_email(biz_tasks: list, per_tasks: list, app_url: str) -> tuple[str, str]:
    subject = "Rise up boss — here's your plan for today"
    lines = ["Good morning. Here's what today looks like:\n"]
    if biz_tasks:
        lines.append(f"BUSINESS ({len(biz_tasks)}):")
        lines.extend(f"  - {t.title} [{t.activity_type.replace('_', '-')}]" for t in biz_tasks[:5])
    if per_tasks:
        lines.append(f"\nPERSONAL ({len(per_tasks)}):")
        lines.extend(f"  - {t.title} [{t.activity_type.replace('_', '-')}]" for t in per_tasks[:5])
    lines.append(f"\nOpen Mister Log: {app_url}\nNo excuses today.")
    return subject, "\n".join(lines)


def morning_telegram(total_due: int, biz_count: int, per_count: int, app_url: str) -> str:
    return (
        f"Oga good morning 🌅 Today's mission brief is ready — you have {total_due} things on your plate "
        f"({biz_count} business, {per_count} personal). The clock already started without you. "
        f"Go attack the day boss: {app_url}"
    )


# ── 2. Finance Nudge #1 (1:00 PM) ───────────────────────────────────────────
def finance_1_email(app_url: str) -> tuple[str, str]:
    subject = "It's 1PM and your Finance page is EMPTY bro 😬"
    body = (
        f"Real talk. It's past 1PM and you haven't recorded a single transaction today. "
        f"You left the house, you spent money. Log those expenses now boss: {app_url}/finance"
    )
    return subject, body


def finance_1_telegram(app_url: str) -> str:
    return (
        f"Bro 😂 it's 1PM and you have 0 transactions today. You mean to tell me you haven't spent a single naira "
        f"since morning? Log those expenses now boss before you forget: {app_url}/finance"
    )


# ── 3. Finance Nudge #2 (8:30 PM) ───────────────────────────────────────────
def finance_2_email(app_url: str) -> tuple[str, str]:
    subject = "Last call boss. Log your money before you sleep."
    body = (
        f"You had all day and still 0 transactions recorded today. "
        f"Go to Finance, record what you spent, and sleep with a clear conscience: {app_url}/finance"
    )
    return subject, body


def finance_2_telegram(app_url: str) -> str:
    return (
        f"Okay so we're really doing this 😑 It's almost 9PM and still 0 transactions recorded today. "
        f"One last time — log those expenses before bed or be confused next week. Your call boss: {app_url}/finance"
    )


# ── 4. Slacking Check (>50% unfinished) ─────────────────────────────────────
def slacking_email(pending_tasks: list, total_count: int, completed_count: int, app_url: str) -> tuple[str, str]:
    subject = f"You have {len(pending_tasks)} tasks still untouched bro. What happened today?"
    pending_list = "\n".join(f"  - {t.title}" for t in pending_tasks[:8])
    body = (
        f"Evening audit. You had {total_count} tasks today and finished {completed_count}.\n\n"
        f"Still pending:\n{pending_list}\n\nFix it tomorrow: {app_url}"
    )
    return subject, body


def slacking_telegram(total_count: int, completed_count: int, pending_count: int, app_url: str) -> str:
    return (
        f"Evening check-in 🗂 You had {total_count} tasks today and finished {completed_count}, "
        f"so {pending_count} are still sitting there looking at you. Streaks die one lazy evening at a time: {app_url}"
    )


# ── 4b. Celebration (100% completed) ─────────────────────────────────────────
def celebration_telegram(total_count: int) -> str:
    return (
        f"Oga wait 👀 ALL {total_count} tasks done today?? Every single one? "
        f"Respect boss 🫡 Go rest, you earned it. Same energy tomorrow."
    )


# ── 7. Daily Scorecard (10:00 PM) ────────────────────────────────────────────
def summary_email(today_str: str, completed_count: int, total_count: int, pct: int, tx_count: int, total_spent: float, notes_count: int) -> tuple[str, str]:
    subject = f"Today's scorecard — {today_str}"
    body = (
        f"Here's how today went ({today_str}):\n\n"
        f"  ACTIVITIES: {completed_count} / {total_count} done ({pct}%)\n"
        f"  FINANCE:    {tx_count} transactions recorded (₦{total_spent:,.0f} spent)\n"
        f"  NOTES:      {notes_count} note(s) added\n\n"
        f"Tomorrow starts in 2 hours. Plan it tonight."
    )
    return subject, body


def summary_telegram(completed_count: int, total_count: int, pct: int, tx_count: int, total_spent: float, notes_count: int) -> str:
    return (
        f"Today's scorecard 📊\n\n"
        f"✅ Activities: {completed_count}/{total_count} done ({pct}%)\n"
        f"💰 Finance: ₦{total_spent:,.0f} logged ({tx_count} tx)\n"
        f"📝 Notes: {notes_count} new\n\n"
        f"Tomorrow is a clean slate boss. Use it."
    )
