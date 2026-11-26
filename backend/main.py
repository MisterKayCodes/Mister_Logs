import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from data.database import init_db
from api.routes.activities import router as activities_router
from api.routes.finance import router as finance_router
from api.routes.notes import router as notes_router

load_dotenv()

init_db()

app = FastAPI(title=os.getenv("APP_NAME", "Mister Log"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(activities_router)
app.include_router(finance_router)
app.include_router(notes_router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "app": os.getenv("APP_NAME", "Mister Log"),
        "message": "Mister, are you ready to code?",
    }


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8020))
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
