from contextlib import asynccontextmanager
import os
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from data.database import init_db
from api.routes.activities import router as activities_router
from api.routes.auth import router as auth_router, verify_auth_token
from api.routes.finance import router as finance_router
from api.routes.notes import router as notes_router
from api.routes.telegram import router as telegram_router
from services.reminder_scheduler import TRIGGERS, shutdown_scheduler, start_scheduler

load_dotenv()

init_db()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    start_scheduler()
    yield
    shutdown_scheduler()


app = FastAPI(title=os.getenv("APP_NAME", "Mister Log"), lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Public Auth Router
app.include_router(auth_router)
app.include_router(telegram_router)

# Protected Routers
app.include_router(activities_router, dependencies=[Depends(verify_auth_token)])
app.include_router(finance_router, dependencies=[Depends(verify_auth_token)])
app.include_router(notes_router, dependencies=[Depends(verify_auth_token)])


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "app": os.getenv("APP_NAME", "Mister Log"),
        "message": "Mister, are you ready to code?",
    }


@app.post("/api/reminders/test/{trigger_name}")
def test_reminder(trigger_name: str):
    fn = TRIGGERS.get(trigger_name)
    if not fn:
        raise HTTPException(status_code=404, detail=f"Unknown trigger. Choose from: {list(TRIGGERS.keys())}")
    fn()
    return {"triggered": trigger_name}


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8020))
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
