from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.interactions import Wishlist
from app.models.book import Book
from app.schemas.wishlist import WishlistResponse

router = APIRouter()

@router.get("/", response_model=List[WishlistResponse])
def get_wishlist(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
) -> Any:
    """Get current user's wishlist."""
    items = db.query(Wishlist).filter(Wishlist.user_id == current_user.id).all()
    return items

@router.post("/{book_id}", response_model=WishlistResponse)
def add_to_wishlist(
    book_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
) -> Any:
    """Add a book to wishlist."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
        
    existing = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.book_id == book_id
    ).first()
    
    if existing:
        return existing
        
    wishlist_item = Wishlist(
        user_id=current_user.id,
        book_id=book_id
    )
    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)
    return wishlist_item

@router.delete("/{book_id}")
def remove_from_wishlist(
    book_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
) -> Any:
    """Remove a book from wishlist."""
    item = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.book_id == book_id
    ).first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in wishlist")
        
    db.delete(item)
    db.commit()
    return {"status": "ok"}
