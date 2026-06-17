import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.database import get_database
from app.models.schemas import (
    ChatRequest,
    ChatResponse,
    ChatMessageResponse,
    ConversationSummary,
)
from app.services.ai_service import generate_chat_response

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """Send a message and get an AI response with RAG."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")

    convo_id = request.conversation_id or str(uuid.uuid4())[:12]

    # Find conversation in MongoDB
    convo = await db["conversations"].find_one({"id": convo_id})
    if not convo:
        convo = {
            "id": convo_id,
            "title": request.message[:50],
            "messages": [],
            "created_at": datetime.now().isoformat(),
        }
        await db["conversations"].insert_one(convo)

    # Add user message
    user_msg = {
        "role": "user",
        "content": request.message,
        "timestamp": datetime.now().strftime("%I:%M %p"),
    }
    await db["conversations"].update_one(
        {"id": convo_id},
        {"$push": {"messages": user_msg}}
    )

    # Re-fetch conversation messages for context
    updated_convo = await db["conversations"].find_one({"id": convo_id})
    history = [{"role": m["role"], "content": m["content"]} for m in updated_convo["messages"]]

    # Generate AI response
    response_text, sources = await generate_chat_response(
        request.message, history, request.subject
    )

    # Add AI message
    ai_msg = {
        "role": "assistant",
        "content": response_text,
        "sources": sources,
        "timestamp": datetime.now().strftime("%I:%M %p"),
    }
    await db["conversations"].update_one(
        {"id": convo_id},
        {
            "$push": {"messages": ai_msg},
            "$set": {
                "title": request.message[:50],
                "last_message": response_text[:80],
                "timestamp": datetime.now().isoformat(),
            }
        }
    )

    return ChatResponse(
        conversation_id=convo_id,
        message=ChatMessageResponse(
            id=str(uuid.uuid4())[:8],
            role="assistant",
            content=response_text,
            sources=sources,
            timestamp=ai_msg["timestamp"],
        ),
    )


@router.get("/conversations", response_model=list[ConversationSummary])
async def list_conversations():
    """List all conversations from MongoDB."""
    db = get_database()
    if db is None:
        return []
        
    cursor = db["conversations"].find({}).sort("timestamp", -1)
    summaries = []
    async for convo in cursor:
        messages = convo.get("messages", [])
        last_msg = messages[-1]["content"][:80] if messages else ""
        summaries.append(
            ConversationSummary(
                id=convo["id"],
                title=convo["title"],
                last_message=last_msg,
                timestamp=convo.get("timestamp") or convo.get("created_at") or "",
                message_count=len(messages),
            )
        )
    return summaries


@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str):
    """Get a specific conversation with all messages from MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")
        
    convo = await db["conversations"].find_one({"id": conversation_id})
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    convo["_id"] = str(convo["_id"])
    return convo


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation from MongoDB."""
    db = get_database()
    if db is None:
        raise HTTPException(status_code=500, detail="Database not available")
        
    result = await db["conversations"].delete_one({"id": conversation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    return {"message": "Conversation deleted"}
