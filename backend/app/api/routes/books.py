from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_admin_user
from app.schemas.book import BookResponse, BookCreate, PaginatedBooksResponse
from app.services.book import BookService

router = APIRouter()

@router.get("/", response_model=PaginatedBooksResponse)
def read_books(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 20,
    search: str = None,
    category_id: int = None
) -> Any:
    """
    Retrieve books.
    """
    service = BookService(db)
    books, total = service.get_books(skip=skip, limit=limit, search=search, category_id=category_id)
    return {"items": books, "total": total, "page": skip // limit + 1 if limit > 0 else 1, "size": limit}

@router.post("/", response_model=BookResponse)
def create_book(
    *,
    db: Session = Depends(get_db),
    book_in: BookCreate,
    current_user = Depends(get_current_admin_user)
) -> Any:
    """
    Create new book. (Admin only)
    """
    service = BookService(db)
    return service.create_book(book_in)

@router.get("/{book_id}", response_model=BookResponse)
def read_book(
    book_id: int,
    db: Session = Depends(get_db),
) -> Any:
    """
    Get book by ID.
    """
    service = BookService(db)
    return service.get_book(book_id)
