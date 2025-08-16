# backend/app/api/v1/search.py
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from geopy.distance import geodesic

from app.api import deps
from app.models.breeder import Pet, PetStatus, Breeder, PetImage
from app.models.seller import Product, ProductCategory, Seller
from app.schemas.search import (
    SearchRequest, SearchResponse, 
    PetSearchResult, ProductSearchResult,
    FilterOptions, SortOption
)

router = APIRouter()


@router.get("/pets", response_model=SearchResponse)
async def search_pets(
    *,
    db: Session = Depends(deps.get_db),
    q: Optional[str] = Query(None, description="Search query"),
    species: Optional[str] = Query(None),
    breed: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    min_age: Optional[int] = Query(None, ge=0),
    max_age: Optional[int] = Query(None, ge=0),
    gender: Optional[str] = Query(None, regex="^(male|female)$"),
    vaccinated: Optional[bool] = Query(None),
    neutered: Optional[bool] = Query(None),
    location: Optional[str] = Query(None),
    radius_km: Optional[int] = Query(None, ge=1, le=500),
    breeder_verified: Optional[bool] = Query(None),
    sort_by: Optional[str] = Query("created_at", regex="^(price|created_at|popularity|distance)$"),
    sort_order: Optional[str] = Query("desc", regex="^(asc|desc)$"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100)
) -> Any:
    """Search and filter pets"""
    
    # Base query
    query = db.query(Pet).join(Breeder).filter(Pet.status == PetStatus.AVAILABLE)
    
    # Text search
    if q:
        search_filter = or_(
            Pet.name.ilike(f"%{q}%"),
            Pet.breed.ilike(f"%{q}%"),
            Pet.description.ilike(f"%{q}%"),
            Breeder.business_name.ilike(f"%{q}%")
        )
        query = query.filter(search_filter)
    
    # Species filter
    if species and species != "all":
        query = query.filter(Pet.species == species)
    
    # Breed filter
    if breed:
        query = query.filter(Pet.breed.ilike(f"%{breed}%"))
    
    # Price range filter
    if min_price is not None:
        query = query.filter(Pet.price >= min_price)
    if max_price is not None:
        query = query.filter(Pet.price <= max_price)
    
    # Age range filter
    if min_age is not None:
        query = query.filter(Pet.age_months >= min_age)
    if max_age is not None:
        query = query.filter(Pet.age_months <= max_age)
    
    # Gender filter
    if gender:
        query = query.filter(Pet.gender == gender)
    
    # Health filters
    if vaccinated is not None:
        query = query.filter(Pet.is_vaccinated == vaccinated)
    if neutered is not None:
        query = query.filter(Pet.is_neutered == neutered)
    
    # Breeder verification filter
    if breeder_verified:
        query = query.filter(Breeder.is_verified == True)
    
    # Location filter (simplified - in production, use PostGIS)
    if location:
        # For now, just filter by city/state in breeder's address
        query = query.join(Breeder.user).filter(
            or_(
                Breeder.user.property.city.ilike(f"%{location}%"),
                Breeder.user.property.state.ilike(f"%{location}%")
            )
        )
    
    # Sorting
    if sort_by == "price":
        order_column = Pet.price
    elif sort_by == "popularity":
        order_column = Pet.views
    elif sort_by == "distance" and location:
        # For distance sorting, we'd need user's coordinates
        # Simplified for now
        order_column = Pet.created_at
    else:
        order_column = Pet.created_at
    
    if sort_order == "asc":
        query = query.order_by(order_column.asc())
    else:
        query = query.order_by(order_column.desc())
    
    # Get total count
    total = query.count()
    
    # Pagination
    pets = query.offset(skip).limit(limit).all()
    
    # Format results
    results = []
    for pet in pets:
        # Get primary image
        primary_image = db.query(PetImage).filter(
            and_(PetImage.pet_id == pet.id, PetImage.is_primary == True)
        ).first()
        
        # Calculate discounted price
        discounted_price = pet.price
        if pet.discount_percentage > 0:
            discounted_price = pet.price * (1 - pet.discount_percentage / 100)
        
        results.append({
            "id": pet.id,
            "name": pet.name,
            "species": pet.species,
            "breed": pet.breed,
            "age_months": pet.age_months,
            "gender": pet.gender,
            "price": pet.price,
            "discounted_price": discounted_price,
            "discount_percentage": pet.discount_percentage,
            "description": pet.description,
            "is_vaccinated": pet.is_vaccinated,
            "is_neutered": pet.is_neutered,
            "image_url": primary_image.image_url if primary_image else None,
            "thumbnail_url": primary_image.thumbnail_url if primary_image else None,
            "breeder": {
                "id": pet.breeder.id,
                "name": pet.breeder.business_name,
                "rating": pet.breeder.rating,
                "is_verified": pet.breeder.is_verified,
                "location": f"{pet.breeder.user.city}, {pet.breeder.user.state}" if pet.breeder.user.city else None
            },
            "views": pet.views,
            "created_at": pet.created_at
        })
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "results": results
    }


