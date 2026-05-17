from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Tuple, Optional
from app.models.book import Book

class BookRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, book_id: int) -> Optional[Book]:
        return self.db.query(Book).filter(Book.id == book_id).first()

    def get_paginated(
        self, 
        skip: int = 0, 
        limit: int = 20, 
        search: Optional[str] = None,
        category_id: Optional[int] = None
    ) -> Tuple[List[Book], int]:
        query = self.db.query(Book)
        
        if search:
            query = query.filter(
                or_(
                    Book.title.ilike(f"%{search}%"),
                    Book.author.ilike(f"%{search}%")
                )
            )
        
        if category_id:
            query = query.filter(Book.category_id == category_id)
            
        total = query.count()
        books = query.offset(skip).limit(limit).all()
        return books, total

    def create(self, book: Book) -> Book:
        self.db.add(book)
        self.db.commit()
        self.db.refresh(book)
        return book

    def update(self, book: Book) -> Book:
        self.db.commit()
        self.db.refresh(book)
        return book
