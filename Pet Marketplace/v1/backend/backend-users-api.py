from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.breeder import User, Pet
from app.schemas.breeder import UserResponse, UserUpdate
from app.utils.s3 import upload_file_to_s3

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """Get current user information"""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user information"""
    update_data = user_update.dict(exclude_unset=True)
    
    # Update user fields
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload user avatar"""
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(allowed_types)}"
        )
    
    # TODO: Implement S3 upload
    # For now, just return a dummy URL
    avatar_url = f"https://s3.amazonaws.com/petpals/avatars/{current_user.id}-{file.filename}"
    
    # Update user avatar
    current_user.avatar = avatar_url
    db.commit()
    
    return {"avatar_url": avatar_url}


@router.get("/wishlist")
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's wishlist"""
    # In a real app, this would be a separate table
    # For now, return empty list
    return {"wishlist": []}


@router.post("/wishlist/{pet_id}")
async def add_to_wishlist(
    pet_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add pet to wishlist"""
    # Check if pet exists
    pet = db.query(Pet).filter(Pet.id == pet_id).first()
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # TODO: Implement wishlist table and logic
    
    return {"message": "Pet added to wishlist"}


@router.delete("/wishlist/{pet_id}")
async def remove_from_wishlist(
    pet_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove pet from wishlist"""
    # TODO: Implement wishlist removal logic
    
    return {"message": "Pet removed from wishlist"}


@router.get("/notifications")
async def get_notifications(
    unread_only: bool = False,
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user notifications"""
    # TODO: Implement notifications table and logic
    
    return {
        "notifications": [],
        "unread_count": 0
    }


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark notification as read"""
    # TODO: Implement notification update logic
    
    return {"message": "Notification marked as read"}


@router.post("/notifications/mark-all-read")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all notifications as read"""
    # TODO: Implement bulk notification update logic
    
    return {"message": "All notifications marked as read"}


@router.get("/preferences")
async def get_user_preferences(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user preferences"""
    # TODO: Implement preferences table
    
    return {
        "email_notifications": True,
        "sms_notifications": True,
        "push_notifications": True,
        "newsletter": True,
        "preferred_breeds": [],
        "preferred_locations": []
    }


@router.put("/preferences")
async def update_user_preferences(
    preferences: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user preferences"""
    # TODO: Implement preferences update logic
    
    return {"message": "Preferences updated successfully"}