# backend/app/api/v1/breeders.py
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
import json
from datetime import datetime, timezone

from app.api import deps
from app.models.breeder import Breeder, Pet, PetImage, HealthRecord, PetStatus
from app.models.order import Order, OrderStatus
from app.schemas.breeder import (
    BreederCreate, BreederUpdate, BreederResponse,
    PetCreate, PetUpdate, PetResponse, PetListResponse,
    HealthRecordCreate, HealthRecordResponse,
    BreederDashboard, BreederAnalytics
)
from app.services.s3 import S3Service
from app.core.config import settings

router = APIRouter()
s3_service = S3Service()


@router.post("/register", response_model=BreederResponse)
async def register_breeder(
    *,
    db: Session = Depends(deps.get_db),
    breeder_in: BreederCreate,
    current_user = Depends(deps.get_current_verified_user)
) -> Any:
    """Register as a breeder"""
    # Check if already registered
    existing = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already registered as breeder"
        )
    
    # Create breeder profile
    breeder = Breeder(
        user_id=current_user.id,
        business_name=breeder_in.business_name,
        description=breeder_in.description,
        established_year=breeder_in.established_year,
        license_number=breeder_in.license_number,
        license_type=breeder_in.license_type,
        license_issuing_authority=breeder_in.license_issuing_authority,
        license_issue_date=breeder_in.license_issue_date,
        license_expiry_date=breeder_in.license_expiry_date
    )
    
    db.add(breeder)
    db.commit()
    db.refresh(breeder)
    
    return breeder


@router.get("/dashboard", response_model=BreederDashboard)
async def get_breeder_dashboard(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_breeder)
) -> Any:
    """Get breeder dashboard data"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    if not breeder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Breeder profile not found"
        )
    
    # Get stats
    total_pets = db.query(Pet).filter(Pet.breeder_id == breeder.id).count()
    available_pets = db.query(Pet).filter(
        and_(Pet.breeder_id == breeder.id, Pet.status == PetStatus.AVAILABLE)
    ).count()
    sold_pets = db.query(Pet).filter(
        and_(Pet.breeder_id == breeder.id, Pet.status == PetStatus.SOLD)
    ).count()
    
    # Get recent orders
    recent_orders = db.query(Order).filter(
        Order.breeder_id == breeder.id
    ).order_by(Order.created_at.desc()).limit(5).all()
    
    # Get recent pets
    recent_pets = db.query(Pet).filter(
        Pet.breeder_id == breeder.id
    ).order_by(Pet.created_at.desc()).limit(5).all()
    
    # Calculate revenue (this month)
    from datetime import datetime, timedelta
    start_of_month = datetime.now().replace(day=1, hour=0, minute=0, second=0)
    monthly_revenue = db.query(func.sum(Order.amount)).filter(
        and_(
            Order.breeder_id == breeder.id,
            Order.status == OrderStatus.COMPLETED,
            Order.created_at >= start_of_month
        )
    ).scalar() or 0
    
    return {
        "breeder": breeder,
        "stats": {
            "total_pets": total_pets,
            "available_pets": available_pets,
            "sold_pets": sold_pets,
            "total_revenue": breeder.total_revenue,
            "monthly_revenue": monthly_revenue,
            "rating": breeder.rating,
            "total_reviews": breeder.total_reviews
        },
        "recent_orders": recent_orders,
        "recent_pets": recent_pets,
        "license_status": breeder.license_status
    }


@router.get("/analytics", response_model=BreederAnalytics)
async def get_breeder_analytics(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_breeder),
    period: str = "month"  # week, month, quarter, year
) -> Any:
    """Get detailed analytics for breeder"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    # Calculate date range
    from datetime import datetime, timedelta
    end_date = datetime.now(timezone.utc)
    if period == "week":
        start_date = end_date - timedelta(days=7)
    elif period == "month":
        start_date = end_date - timedelta(days=30)
    elif period == "quarter":
        start_date = end_date - timedelta(days=90)
    else:  # year
        start_date = end_date - timedelta(days=365)
    
    # Get sales data
    sales_data = db.query(
        func.date(Order.created_at).label('date'),
        func.count(Order.id).label('count'),
        func.sum(Order.amount).label('revenue')
    ).filter(
        and_(
            Order.breeder_id == breeder.id,
            Order.status == OrderStatus.COMPLETED,
            Order.created_at >= start_date
        )
    ).group_by(func.date(Order.created_at)).all()
    
    # Get popular breeds
    popular_breeds = db.query(
        Pet.breed,
        func.count(Order.id).label('sales')
    ).join(Order).filter(
        and_(
            Pet.breeder_id == breeder.id,
            Order.status == OrderStatus.COMPLETED
        )
    ).group_by(Pet.breed).order_by(func.count(Order.id).desc()).limit(5).all()
    
    # Get pet views
    total_views = db.query(func.sum(Pet.views)).filter(
        Pet.breeder_id == breeder.id
    ).scalar() or 0
    
    # Get conversion rate
    total_inquiries = db.query(func.sum(Pet.inquiries)).filter(
        Pet.breeder_id == breeder.id
    ).scalar() or 0
    
    conversion_rate = (breeder.total_sales / total_inquiries * 100) if total_inquiries > 0 else 0
    
    return {
        "period": period,
        "sales_data": [
            {"date": str(s.date), "count": s.count, "revenue": s.revenue}
            for s in sales_data
        ],
        "popular_breeds": [
            {"breed": b.breed, "sales": b.sales}
            for b in popular_breeds
        ],
        "metrics": {
            "total_views": total_views,
            "total_inquiries": total_inquiries,
            "conversion_rate": conversion_rate,
            "average_sale_price": breeder.total_revenue / breeder.total_sales if breeder.total_sales > 0 else 0
        }
    }


