# Mister Log

Personal command centre — daily tasks, personal finance, and notes, backed by a reminder engine that coaches you through the day via email and Telegram.

Not a generic starter. This is the actual production app, built for a single operator. See `TECHNICAL_REFERENCE.md` for the full architecture and `USER_GUIDE.md` for daily usage.

---

## What It Does

- **Activities** — recurring, flexible, and one-time tasks with rich scheduling rules
- **Finance** — transactions across multiple accounts, with optional itemized purchase breakdowns
- **Notes** — foldered plain-text notes
- **Today** — a computed dashboard of what's due today, split into Business and Personal
- **Reminders** — five scheduled triggers per day (morning, 2 finance nudges, evening audit, night scorecard) delivered via email + Telegram
- **Exports** — CSV, JSON, or TXT for every domain, at any time
- **Auth** — single master password, session token in `localStorage`

---

## Quickstart

### 1. Start the Backend (Port `8020`)
```powershell
cd backend
.\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8020
```
API health check: `http://127.0.0.1:8020/api/health`

### 2. Start the Frontend (Port `5173`)
```powershell
cd frontend
npm install   # first time only
npm run dev
```
Open: `http://localhost:5173`

### 3. Log In
- Use the master password from `backend/.env` (`MASTER_PASSWORD`)
- Default fallback is `mister_log_master_pass` — **change this before deploying**

---

## Where to Start Editing

| If you want to change… | Go to… |
|---|---|
| API endpoints | `backend/api/routes/*.py` |
| DB schema | `backend/data/models.py` + migration in `backend/data/database.py` |
| Request/response shapes | `backend/data/schemas.py` |
| "Due today" logic | `backend/api/routes/activities.py:_is_due_today` |
| Reminder messages | `backend/services/reminder_messages.py` |
| Reminder HTML layout | `backend/services/email_templates.py` |
| Reminder schedule | `backend/services/reminder_scheduler.py:start_scheduler` |
| Reminder logic | `backend/services/reminder_scheduler.py:trigger_*` |
| A UI page | `frontend/src/pages/*/index.jsx` |
| An API call | `frontend/src/services/api.js` |
| Styling theme | Tailwind utility classes (zinc/emerald palette) |
| Dev proxy config | `frontend/vite.config.js` (proxies `/api` to `127.0.0.1:8020`) |
| Environment & ports | `backend/.env` |
| Production deploy | `deploy_scripts/` (see `deploy_scripts/README.md`) |

---

## Tech Stack

**Backend:**
- FastAPI + Uvicorn
- SQLAlchemy 2.x (sync) + SQLite
- Pydantic v2 (schemas)
- APScheduler (reminders)
- `httpx` (Telegram), `smtplib` (email)

**Frontend:**
- React 19 + Vite 6
- Tailwind CSS 3
- Axios (API client with auth interceptor)
- Lucide React (icons)

**Deployment:**
- Backend: VPS + systemd + nginx (`my-website.com`)
- Frontend: Vercel (`vercel --prod`)

---

## Configuration

Copy `.env.example` to `.env` in `backend/` and set:

| Variable | Required | Notes |
|---|---|---|
| `MASTER_PASSWORD` | ✅ | Your login password — **change from default** |
| `APP_URL` | ✅ (production) | Frontend URL used in reminder links |
| `SMTP_USER` + `SMTP_PASSWORD` | For email | Gmail address + [app password](https://support.google.com/accounts/answer/185833) |
| `REMINDER_TO_EMAIL` | For email | Where reminders go |
| `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` | For Telegram | From `@BotFather` + your chat ID |

Without SMTP/Telegram credentials, the app runs in **mock mode** — reminders print to console instead of sending. Everything else works.

---

## Reminder Schedule

All times are **Africa/Lagos (WAT, UTC+1)**:

| Time | What fires |
|---|---|
| 08:00 ± 10m | Morning brief (only if tasks are due) |
| 13:00 ± 15m | Finance nudge (only if no transactions today) |
| 20:30 ± 15m | Finance last call (only if still none) |
| 21:00 ± 10m | Evening audit (celebration if 100% done, scolding if >50% pending) |
| 22:00 ± 10m | Daily scorecard (always fires) |

Each reminder sends both email (HTML card) and Telegram (short message).

---

## Database

SQLite at `backend/mister_log.db`. **Never commit it.** It's in `.gitignore`.

**Backup daily:**
```bash
sqlite3 backend/mister_log.db ".backup /opt/backups/mister_log-$(date +\%Y\%m\%d).db"
```

---

## Known Limitations

- **Single operator** — one master password, no per-user isolation
- **No token expiry** — sessions live forever (see `TECHNICAL_REFERENCE.md` ISSUE-3)
- **No deep linking** — navigation is tab state, not URL routing (ISSUE-12)
- **No live sync** — pages refresh on mount/action, not on WebSocket (see Section 2.7)

For the full list of ~36 known issues, see `TECHNICAL_REFERENCE.md` Section 12.

---

## Documentation

| Document | Purpose |
|---|---|
| **`TECHNICAL_REFERENCE.md`** | Architecture, data model, API reference, known issues, deployment |
| **`USER_GUIDE.md`** | Daily usage, step-by-step tutorials, troubleshooting |

---

## Deployment

See `deploy_scripts/README.md` for the full guide. Short version:

**Backend** (on VPS):
```bash
bash deploy_scripts/deploy_backend.sh
```

**Frontend** (to Vercel):
```bash
bash deploy_scripts/deploy_frontend.sh
```

**Both:**
```bash
bash deploy_scripts/deploy_full.sh
```

**First-time VPS setup:**
```bash
bash deploy_scripts/first_time_setup.sh
```

Then enable HTTPS:
```bash
sudo certbot --nginx -d my-website.com
```

---

## License

Private — for personal use.