from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class CartItemBase(BaseModel):
    book_id: int
    quantity: int = 1

class CartItemCreate(CartItemBase):
    pass

class CartItemResponse(CartItemBase):
    id: int
    cart_id: int

    class Config:
        from_attributes = True

class OrderItemBase(BaseModel):
    book_id: int
    quantity: int
    price: float

class OrderItemResponse(OrderItemBase):
    id: int
    order_id: int

    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    total_amount: float
    status: str
    payment_status: str

class OrderCreate(BaseModel):
    coupon_code: Optional[str] = None

class OrderResponse(OrderBase):
    id: int
    user_id: int
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True
