import json
import asyncio
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from langchain_core.messages import HumanMessage

from backend.schemas import ChatRequest
from backend.state import get_agent_app
from core.db import save_chat_message, update_session_name, load_chat_history

router = APIRouter()


async def _stream_response(agent_app, session_id: str, message: str):
    """Run the LangGraph agent and yield SSE events."""
    # Check if this is the first human message (for session naming)
    existing = load_chat_history(session_id)
    is_first_human = len(existing) == 0 or (
        len(existing) == 1 and existing[0].type == "ai"
    )

    session_name = None
    if is_first_human:
        session_name = message[:50] + "..." if len(message) > 50 else message

    # Save the human message
    save_chat_message(session_id, "human", message, session_name)

    # If first message, also update session name for any existing initial AI message
    if session_name:
        update_session_name(session_id, session_name)

    # Stream the agent response
    full_response = ""

    def _run_sync():
        """Run the synchronous LangGraph stream in a thread."""
        chunks = []
        response_stream = agent_app.stream(
            {"messages": [HumanMessage(content=message)]},
            config={"configurable": {"thread_id": session_id}},
        )
        for chunk in response_stream:
            # Chunks are keyed by node name (e.g. "agent", "tools")
            for node_name, node_output in chunk.items():
                if "messages" in node_output:
                    new_message = node_output["messages"][-1]
                    if new_message.type == "ai" and new_message.content:
                        chunks.append(new_message.content)
        return chunks

    try:
        chunks = await asyncio.to_thread(_run_sync)

        for text in chunks:
            full_response += text
            data = json.dumps({"type": "token", "content": text})
            yield f"data: {data}\n\n"

        # Save the AI response
        if full_response:
            save_chat_message(session_id, "ai", full_response, session_name)

        done = json.dumps({"type": "done", "content": full_response})
        yield f"data: {done}\n\n"

    except Exception as e:
        error = json.dumps({"type": "error", "content": str(e)})
        yield f"data: {error}\n\n"


@router.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    agent_app = get_agent_app()
    return StreamingResponse(
        _stream_response(agent_app, req.session_id, req.message),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
