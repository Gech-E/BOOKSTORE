from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.repositories.book import BookRepository
from app.schemas.book import BookCreate, BookUpdate
from app.models.book import Book

class BookService:
    def __init__(self, db: Session):
        self.repo = BookRepository(db)

    def get_book(self, book_id: int) -> Book:
        book = self.repo.get_by_id(book_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        return book

    def get_books(self, skip: int = 0, limit: int = 20, search: str = None, category_id: int = None):
        return self.repo.get_paginated(skip=skip, limit=limit, search=search, category_id=category_id)

    def create_book(self, book_in: BookCreate) -> Book:
        book = Book(
            title=book_in.title,
            author=book_in.author,
            description=book_in.description,
            price=book_in.price,
            stock=book_in.stock,
            cover_image=book_in.cover_image,
            category_id=book_in.category_id,
            published_date=book_in.published_date
        )
        return self.repo.create(book)
