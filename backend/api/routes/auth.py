import os
import uuid
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from data.database import get_db
from data.models import AuthSession

router = APIRouter(prefix="/api/auth", tags=["Auth"])


class LoginRequest(BaseModel):
    password: str
    device_name: str = "Unknown Device"


class LoginResponse(BaseModel):
    token: str


def get_master_password() -> str:
    # Use API_KEY or MASTER_PASSWORD from env
    return os.getenv("MASTER_PASSWORD") or os.getenv("API_KEY", "mister_log_master_pass")


def verify_auth_token(
    authorization: str = Header(None),
    db: Session = Depends(get_db),
):
    """Enforces valid session token on protected endpoints."""
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing Authorization Header")

    parts = authorization.split(" ")
    token = parts[1] if len(parts) == 2 and parts[0].lower() == "bearer" else parts[0]

    session = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not session:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return session


@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    expected = get_master_password()
    if req.password != expected:
        raise HTTPException(status_code=403, detail="Invalid Master Password")

    session_token = f"ml_sess_{uuid.uuid4().hex}"
    session = AuthSession(token=session_token, device_name=req.device_name)
    db.add(session)
    db.commit()
    return {"token": session_token}


@router.get("/verify")
def verify(_session: AuthSession = Depends(verify_auth_token)):
    return {"status": "authenticated"}
