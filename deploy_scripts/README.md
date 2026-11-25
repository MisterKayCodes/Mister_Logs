# Deploy Scripts Guide (`Mister_Log`)

## 1. How to Edit These Templates for Any Project

### A. `nginx.conf.template`
- **`server_name`** (line 3): Replace `your-domain.com www.your-domain.com` with your actual domain (or VPS IP if testing without a domain).
- **`root`** (line 7): Replace `/path/to/Mister_Log/frontend/dist` with the actual absolute path on your VPS (e.g., `/root/Mister_Log/frontend/dist`).
- **`proxy_pass`** (lines 14 & 23): Must match your FastAPI backend port (`8020` for `Mister_Log`).
- **Why it's written this way:**
  - `try_files $uri $uri/ /index.html;` is required for React Router (SPA) — without it, refreshing `/finance` or `/activities` returns a 404 from Nginx.
  - `/api/` and `/uploads/` are proxied to `127.0.0.1:8020` with `X-Real-IP` and `X-Forwarded-Proto` headers so FastAPI knows the real client IP and HTTPS scheme.

### B. `mister_log_backend.service.template`
- **`WorkingDirectory`, `PATH`, `EnvironmentFile`, `ExecStart`**: Replace `/path/to/Mister_Log` with your actual VPS repo path (e.g., `/root/Mister_Log`).
- **`--port 8020`**: Must match `PORT` in `backend/.env` and `proxy_pass` in `nginx.conf.template`.
- **Why it's written this way:**
  - `--host 127.0.0.1` binds Uvicorn to localhost only, so external traffic must go through Nginx (security).
  - `Restart=always` + `RestartSec=3` ensures the backend auto-recovers within 3 seconds if it crashes or the VPS reboots.

### C. Shell Scripts (`*.sh`)
- **`first_time_setup.sh`**: Run once on a fresh VPS to install Python, Node, Nginx, and Certbot.
- **`deploy_full.sh`**: Pulls `origin/main`, installs Python/Node dependencies, builds `frontend/dist`, and restarts the backend service + Nginx.
- **`deploy_backend.sh`**: Fast reload when only `backend/` changed (skips `npm run build`).
- **`deploy_frontend.sh`**: Fast rebuild when only `frontend/` changed (skips restarting FastAPI).
