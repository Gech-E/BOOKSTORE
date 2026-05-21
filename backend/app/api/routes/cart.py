from typing import Any, Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.api.deps import get_db, get_current_user
from app.models.order import Cart, CartItem
from app.models.book import Book
from app.models.user import User
from app.schemas.order import CartResponse, CartItemAdd, CartItemUpdate

router = APIRouter()


def _get_or_create_cart(db: Session, user_id: int) -> Cart:
    """Get the user's cart, creating one if it doesn't exist."""
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart


@router.get("/", response_model=CartResponse)
def get_cart(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Get current user's cart with all items and book details."""
    cart = _get_or_create_cart(db, current_user.id)
    # Eagerly load items and their books
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.book))
        .filter(Cart.id == cart.id)
        .first()
    )
    return cart


@router.post("/items", response_model=CartResponse)
def add_to_cart(
    item_in: CartItemAdd,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Add a book to the cart. If already in cart, increment quantity."""
    # Validate book exists and has stock
    book = db.query(Book).filter(Book.id == item_in.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.stock < item_in.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock available")

    cart = _get_or_create_cart(db, current_user.id)

    # Check if item already in cart
    existing = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.book_id == item_in.book_id,
    ).first()

    if existing:
        existing.quantity += item_in.quantity
        if existing.quantity > book.stock:
            raise HTTPException(status_code=400, detail="Not enough stock available")
    else:
        new_item = CartItem(
            cart_id=cart.id,
            book_id=item_in.book_id,
            quantity=item_in.quantity,
        )
        db.add(new_item)

    db.commit()

    # Return updated cart
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.book))
        .filter(Cart.id == cart.id)
        .first()
    )
    return cart


@router.put("/items/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    item_in: CartItemUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Update quantity of a cart item."""
    cart = _get_or_create_cart(db, current_user.id)

    item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    if item_in.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")

    book = db.query(Book).filter(Book.id == item.book_id).first()
    if book and item_in.quantity > book.stock:
        raise HTTPException(status_code=400, detail="Not enough stock available")

    item.quantity = item_in.quantity
    db.commit()

    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.book))
        .filter(Cart.id == cart.id)
        .first()
    )
    return cart


@router.delete("/items/{item_id}", response_model=CartResponse)
def remove_cart_item(
    item_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Remove an item from the cart."""
    cart = _get_or_create_cart(db, current_user.id)

    item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(item)
    db.commit()

    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.book))
        .filter(Cart.id == cart.id)
        .first()
    )
    return cart


@router.delete("/")
def clear_cart(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Remove all items from the cart."""
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if cart:
        db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
        db.commit()
    return {"status": "ok"}
