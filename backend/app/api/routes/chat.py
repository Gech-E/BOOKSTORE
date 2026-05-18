from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.chat import (
    ChatMessageCreate,
    ChatBotResponse,
    ChatConversationSummary,
    ChatConversationDetail,
)
from app.services.chat import ChatService
from app.core.database import get_db

router = APIRouter()


@router.post("", response_model=ChatBotResponse)
def send_chat_message(
    payload: ChatMessageCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Send a message to the NexusBooks AI assistant."""
    service = ChatService(db)
    return service.send_message(
        user_id=current_user.id,
        message=payload.message,
        conversation_id=payload.conversation_id,
    )


@router.get("/conversations", response_model=list[ChatConversationSummary])
def list_conversations(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """List all chat conversations for the current user."""
    service = ChatService(db)
    return service.get_conversations(current_user.id)


@router.get("/conversations/{conversation_id}", response_model=ChatConversationDetail)
def get_conversation(
    conversation_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Get a specific conversation with all messages."""
    service = ChatService(db)
    conv = service.get_conversation(current_user.id, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    """Delete a conversation and all its messages."""
    service = ChatService(db)
    deleted = service.delete_conversation(current_user.id, conversation_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return None
