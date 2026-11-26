"""HTML email layout generator and templates for Mister Log."""

def _wrap_html(content: str) -> str:
    """Dark-mode luxury/minimalist card container matching Mister Log web theme."""
    return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {{
      margin: 0;
      padding: 24px 12px;
      background-color: #09090b;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #f4f4f5;
    }}
    .card {{
      max-width: 520px;
      margin: 0 auto;
      background-color: #18181b;
      border: 1px solid #27272a;
      border-radius: 16px;
      padding: 28px 24px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
    }}
    .header {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #27272a;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }}
    .logo {{
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #ffffff;
    }}
    .badge {{
      display: inline-block;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background-color: #27272a;
      color: #a1a1aa;
      padding: 3px 8px;
      border-radius: 6px;
    }}
    h1 {{
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 12px 0;
      line-height: 1.3;
    }}
    p {{
      font-size: 14px;
      line-height: 1.5;
      color: #a1a1aa;
      margin: 0 0 16px 0;
    }}
    .section-title {{
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #71717a;
      margin: 16px 0 8px 0;
    }}
    .task-item {{
      background-color: #27272a;
      border: 1px solid #3f3f46;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 6px;
      font-size: 13px;
      font-weight: 500;
      color: #e4e4e7;
    }}
    .task-tag {{
      float: right;
      font-size: 10px;
      color: #a1a1aa;
      text-transform: capitalize;
    }}
    .stat-grid {{
      display: table;
      width: 100%;
      margin: 16px 0;
    }}
    .stat-box {{
      display: table-cell;
      width: 33.33%;
      background-color: #09090b;
      border: 1px solid #27272a;
      border-radius: 10px;
      padding: 12px;
      text-align: center;
    }}
    .stat-val {{
      font-size: 18px;
      font-weight: 700;
      color: #10b981;
      margin-bottom: 2px;
    }}
    .stat-label {{
      font-size: 10px;
      color: #71717a;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }}
    .btn {{
      display: block;
      width: 100%;
      box-sizing: border-box;
      text-align: center;
      background-color: #059669;
      color: #ffffff !important;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      padding: 12px;
      border-radius: 10px;
      margin-top: 22px;
    }}
    .footer {{
      text-align: center;
      font-size: 11px;
      color: #52525b;
      margin-top: 20px;
    }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <span class="logo">MISTER LOG</span>
      <span class="badge">COMMAND CENTRE</span>
    </div>
    {content}
    <div class="footer">
      Mister Log · Your Personal OS
    </div>
  </div>
</body>
</html>"""


def render_morning_html(biz: list, per: list, app_url: str) -> str:
    biz_html = "".join(
        f'<div class="task-item"><span>{a.title}</span><span class="task-tag">{a.activity_type.replace("_", "-")}</span></div>'
        for a in biz[:5]
    ) or '<p style="font-size:12px; color:#52525b;">No business items.</p>'

    per_html = "".join(
        f'<div class="task-item"><span>{a.title}</span><span class="task-tag">{a.activity_type.replace("_", "-")}</span></div>'
        for a in per[:5]
    ) or '<p style="font-size:12px; color:#52525b;">No personal items.</p>'

    content = f"""
      <h1>Rise up boss 🌅</h1>
      <p>Here is your mission brief for today. Clock already started without you.</p>

      <div class="section-title">Business Focus ({len(biz)})</div>
      {biz_html}

      <div class="section-title">Personal Focus ({len(per)})</div>
      {per_html}

      <a href="{app_url}" class="btn">Open Mister Log →</a>
    """
    return _wrap_html(content)


def render_nudge_html(title: str, message: str, cta_url: str, cta_label: str) -> str:
    content = f"""
      <h1>{title}</h1>
      <p>{message}</p>
      <a href="{cta_url}" class="btn">{cta_label} →</a>
    """
    return _wrap_html(content)


def render_slacking_html(pending: list, total_count: int, completed_count: int, app_url: str) -> str:
    items_html = "".join(
        f'<div class="task-item" style="border-left: 3px solid #ef4444;">{a.title}</div>'
        for a in pending[:8]
    )
    content = f"""
      <h1 style="color: #f87171;">Evening Audit ⚠️</h1>
      <p>You had <strong>{total_count}</strong> tasks today and finished <strong>{completed_count}</strong>. That leaves <strong>{len(pending)}</strong> still looking at you.</p>

      <div class="section-title">Still Pending</div>
      {items_html}

      <a href="{app_url}" class="btn">Review Today →</a>
    """
    return _wrap_html(content)


def render_summary_html(today_str: str, completed_count: int, total_count: int, pct: int, tx_count: int, total_spent: float, notes_count: int, app_url: str) -> str:
    content = f"""
      <h1>Daily Scorecard 📊</h1>
      <p style="margin-bottom: 20px;">Performance overview for {today_str}</p>

      <div class="stat-grid">
        <div class="stat-box" style="margin-right: 6px;">
          <div class="stat-val">{pct}%</div>
          <div class="stat-label">Tasks Done</div>
        </div>
        <div class="stat-box" style="margin-right: 6px;">
          <div class="stat-val" style="color: #38bdf8;">₦{total_spent:,.0f}</div>
          <div class="stat-label">Logged ({tx_count})</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" style="color: #a78bfa;">{notes_count}</div>
          <div class="stat-label">New Notes</div>
        </div>
      </div>

      <p style="margin-top: 16px;">Tomorrow starts in 2 hours. Plan it tonight with a clean head.</p>

      <a href="{app_url}" class="btn">Open Dashboard →</a>
    """
    return _wrap_html(content)