@router.post("/pets", response_model=PetResponse)
async def create_pet_listing(
    *,
    db: Session = Depends(deps.get_db),
    pet_in: PetCreate,
    current_user = Depends(deps.get_current_breeder)
) -> Any:
    """Create a new pet listing"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    if not breeder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Breeder profile not found"
        )
    
    # Check if breeder is verified
    if not breeder.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Breeder must be verified to create listings"
        )
    
    # Create pet
    pet = Pet(
        breeder_id=breeder.id,
        name=pet_in.name,
        species=pet_in.species,
        breed=pet_in.breed,
        gender=pet_in.gender,
        age_months=pet_in.age_months,
        color=pet_in.color,
        weight=pet_in.weight,
        price=pet_in.price,
        discount_percentage=pet_in.discount_percentage,
        description=pet_in.description,
        temperament=pet_in.temperament,
        training_status=pet_in.training_status,
        special_notes=pet_in.special_notes,
        is_vaccinated=pet_in.is_vaccinated,
        is_neutered=pet_in.is_neutered
    )
    
    db.add(pet)
    db.commit()
    db.refresh(pet)
    
    return pet


@router.get("/pets", response_model=List[PetListResponse])
async def get_breeder_pets(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_breeder),
    skip: int = 0,
    limit: int = 20,
    status: Optional[PetStatus] = None
) -> Any:
    """Get all pets for breeder"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    query = db.query(Pet).filter(Pet.breeder_id == breeder.id)
    
    if status:
        query = query.filter(Pet.status == status)
    
    pets = query.offset(skip).limit(limit).all()
    
    # Get primary image for each pet
    for pet in pets:
        primary_image = db.query(PetImage).filter(
            and_(PetImage.pet_id == pet.id, PetImage.is_primary == True)
        ).first()
        pet.primary_image = primary_image.image_url if primary_image else None
    
    return pets


