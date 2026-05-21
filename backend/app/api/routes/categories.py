from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_admin_user
from app.models.book import Category
from app.schemas.category import CategoryResponse, CategoryCreate, CategoryUpdate

router = APIRouter()

@router.get("/", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)) -> Any:
    """Get all categories."""
    categories = db.query(Category).all()
    return categories

@router.post("/", response_model=CategoryResponse)
def create_category(
    *,
    db: Session = Depends(get_db),
    category_in: CategoryCreate,
    current_user = Depends(get_current_admin_user)
) -> Any:
    """Create a new category."""
    category = db.query(Category).filter(Category.slug == category_in.slug).first()
    if category:
        raise HTTPException(status_code=400, detail="Category already exists")
    
    new_category = Category(
        name=category_in.name,
        slug=category_in.slug
    )
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    *,
    category_id: int,
    db: Session = Depends(get_db),
    category_in: CategoryUpdate,
    current_user = Depends(get_current_admin_user)
) -> Any:
    """Update a category."""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    if category_in.name:
        category.name = category_in.name
    if category_in.slug:
        # Check slug conflict
        existing = db.query(Category).filter(Category.slug == category_in.slug, Category.id != category_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Slug already taken")
        category.slug = category_in.slug
        
    db.add(category)
    db.commit()
    db.refresh(category)
    return category

@router.delete("/{category_id}")
def delete_category(
    *,
    category_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
) -> Any:
    """Delete a category."""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db.delete(category)
    db.commit()
    return {"status": "ok"}
