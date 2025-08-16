from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

from app.models.breeder import UserRole, LicenseStatus, PetStatus


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: Optional[str] = None
    role: UserRole = UserRole.BUYER


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool
    mfa_enabled: bool
    avatar: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


# Auth Schemas
class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class MFAVerifyRequest(BaseModel):
    email: EmailStr
    otp_code: str


class ResetPasswordRequest(BaseModel):
    email: EmailStr


# Breeder Schemas
class BreederBase(BaseModel):
    business_name: Optional[str] = None
    license_number: Optional[str] = None
    bio: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None


class BreederCreate(BreederBase):
    pass


class BreederUpdate(BreederBase):
    pass


class BreederProfile(BreederBase):
    id: int
    user_id: int
    license_status: LicenseStatus
    license_url: Optional[str]
    license_verified_at: Optional[datetime]
    rating: float
    total_reviews: int
    total_earnings: float
    is_premium: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class BreederDashboard(BaseModel):
    total_listings: int
    sold_pets: int
    available_pets: int
    total_earnings: float
    monthly_earnings: float
    rating: float
    total_reviews: int
    recent_orders: List["OrderResponse"]
    license_status: LicenseStatus


# Pet Schemas
class PetBase(BaseModel):
    name: str
    breed: str
    age_months: int = Field(..., ge=0, description="Age in months")
    price: float = Field(..., gt=0)
    gender: str
    color: Optional[str] = None
    weight: Optional[float] = None
    description: Optional[str] = None
    microchipped: bool = False


class PetCreate(PetBase):
    images: List[str] = []
    health_records: List[dict] = []
    vaccinations: List[str] = []


class PetUpdate(BaseModel):
    name: Optional[str] = None
    breed: Optional[str] = None
    age_months: Optional[int] = None
    price: Optional[float] = None
    gender: Optional[str] = None
    color: Optional[str] = None
    weight: Optional[float] = None
    description: Optional[str] = None
    status: Optional[PetStatus] = None
    microchipped: Optional[bool] = None
    images: Optional[List[str]] = None
    health_records: Optional[List[dict]] = None
    vaccinations: Optional[List[str]] = None


class PetResponse(PetBase):
    id: int
    breeder_id: int
    status: PetStatus
    images: List[str]
    health_records: List[dict]
    vaccinations: List[str]
    views: int
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Order Schemas
class OrderBase(BaseModel):
    pet_id: int
    amount: float
    payment_method: str


class OrderCreate(OrderBase):
    pass


class OrderUpdate(BaseModel):
    payment_status: Optional[str] = None
    delivery_status: Optional[str] = None
    delivery_date: Optional[datetime] = None


class OrderResponse(OrderBase):
    id: int
    buyer_id: int
    breeder_id: int
    payment_status: str
    razorpay_order_id: Optional[str]
    razorpay_payment_id: Optional[str]
    delivery_status: str
    delivery_date: Optional[datetime]
    created_at: datetime
    completed_at: Optional[datetime]
    
    # Nested data
    pet: Optional[PetResponse] = None
    buyer: Optional[UserResponse] = None
    
    class Config:
        from_attributes = True


# Review Schemas
class ReviewBase(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class ReviewCreate(ReviewBase):
    pet_id: Optional[int] = None
    breeder_id: Optional[int] = None


class ReviewResponse(ReviewBase):
    id: int
    pet_id: Optional[int]
    breeder_id: Optional[int]
    user_id: int
    created_at: datetime
    
    # Nested data
    user: Optional[UserResponse] = None
    
    class Config:
        from_attributes = True


# Analytics Schemas
class SalesData(BaseModel):
    date: str
    count: int
    revenue: float


class BreedPopularity(BaseModel):
    breed: str
    count: int


class AnalyticsResponse(BaseModel):
    period: str
    total_sales: int
    total_revenue: float
    total_views: int
    average_rating: float
    sales_data: List[SalesData]
    popular_breeds: List[BreedPopularity]