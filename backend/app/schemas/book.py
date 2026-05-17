from pydantic import BaseModel
from typing import Optional, List
from datetime import date

class CategoryBase(BaseModel):
    name: str
    slug: str

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int

    class Config:
        from_attributes = True

class BookBase(BaseModel):
    title: str
    author: str
    description: Optional[str] = None
    price: float
    stock: int = 0
    cover_image: Optional[str] = None
    category_id: Optional[int] = None
    published_date: Optional[date] = None

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    cover_image: Optional[str] = None
    category_id: Optional[int] = None
    published_date: Optional[date] = None

class BookResponse(BookBase):
    id: int
    rating: float
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True

class PaginatedBooksResponse(BaseModel):
    items: List[BookResponse]
    total: int
    page: int
    size: int
