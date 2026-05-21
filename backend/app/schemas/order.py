from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.schemas.book import BookResponse


# ── Cart Schemas ─────────────────────────────────────────────────

class CartItemAdd(BaseModel):
    book_id: int
    quantity: int = 1

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemResponse(BaseModel):
    id: int
    cart_id: int
    book_id: int
    quantity: int
    book: Optional[BookResponse] = None

    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    id: int
    user_id: int
    items: List[CartItemResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


# ── Order Schemas ────────────────────────────────────────────────

class OrderItemResponse(BaseModel):
    id: int
    order_id: int
    book_id: int
    quantity: int
    price: float
    book: Optional[BookResponse] = None

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    """Create order from cart. Server calculates total and validates stock."""
    coupon_code: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: str

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    payment_status: str
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True
