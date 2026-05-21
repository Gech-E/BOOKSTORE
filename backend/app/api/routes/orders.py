from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user, get_current_admin_user
from app.models.order import Order, OrderItem
from app.schemas.order import OrderResponse, OrderCreate

router = APIRouter()

@router.get("/my", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
) -> Any:
    """Get current user's orders."""
    orders = db.query(Order).filter(Order.user_id == current_user.id).all()
    return orders

@router.get("/", response_model=List[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
) -> Any:
    """Get all orders (admin)."""
    orders = db.query(Order).all()
    return orders

@router.post("/", response_model=OrderResponse)
def create_order(
    *,
    db: Session = Depends(get_db),
    order_in: OrderCreate,
    current_user = Depends(get_current_user)
) -> Any:
    """Create a new order."""
    order = Order(
        user_id=current_user.id,
        total_amount=order_in.total_amount,
        status=order_in.status,
        payment_status=order_in.payment_status
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    
    for item_in in order_in.items:
        item = OrderItem(
            order_id=order.id,
            book_id=item_in.book_id,
            quantity=item_in.quantity,
            price=item_in.price
        )
        db.add(item)
    
    db.commit()
    db.refresh(order)
    return order
