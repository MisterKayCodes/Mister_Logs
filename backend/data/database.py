import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./mister_log.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Yield a SQLAlchemy database session and close it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all database tables if they do not exist, and add any new columns."""
    from sqlalchemy import text
    from data import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        cols = {row[1] for row in conn.execute(text("PRAGMA table_info(activities)"))}
        if "schedule_days" not in cols:
            conn.execute(text("ALTER TABLE activities ADD COLUMN schedule_days VARCHAR(50)"))
        if "weekly_target" not in cols:
            conn.execute(text("ALTER TABLE activities ADD COLUMN weekly_target INTEGER"))
        note_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(notes)"))}
        if "folder" not in note_cols:
            conn.execute(text("ALTER TABLE notes ADD COLUMN folder VARCHAR(100) NOT NULL DEFAULT 'General'"))
        tx_cols = {row[1] for row in conn.execute(text("PRAGMA table_info(transactions)"))}
        if "tx_time" not in tx_cols:
            conn.execute(text("ALTER TABLE transactions ADD COLUMN tx_time VARCHAR(10)"))
        if "notes" not in tx_cols:
            conn.execute(text("ALTER TABLE transactions ADD COLUMN notes TEXT"))
        # purchase_items is created by create_all; no ALTER needed
        conn.commit()
    from data.models import NoteFolder
    db = SessionLocal()
    if db.query(NoteFolder).count() == 0:
        for name in ["General", "Business", "Ideas", "Engineering"]:
            db.add(NoteFolder(name=name))
        db.commit()
    db.close()
