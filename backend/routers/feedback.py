from fastapi import APIRouter
from backend.schemas import FeedbackRequest
from core.db import add_feedback

router = APIRouter()


@router.post("/feedback")
async def submit_feedback(req: FeedbackRequest):
    add_feedback(req.name, req.feedback_text, req.service_needed)
    return {"success": True}
