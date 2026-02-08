from fastapi import APIRouter
from backend.schemas import SessionInfo, SessionRename, ChatMessage
from core.db import (
    get_all_chat_sessions,
    load_chat_history,
    delete_chat_session,
    update_session_name,
)

router = APIRouter()


@router.get("/sessions", response_model=list[SessionInfo])
async def list_sessions():
    rows = get_all_chat_sessions()
    return [SessionInfo(session_id=r["session_id"], name=r["name"]) for r in rows]


@router.get("/sessions/{session_id}/messages", response_model=list[ChatMessage])
async def get_messages(session_id: str):
    msgs = load_chat_history(session_id)
    return [ChatMessage(role=m.type, content=m.content) for m in msgs]


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    delete_chat_session(session_id)
    return {"success": True}


@router.patch("/sessions/{session_id}")
async def rename_session(session_id: str, body: SessionRename):
    update_session_name(session_id, body.name)
    return {"success": True}
