from typing import Any, Annotated, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.api.deps import get_db, get_current_user
from app.models.interactions import Review
from app.models.book import Book
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewResponse

router = APIRouter()


@router.get("/{book_id}/reviews", response_model=List[ReviewResponse])
def get_book_reviews(
    book_id: int,
    db: Annotated[Session, Depends(get_db)],
) -> Any:
    """Get all reviews for a book (public)."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    reviews = db.query(Review).filter(Review.book_id == book_id).order_by(Review.created_at.desc()).all()

    # Enrich with user names
    result = []
    for review in reviews:
        user = db.query(User).filter(User.id == review.user_id).first()
        result.append(ReviewResponse(
            id=review.id,
            user_id=review.user_id,
            book_id=review.book_id,
            rating=review.rating,
            comment=review.comment,
            created_at=review.created_at,
            user_name=user.name if user else "Anonymous",
        ))
    return result


@router.post("/{book_id}/reviews", response_model=ReviewResponse)
def create_review(
    book_id: int,
    review_in: ReviewCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Create a review for a book (authenticated). One review per user per book."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    # Check if user already reviewed this book
    existing = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.book_id == book_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this book")

    review = Review(
        user_id=current_user.id,
        book_id=book_id,
        rating=review_in.rating,
        comment=review_in.comment,
    )
    db.add(review)
    db.commit()
    db.refresh(review)

    # Update book average rating
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.book_id == book_id).scalar()
    book.rating = round(float(avg_rating or 0), 1)
    db.commit()

    return ReviewResponse(
        id=review.id,
        user_id=review.user_id,
        book_id=review.book_id,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        user_name=current_user.name,
    )


@router.delete("/{book_id}/reviews/{review_id}")
def delete_review(
    book_id: int,
    review_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> Any:
    """Delete your own review."""
    review = db.query(Review).filter(
        Review.id == review_id,
        Review.book_id == book_id,
        Review.user_id == current_user.id,
    ).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    db.delete(review)
    db.commit()

    # Update book average rating
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.book_id == book_id).scalar()
    book = db.query(Book).filter(Book.id == book_id).first()
    if book:
        book.rating = round(float(avg_rating or 0), 1)
        db.commit()

    return {"status": "ok"}
