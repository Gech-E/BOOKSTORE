from typing import Any, Annotated, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_db, get_current_user, get_current_admin_user
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus, Cart, CartItem, Coupon
from app.models.book import Book
from app.models.user import User
from app.schemas.order import OrderResponse, OrderCreate, OrderStatusUpdate

router = APIRouter()


@router.get("/my", response_model=List[OrderResponse])
def get_my_orders(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Get current user's orders."""
    orders = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.book))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return orders


@router.get("/", response_model=List[OrderResponse])
def get_all_orders(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_admin_user)],
    status: str = None,
) -> Any:
    """Get all orders (admin). Optionally filter by status."""
    query = db.query(Order).options(joinedload(Order.items).joinedload(OrderItem.book))
    if status:
        query = query.filter(Order.status == status)
    orders = query.order_by(Order.created_at.desc()).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Get a specific order by ID (must be your own, or admin)."""
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.book))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return order


@router.post("/", response_model=OrderResponse)
def create_order(
    order_in: OrderCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """
    Create a new order from the user's cart.
    - Validates all items are in stock
    - Calculates total from book prices
    - Applies coupon discount if provided
    - Deducts stock
    - Clears the cart
    """
    # 1. Get user's cart with items
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    cart_items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Your cart is empty")

    # 2. Validate stock and calculate total
    total_amount = 0.0
    order_items_data = []

    for cart_item in cart_items:
        book = db.query(Book).filter(Book.id == cart_item.book_id).first()
        if not book:
            raise HTTPException(status_code=400, detail=f"Book ID {cart_item.book_id} not found")
        if book.stock < cart_item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for '{book.title}' (requested: {cart_item.quantity}, available: {book.stock})"
            )

        item_total = book.price * cart_item.quantity
        total_amount += item_total
        order_items_data.append({
            "book_id": book.id,
            "quantity": cart_item.quantity,
            "price": book.price,
            "book": book,
        })

    # 3. Apply coupon if provided
    discount_percent = 0.0
    if order_in.coupon_code:
        coupon = db.query(Coupon).filter(
            Coupon.code == order_in.coupon_code,
            Coupon.is_active == 1,
        ).first()
        if not coupon:
            raise HTTPException(status_code=400, detail="Invalid or expired coupon code")
        discount_percent = coupon.discount_percent

    if discount_percent > 0:
        total_amount = total_amount * (1 - discount_percent / 100)

    # 4. Create order
    order = Order(
        user_id=current_user.id,
        total_amount=round(total_amount, 2),
        status=OrderStatus.pending,
        payment_status=PaymentStatus.paid,  # Simulating payment success
    )
    db.add(order)
    db.flush()

    # 5. Create order items and deduct stock
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=order.id,
            book_id=item_data["book_id"],
            quantity=item_data["quantity"],
            price=item_data["price"],
        )
        db.add(order_item)

        # Deduct stock
        item_data["book"].stock -= item_data["quantity"]

    # 6. Clear the cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()

    db.commit()
    db.refresh(order)

    # Return with items loaded
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.book))
        .filter(Order.id == order.id)
        .first()
    )
    return order


@router.put("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_admin_user)],
) -> Any:
    """Update order status (admin only)."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    try:
        order.status = OrderStatus(status_in.status)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid status: {status_in.status}")

    db.commit()
    db.refresh(order)

    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.book))
        .filter(Order.id == order.id)
        .first()
    )
    return order
