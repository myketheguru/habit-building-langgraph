import sys
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure the project root is on sys.path so core/ and agents/ are importable
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.db import init_db
from core.agent_manager import get_agent

from backend.state import set_agent_app
from backend.routers import chat, sessions, feedback


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    set_agent_app(get_agent())
    yield


app = FastAPI(title="Habit Building Startup API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
app.include_router(feedback.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
