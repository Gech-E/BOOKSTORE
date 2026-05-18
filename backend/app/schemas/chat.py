from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ── Request Schemas ──────────────────────────────────────────────

class ChatMessageCreate(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="User message text")
    conversation_id: Optional[int] = Field(None, description="Existing conversation ID, or null to start a new one")


# ── Response Schemas ─────────────────────────────────────────────

class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class SuggestedBook(BaseModel):
    id: int
    title: str
    author: str
    price: float
    cover_image: Optional[str] = None


class ChatBotResponse(BaseModel):
    reply: str
    conversation_id: int
    suggested_books: List[SuggestedBook] = []


class ChatConversationSummary(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChatConversationDetail(BaseModel):
    id: int
    title: str
    messages: List[ChatMessageResponse]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
