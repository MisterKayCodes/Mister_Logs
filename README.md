# Mister Log

Minimal FastAPI + React (Vite + Tailwind CSS) starter.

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

---

## Where to Start Editing
- **Backend entry & routes:** `backend/main.py` (add routers under `backend/api/routes/`)
- **Frontend entry & UI:** `frontend/src/App.jsx`
- **Dev proxy config:** `frontend/vite.config.js` (proxies `/api` and `/uploads` to `127.0.0.1:8020`)
- **Environment & ports:** `backend/.env`
- **Production deploy:** `deploy_scripts/` (see `deploy_scripts/README.md`)