@router.put("/pets/{pet_id}", response_model=PetResponse)
async def update_pet_listing(
    *,
    db: Session = Depends(deps.get_db),
    pet_id: int,
    pet_in: PetUpdate,
    current_user = Depends(deps.get_current_breeder)
) -> Any:
    """Update pet listing"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    pet = db.query(Pet).filter(
        and_(Pet.id == pet_id, Pet.breeder_id == breeder.id)
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # Update fields
    update_data = pet_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(pet, field, value)
    
    pet.updated_at = datetime.now(timezone.utc)
    
    db.commit()
    db.refresh(pet)
    
    return pet


@router.delete("/pets/{pet_id}")
async def delete_pet_listing(
    *,
    db: Session = Depends(deps.get_db),
    pet_id: int,
    current_user = Depends(deps.get_current_breeder)
) -> Any:
    """Delete pet listing"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    pet = db.query(Pet).filter(
        and_(Pet.id == pet_id, Pet.breeder_id == breeder.id)
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # Don't delete if there are active orders
    active_orders = db.query(Order).filter(
        and_(
            Order.pet_id == pet_id,
            Order.status.in_([OrderStatus.PENDING, OrderStatus.PROCESSING])
        )
    ).count()
    
    if active_orders > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete pet with active orders"
        )
    
    # Soft delete - just change status
    pet.status = PetStatus.REMOVED
    db.commit()
    
    return {"message": "Pet listing removed"}


@router.post("/pets/{pet_id}/images")
async def upload_pet_images(
    *,
    db: Session = Depends(deps.get_db),
    pet_id: int,
    current_user = Depends(deps.get_current_breeder),
    files: List[UploadFile] = File(...),
    captions: Optional[str] = Form(None)  # JSON string of captions
) -> Any:
    """Upload images for a pet"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    pet = db.query(Pet).filter(
        and_(Pet.id == pet_id, Pet.breeder_id == breeder.id)
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # Parse captions if provided
    caption_list = json.loads(captions) if captions else []
    
    # Check existing images count
    existing_count = db.query(PetImage).filter(PetImage.pet_id == pet_id).count()
    
    if existing_count + len(files) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum 10 images allowed per pet"
        )
    
    uploaded_images = []
    
    for idx, file in enumerate(files):
        # Validate file
        if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type: {file.content_type}"
            )
        
        if file.size > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large: {file.filename}"
            )
        
        # Upload to S3
        s3_key = f"pets/{pet_id}/{file.filename}"
        image_url = await s3_service.upload_file(file, s3_key)
        
        # Generate thumbnail
        thumbnail_url = await s3_service.create_thumbnail(image_url)
        
        # Create database record
        pet_image = PetImage(
            pet_id=pet_id,
            image_url=image_url,
            thumbnail_url=thumbnail_url,
            caption=caption_list[idx] if idx < len(caption_list) else None,
            is_primary=(existing_count == 0 and idx == 0),  # First image is primary
            display_order=existing_count + idx
        )
        
        db.add(pet_image)
        uploaded_images.append(pet_image)
    
    db.commit()
    
    return {
        "message": f"Successfully uploaded {len(uploaded_images)} images",
        "images": uploaded_images
    }


@router.post("/pets/{pet_id}/health-records", response_model=HealthRecordResponse)
async def add_health_record(
    *,
    db: Session = Depends(deps.get_db),
    pet_id: int,
    record_in: HealthRecordCreate,
    current_user = Depends(deps.get_current_breeder)
) -> Any:
    """Add health record for a pet"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    pet = db.query(Pet).filter(
        and_(Pet.id == pet_id, Pet.breeder_id == breeder.id)
    ).first()
    
    if not pet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pet not found"
        )
    
    # Create health record
    health_record = HealthRecord(
        pet_id=pet_id,
        record_type=record_in.record_type,
        date=record_in.date,
        description=record_in.description,
        veterinarian=record_in.veterinarian,
        clinic_name=record_in.clinic_name,
        next_due_date=record_in.next_due_date
    )
    
    db.add(health_record)
    
    # Update pet vaccination status if applicable
    if record_in.record_type == "vaccination":
        pet.is_vaccinated = True
    
    db.commit()
    db.refresh(health_record)
    
    return health_record


@router.get("/orders")
async def get_breeder_orders(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_breeder),
    skip: int = 0,
    limit: int = 20,
    status: Optional[OrderStatus] = None
) -> Any:
    """Get all orders for breeder"""
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    
    query = db.query(Order).filter(Order.breeder_id == breeder.id)
    
    if status:
        query = query.filter(Order.status == status)
    
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    
    return orders