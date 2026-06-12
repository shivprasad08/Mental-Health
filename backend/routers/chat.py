from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional, List
import uuid

from services.llm_service import LLMService, AIRequest
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class ChatMessageRequest(BaseModel):
    session_id: Optional[str] = None
    content: str
    language: str

class ChatMessageResponseData(BaseModel):
    session_id: str
    reply: str
    risk_flags: Optional[List[str]] = []

class ChatMessageResponse(BaseModel):
    success: bool
    data: ChatMessageResponseData
    message: str

llm_service = LLMService()

@router.post("/message", response_model=ChatMessageResponse)
async def send_message(request: ChatMessageRequest):
    session_id = request.session_id or str(uuid.uuid4())
    
    # We pass the language requirement into the memory context so the LLM knows
    memory_context = f"The user prefers to speak in: {request.language}."
    
    ai_request = AIRequest(
        user_message=request.content,
        emotion="neutral",  # Could be derived from sentiment analysis
        mood_score=50,      # Default middle score
        memory_context=memory_context
    )
    
    reply = llm_service.generate_response(ai_request)
    
    # A simple risk flag detection just for the frontend UI banner
    content_lower = request.content.lower()
    risk_words = ["suicide", "kill myself", "end my life", "want to die", "self-harm", "hurt myself", "marna chahta"]
    risk_flags = []
    if any(w in content_lower for w in risk_words):
        risk_flags.append("crisis")
        
    return ChatMessageResponse(
        success=True,
        data=ChatMessageResponseData(
            session_id=session_id,
            reply=reply,
            risk_flags=risk_flags
        ),
        message="Success"
    )
