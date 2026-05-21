from typing import Any, Annotated
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.api.deps import get_db, get_current_user, get_current_admin_user
from app.models.user import User
from app.models.book import Book
from app.models.order import Order, OrderItem
from app.models.interactions import Wishlist

router = APIRouter()


@router.get("/user")
def get_user_stats(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Get dashboard stats for the current user."""
    order_count = db.query(func.count(Order.id)).filter(Order.user_id == current_user.id).scalar() or 0
    wishlist_count = db.query(func.count(Wishlist.id)).filter(Wishlist.user_id == current_user.id).scalar() or 0
    total_spent = db.query(func.sum(Order.total_amount)).filter(
        Order.user_id == current_user.id,
        Order.payment_status == "paid",
    ).scalar() or 0.0

    # Recent orders (last 5)
    recent_orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "order_count": order_count,
        "wishlist_count": wishlist_count,
        "total_spent": round(float(total_spent), 2),
        "recent_orders": [
            {
                "id": o.id,
                "total_amount": o.total_amount,
                "status": o.status.value if hasattr(o.status, 'value') else o.status,
                "created_at": o.created_at.isoformat() if o.created_at else None,
            }
            for o in recent_orders
        ],
    }


@router.get("/admin")
def get_admin_stats(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_admin_user)],
) -> Any:
    """Get admin dashboard analytics."""
    total_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.payment_status == "paid"
    ).scalar() or 0.0
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_books = db.query(func.count(Book.id)).scalar() or 0

    # Recent sales (last 10 orders)
    recent_sales = (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .limit(10)
        .all()
    )

    # Enrich with user info
    sales_data = []
    for order in recent_sales:
        user = db.query(User).filter(User.id == order.user_id).first()
        sales_data.append({
            "id": order.id,
            "user_name": user.name if user else "Unknown",
            "user_email": user.email if user else "",
            "total_amount": order.total_amount,
            "status": order.status.value if hasattr(order.status, 'value') else order.status,
            "created_at": order.created_at.isoformat() if order.created_at else None,
        })

    return {
        "total_revenue": round(float(total_revenue), 2),
        "total_orders": total_orders,
        "total_users": total_users,
        "total_books": total_books,
        "recent_sales": sales_data,
    }
