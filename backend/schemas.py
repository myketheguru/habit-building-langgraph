from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatMessage(BaseModel):
    role: str
    content: str


class SessionInfo(BaseModel):
    session_id: str
    name: str


class SessionRename(BaseModel):
    name: str


class FeedbackRequest(BaseModel):
    name: str
    feedback_text: str
    service_needed: str
