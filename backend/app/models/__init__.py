from typing import Any
from app.core.database import Base

# This file imports all models so Alembic can find them
from app.models.user import User
from app.models.book import Book, Category
from app.models.order import Order, Cart, CartItem, Coupon, OrderItem
from app.models.interactions import Review, Wishlist
from app.models.chat import ChatConversation, ChatMessage
