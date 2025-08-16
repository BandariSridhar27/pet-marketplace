# backend/app/schemas/breeder.py
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

from app.models.breeder import LicenseStatus, PetStatus


class BreederCreate(BaseModel):
    business_name: str = Field(..., min_length=3, max_length=100)
    description: Optional[str] = None
    established_year: Optional[int] = Field(None, ge=1900, le=2024)
    license_number: str
    license_type: str
    license_issuing_authority: str
    license_issue_date: datetime
    license_expiry_date: datetime


class BreederUpdate(BaseModel):
    business_name: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = None
    established_year: Optional[int] = Field(None, ge=1900, le=2024)


class BreederResponse(BaseModel):
    id: int
    user_id: int
    business_name: str
    description: Optional[str]
    established_year: Optional[int]
    license_number: str
    license_type: str
    license_status: LicenseStatus
    license_issuing_authority: str
    license_issue_date: datetime
    license_expiry_date: datetime
    rating: float
    total_reviews: int
    total_sales: int
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class PetCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    species: str = Field(..., min_length=1, max_length=50)
    breed: str = Field(..., min_length=1, max_length=100)
    gender: str = Field(..., regex="^(male|female)$")
    age_months: int = Field(..., ge=0, le=240)  # Max 20 years
    color: Optional[str] = None
    weight: Optional[float] = Field(None, ge=0, le=200)  # kg
    price: float = Field(..., ge=0)
    discount_percentage: Optional[float] = Field(0, ge=0, le=100)
    description: Optional[str] = None
    temperament: Optional[str] = None
    training_status: Optional[str] = None
    special_notes: Optional[str] = None
    is_vaccinated: bool = False
    is_neutered: bool = False


class PetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    age_months: Optional[int] = Field(None, ge=0, le=240)
    weight: Optional[float] = Field(None, ge=0, le=200)
    price: Optional[float] = Field(None, ge=0)
    discount_percentage: Optional[float] = Field(None, ge=0, le=100)
    description: Optional[str] = None
    temperament: Optional[str] = None
    training_status: Optional[str] = None
    special_notes: Optional[str] = None
    is_vaccinated: Optional[bool] = None
    is_neutered: Optional[bool] = None
    status: Optional[PetStatus] = None


class PetResponse(BaseModel):
    id: int
    breeder_id: int
    name: str
    species: str
    breed: str
    gender: str
    age_months: int
    color: Optional[str]
    weight: Optional[float]
    price: float
    discount_percentage: float
    description: Optional[str]
    temperament: Optional[str]
    training_status: Optional[str]
    special_notes: Optional[str]
    is_vaccinated: bool
    is_neutered: bool
    status: PetStatus
    featured: bool
    views: int
    inquiries: int
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class PetListResponse(BaseModel):
    id: int
    name: str
    breed: str
    age_months: int
    price: float
    discount_percentage: float
    status: PetStatus
    is_vaccinated: bool
    primary_image: Optional[str] = None
    views: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class PetImageResponse(BaseModel):
    id: int
    image_url: str
    thumbnail_url: Optional[str]
    caption: Optional[str]
    is_primary: bool
    display_order: int
    
    class Config:
        from_attributes = True


class HealthRecordCreate(BaseModel):
    record_type: str  # vaccination, checkup, treatment, etc.
    date: datetime
    description: str
    veterinarian: Optional[str] = None
    clinic_name: Optional[str] = None
    next_due_date: Optional[datetime] = None


class HealthRecordResponse(BaseModel):
    id: int
    pet_id: int
    record_type: str
    date: datetime
    description: str
    veterinarian: Optional[str]
    clinic_name: Optional[str]
    document_url: Optional[str]
    next_due_date: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True


class BreederStats(BaseModel):
    total_pets: int
    available_pets: int
    sold_pets: int
    total_revenue: float
    monthly_revenue: float
    rating: float
    total_reviews: int


class BreederDashboard(BaseModel):
    breeder: BreederResponse
    stats: BreederStats
    recent_orders: List[Dict[str, Any]]
    recent_pets: List[PetListResponse]
    license_status: LicenseStatus


class SalesData(BaseModel):
    date: str
    count: int
    revenue: float


class PopularBreed(BaseModel):
    breed: str
    sales: int


class AnalyticsMetrics(BaseModel):
    total_views: int
    total_inquiries: int
    conversion_rate: float
    average_sale_price: float


class BreederAnalytics(BaseModel):
    period: str
    sales_data: List[SalesData]
    popular_breeds: List[PopularBreed]
    metrics: AnalyticsMetrics