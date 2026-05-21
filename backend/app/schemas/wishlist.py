from pydantic import BaseModel
from datetime import datetime
from app.schemas.book import BookResponse

class WishlistBase(BaseModel):
    book_id: int

class WishlistCreate(WishlistBase):
    pass

class WishlistResponse(WishlistBase):
    id: int
    user_id: int
    created_at: datetime
    book: BookResponse

    class Config:
        from_attributes = True
