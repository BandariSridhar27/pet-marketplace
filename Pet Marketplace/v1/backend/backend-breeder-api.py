from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.core.database import get_db
from app.api.deps import get_current_user, get_current_breeder
from app.models.breeder import Breeder, Pet, Order, Review, PetStatus
from app.schemas.breeder import (
    BreederDashboard,
    BreederProfile,
    BreederUpdate,
    PetCreate,
    PetUpdate,
    PetResponse,
    OrderResponse,
    AnalyticsResponse
)

router = APIRouter()


@router.get("/dashboard", response_model=BreederDashboard)
async def get_breeder_dashboard(
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Get breeder dashboard overview"""
    # Calculate stats
    total_pets = db.query(Pet).filter(Pet.breeder_id == current_breeder.id).count()
    sold_pets = db.query(Pet).filter(
        Pet.breeder_id == current_breeder.id,
        Pet.status == PetStatus.SOLD
    ).count()
    available_pets = db.query(Pet).filter(
        Pet.breeder_id == current_breeder.id,
        Pet.status == PetStatus.AVAILABLE
    ).count()
    
    # Recent sales (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    recent_sales = db.query(Order).filter(
        Order.breeder_id == current_breeder.id,
        Order.created_at >= thirty_days_ago,
        Order.payment_status == "completed"
    ).all()
    
    # Monthly revenue
    monthly_revenue = sum(order.amount for order in recent_sales)
    
    # Recent orders
    recent_orders = db.query(Order).filter(
        Order.breeder_id == current_breeder.id
    ).order_by(Order.created_at.desc()).limit(5).all()
    
    return BreederDashboard(
        total_listings=total_pets,
        sold_pets=sold_pets,
        available_pets=available_pets,
        total_earnings=current_breeder.total_earnings,
        monthly_earnings=monthly_revenue,
        rating=current_breeder.rating,
        total_reviews=current_breeder.total_reviews,
        recent_orders=recent_orders,
        license_status=current_breeder.license_status
    )


@router.get("/profile", response_model=BreederProfile)
async def get_breeder_profile(
    current_breeder: Breeder = Depends(get_current_breeder)
):
    """Get breeder profile details"""
    return current_breeder


@router.put("/profile", response_model=BreederProfile)
async def update_breeder_profile(
    profile_update: BreederUpdate,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Update breeder profile"""
    update_data = profile_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_breeder, field, value)
    
    db.commit()
    db.refresh(current_breeder)
    return current_breeder


@router.get("/pets", response_model=List[PetResponse])
async def get_breeder_pets(
    status: Optional[PetStatus] = None,
    skip: int = 0,
    limit: int = 20,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Get all pets listed by the breeder"""
    query = db.query(Pet).filter(Pet.breeder_id == current_breeder.id)
    
    if status:
        query = query.filter(Pet.status == status)
    
    pets = query.offset(skip).limit(limit).all()
    return pets


@router.post("/pets", response_model=PetResponse)
async def create_pet_listing(
    pet_data: PetCreate,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Create a new pet listing"""
    # Verify breeder is verified
    if current_breeder.license_status != "verified":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only verified breeders can create listings"
        )
    
    pet = Pet(
        breeder_id=current_breeder.id,
        **pet_data.dict()
    )
    db.add(pet)
    db.commit()
    db.refresh(pet)
    return pet