@router.get("/products", response_model=SearchResponse)
async def search_products(
    *,
    db: Session = Depends(deps.get_db),
    q: Optional[str] = Query(None, description="Search query"),
    category: Optional[ProductCategory] = Query(None),
    brand: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    in_stock: Optional[bool] = Query(None),
    seller_verified: Optional[bool] = Query(None),
    sort_by: Optional[str] = Query("created_at", regex="^(price|created_at|popularity)$"),
    sort_order: Optional[str] = Query("desc", regex="^(asc|desc)$"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100)
) -> Any:
    """Search and filter products"""
    
    # Base query
    query = db.query(Product).join(Seller).filter(Product.is_active == True)
    
    # Text search
    if q:
        search_filter = or_(
            Product.name.ilike(f"%{q}%"),
            Product.description.ilike(f"%{q}%"),
            Product.brand.ilike(f"%{q}%"),
            Seller.business_name.ilike(f"%{q}%")
        )
        query = query.filter(search_filter)
    
    # Category filter
    if category:
        query = query.filter(Product.category == category)
    
    # Brand filter
    if brand:
        query = query.filter(Product.brand.ilike(f"%{brand}%"))
    
    # Price range filter
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
    
    # Stock filter
    if in_stock:
        query = query.filter(Product.stock > 0)
    
    # Seller verification filter
    if seller_verified:
        query = query.filter(Seller.is_verified == True)
    
    # Sorting
    if sort_by == "price":
        order_column = Product.price
    elif sort_by == "popularity":
        order_column = Product.views
    else:
        order_column = Product.created_at
    
    if sort_order == "asc":
        query = query.order_by(order_column.asc())
    else:
        query = query.order_by(order_column.desc())
    
    # Get total count
    total = query.count()
    
    # Pagination
    products = query.offset(skip).limit(limit).all()
    
    # Format results
    results = []
    for product in products:
        # Get primary image
        primary_image = db.query(ProductImage).filter(
            and_(ProductImage.product_id == product.id, ProductImage.is_primary == True)
        ).first()
        
        # Calculate discounted price
        discounted_price = product.price
        if product.compare_price and product.compare_price > product.price:
            discount_percentage = ((product.compare_price - product.price) / product.compare_price) * 100
        else:
            discount_percentage = 0
        
        results.append({
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "category": product.category,
            "brand": product.brand,
            "price": product.price,
            "compare_price": product.compare_price,
            "discount_percentage": discount_percentage,
            "stock": product.stock,
            "image_url": primary_image.image_url if primary_image else None,
            "thumbnail_url": primary_image.thumbnail_url if primary_image else None,
            "seller": {
                "id": product.seller.id,
                "name": product.seller.business_name,
                "rating": product.seller.rating,
                "is_verified": product.seller.is_verified
            },
            "views": product.views,
            "created_at": product.created_at
        })
    
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "results": results
    }


@router.get("/suggestions")
async def get_search_suggestions(
    *,
    db: Session = Depends(deps.get_db),
    q: str = Query(..., min_length=2),
    type: Optional[str] = Query("all", regex="^(all|pets|products|breeds|sellers)$"),
    limit: int = Query(10, ge=1, le=20)
) -> Any:
    """Get search suggestions for autocomplete"""
    
    suggestions = []
    
    if type in ["all", "pets"]:
        # Pet name suggestions
        pet_names = db.query(Pet.name).filter(
            and_(
                Pet.name.ilike(f"{q}%"),
                Pet.status == PetStatus.AVAILABLE
            )
        ).distinct().limit(limit // 2).all()
        
        suggestions.extend([
            {"type": "pet", "value": name[0], "label": f"🐾 {name[0]}"}
            for name in pet_names
        ])
    
    if type in ["all", "breeds"]:
        # Breed suggestions
        breeds = db.query(Pet.breed).filter(
            Pet.breed.ilike(f"%{q}%")
        ).distinct().limit(limit // 2).all()
        
        suggestions.extend([
            {"type": "breed", "value": breed[0], "label": f"🔍 {breed[0]}"}
            for breed in breeds
        ])
    
    if type in ["all", "sellers"]:
        # Breeder/Seller suggestions
        breeders = db.query(Breeder.business_name).filter(
            Breeder.business_name.ilike(f"%{q}%")
        ).distinct().limit(limit // 2).all()
        
        suggestions.extend([
            {"type": "breeder", "value": name[0], "label": f"🏪 {name[0]}"}
            for name in breeders
        ])
    
    return suggestions[:limit]


@router.get("/filters")
async def get_filter_options(
    *,
    db: Session = Depends(deps.get_db),
    type: str = Query(..., regex="^(pets|products)$")
) -> Any:
    """Get available filter options"""
    
    if type == "pets":
        # Get unique species
        species = db.query(Pet.species).distinct().all()
        
        # Get unique breeds
        breeds = db.query(Pet.breed).distinct().order_by(Pet.breed).all()
        
        # Get price range
        price_stats = db.query(
            func.min(Pet.price).label("min_price"),
            func.max(Pet.price).label("max_price")
        ).filter(Pet.status == PetStatus.AVAILABLE).first()
        
        # Get age range
        age_stats = db.query(
            func.min(Pet.age_months).label("min_age"),
            func.max(Pet.age_months).label("max_age")
        ).filter(Pet.status == PetStatus.AVAILABLE).first()
        
        return {
            "species": [s[0] for s in species],
            "breeds": [b[0] for b in breeds],
            "price_range": {
                "min": price_stats.min_price or 0,
                "max": price_stats.max_price or 100000
            },
            "age_range": {
                "min": age_stats.min_age or 0,
                "max": age_stats.max_age or 240
            },
            "gender": ["male", "female"],
            "health": {
                "vaccinated": [True, False],
                "neutered": [True, False]
            }
        }
    
    else:  # products
        # Get categories
        categories = [c.value for c in ProductCategory]
        
        # Get unique brands
        brands = db.query(Product.brand).filter(
            Product.brand != None
        ).distinct().order_by(Product.brand).all()
        
        # Get price range
        price_stats = db.query(
            func.min(Product.price).label("min_price"),
            func.max(Product.price).label("max_price")
        ).filter(Product.is_active == True).first()
        
        return {
            "categories": categories,
            "brands": [b[0] for b in brands if b[0]],
            "price_range": {
                "min": price_stats.min_price or 0,
                "max": price_stats.max_price or 10000
            }
        }