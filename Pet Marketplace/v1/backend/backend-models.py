from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class UserRole(str, enum.Enum):
    BUYER = "buyer"
    BREEDER = "breeder"
    SELLER = "seller"
    ADMIN = "admin"


class LicenseStatus(str, enum.Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"
    EXPIRED = "expired"


class PetStatus(str, enum.Enum):
    AVAILABLE = "available"
    SOLD = "sold"
    RESERVED = "reserved"
    INACTIVE = "inactive"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, unique=True, index=True)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.BUYER)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String)
    avatar = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    breeder_profile = relationship("Breeder", back_populates="user", uselist=False)
    orders = relationship("Order", back_populates="buyer")
    reviews = relationship("Review", back_populates="user")


class Breeder(Base):
    __tablename__ = "breeders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    business_name = Column(String)
    license_number = Column(String, unique=True)
    license_url = Column(String)
    license_status = Column(Enum(LicenseStatus), default=LicenseStatus.PENDING)
    license_verified_at = Column(DateTime(timezone=True))
    bio = Column(String)
    address = Column(String)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    total_earnings = Column(Float, default=0.0)
    is_premium = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="breeder_profile")
    pets = relationship("Pet", back_populates="breeder")
    orders = relationship("Order", back_populates="breeder")
    reviews = relationship("Review", back_populates="breeder")


class Pet(Base):
    __tablename__ = "pets"

    id = Column(Integer, primary_key=True, index=True)
    breeder_id = Column(Integer, ForeignKey("breeders.id"))
    name = Column(String, nullable=False)
    breed = Column(String, nullable=False)
    age_months = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    gender = Column(String)
    color = Column(String)
    weight = Column(Float)
    description = Column(String)
    status = Column(Enum(PetStatus), default=PetStatus.AVAILABLE)
    images = Column(JSON, default=list)  # List of image URLs
    health_records = Column(JSON, default=list)  # List of health record objects
    vaccinations = Column(JSON, default=list)  # List of vaccination records
    microchipped = Column(Boolean, default=False)
    views = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    breeder = relationship("Breeder", back_populates="pets")
    orders = relationship("Order", back_populates="pet")
    reviews = relationship("Review", back_populates="pet")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id"))
    buyer_id = Column(Integer, ForeignKey("users.id"))
    breeder_id = Column(Integer, ForeignKey("breeders.id"))
    amount = Column(Float, nullable=False)
    payment_method = Column(String)
    payment_status = Column(String, default="pending")
    razorpay_order_id = Column(String)
    razorpay_payment_id = Column(String)
    delivery_status = Column(String, default="pending")
    delivery_date = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))

    # Relationships
    pet = relationship("Pet", back_populates="orders")
    buyer = relationship("User", back_populates="orders")
    breeder = relationship("Breeder", back_populates="orders")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id"))
    breeder_id = Column(Integer, ForeignKey("breeders.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    pet = relationship("Pet", back_populates="reviews")
    breeder = relationship("Breeder", back_populates="reviews")
    user = relationship("User", back_populates="reviews")