@router.put("/pets/{pet_id}", response_model=PetResponse)
async def update_pet_listing(
    pet_id: int,
    pet_update: PetUpdate,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Update a pet listing"""
    pet = db.query(Pet).filter(
        Pet.id == pet_id,
        Pet.breeder_id == current_breeder.id
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    update_data = pet_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(pet, field, value)
    
    pet.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(pet)
    return pet


@router.delete("/pets/{pet_id}")
async def delete_pet_listing(
    pet_id: int,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Delete a pet listing (soft delete - set as inactive)"""
    pet = db.query(Pet).filter(
        Pet.id == pet_id,
        Pet.breeder_id == current_breeder.id
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    pet.status = PetStatus.INACTIVE
    db.commit()
    return {"message": "Pet listing deactivated"}


@router.post("/pets/{pet_id}/images")
async def upload_pet_images(
    pet_id: int,
    files: List[UploadFile] = File(...),
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Upload images for a pet listing"""
    pet = db.query(Pet).filter(
        Pet.id == pet_id,
        Pet.breeder_id == current_breeder.id
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # TODO: Implement S3 upload
    # For now, just return success
    uploaded_urls = []
    for file in files:
        # Validate file type
        if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type: {file.content_type}"
            )
        # TODO: Upload to S3 and get URL
        uploaded_urls.append(f"https://s3.amazonaws.com/petpals/{file.filename}")
    
    pet.images.extend(uploaded_urls)
    db.commit()
    
    return {"uploaded": len(uploaded_urls), "urls": uploaded_urls}


@router.get("/orders", response_model=List[OrderResponse])
async def get_breeder_orders(
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Get all orders for the breeder"""
    query = db.query(Order).filter(Order.breeder_id == current_breeder.id)
    
    if status:
        query = query.filter(Order.payment_status == status)
    
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders


@router.get("/analytics", response_model=AnalyticsResponse)
async def get_breeder_analytics(
    period: str = "30days",  # 7days, 30days, 90days, 1year
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Get detailed analytics for the breeder"""
    # Calculate date range
    end_date = datetime.utcnow()
    if period == "7days":
        start_date = end_date - timedelta(days=7)
    elif period == "30days":
        start_date = end_date - timedelta(days=30)
    elif period == "90days":
        start_date = end_date - timedelta(days=90)
    else:  # 1year
        start_date = end_date - timedelta(days=365)
    
    # Sales data
    sales_query = db.query(
        func.date(Order.created_at).label("date"),
        func.count(Order.id).label("count"),
        func.sum(Order.amount).label("revenue")
    ).filter(
        Order.breeder_id == current_breeder.id,
        Order.created_at >= start_date,
        Order.payment_status == "completed"
    ).group_by(func.date(Order.created_at)).all()
    
    # Views data
    total_views = db.query(func.sum(Pet.views)).filter(
        Pet.breeder_id == current_breeder.id
    ).scalar() or 0
    
    # Popular breeds
    popular_breeds = db.query(
        Pet.breed,
        func.count(Pet.id).label("count")
    ).filter(
        Pet.breeder_id == current_breeder.id,
        Pet.status == PetStatus.SOLD
    ).group_by(Pet.breed).order_by(func.count(Pet.id).desc()).limit(5).all()
    
    # Customer satisfaction
    avg_rating = db.query(func.avg(Review.rating)).filter(
        Review.breeder_id == current_breeder.id
    ).scalar() or 0
    
    return AnalyticsResponse(
        period=period,
        total_sales=len(sales_query),
        total_revenue=sum(s.revenue for s in sales_query),
        total_views=total_views,
        average_rating=round(avg_rating, 2),
        sales_data=[{"date": s.date, "count": s.count, "revenue": s.revenue} for s in sales_query],
        popular_breeds=[{"breed": b.breed, "count": b.count} for b in popular_breeds]
    )


@router.post("/license/upload")
async def upload_license(
    file: UploadFile = File(...),
    current_breeder: Breeder = Depends(get_current_breeder),
    db: Session = Depends(get_db)
):
    """Upload breeder license for verification"""
    # Validate file type
    if file.content_type not in ["application/pdf", "image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF, JPEG, and PNG are allowed."
        )
    
    # TODO: Upload to S3
    license_url = f"https://s3.amazonaws.com/petpals/licenses/{file.filename}"
    
    current_breeder.license_url = license_url
    current_breeder.license_status = "pending"
    db.commit()
    
    return {
        "message": "License uploaded successfully. Verification pending.",
        "license_url": license_url
    }