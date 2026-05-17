import asyncio
import os
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.core.security import get_password_hash
from app.models.user import User, RoleEnum
from app.models.book import Category, Book
from app.core.database import Base
import app.models # ensure all models loaded

def seed_db():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if admin exists
        admin = db.query(User).filter(User.email == "admin@bookstore.com").first()
        if not admin:
            admin = User(
                name="Admin User",
                email="admin@bookstore.com",
                password_hash=get_password_hash("admin123"),
                role=RoleEnum.admin
            )
            db.add(admin)
            
        # Check if user exists
        user = db.query(User).filter(User.email == "user@bookstore.com").first()
        if not user:
            user = User(
                name="Test User",
                email="user@bookstore.com",
                password_hash=get_password_hash("user123"),
                role=RoleEnum.user
            )
            db.add(user)
            
        # Add categories
        cat1 = db.query(Category).filter(Category.slug == "fiction").first()
        if not cat1:
            cat1 = Category(name="Fiction", slug="fiction")
            db.add(cat1)
            
        cat2 = db.query(Category).filter(Category.slug == "science").first()
        if not cat2:
            cat2 = Category(name="Science", slug="science")
            db.add(cat2)
            
        db.commit()
        
        # Add books
        if db.query(Book).count() == 0:
            book1 = Book(
                title="The Great Gatsby",
                author="F. Scott Fitzgerald",
                description="A story of the wealthy Jay Gatsby...",
                price=10.99,
                stock=50,
                category_id=cat1.id
            )
            book2 = Book(
                title="A Brief History of Time",
                author="Stephen Hawking",
                description="Cosmology for the masses.",
                price=15.99,
                stock=20,
                category_id=cat2.id
            )
            db.add(book1)
            db.add(book2)
            db.commit()
            
        print("Database seeded successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
