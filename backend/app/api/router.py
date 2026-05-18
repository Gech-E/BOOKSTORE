from fastapi import APIRouter
from app.api.routes import auth, books, chat

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(books.router, prefix="/books", tags=["books"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
