# backend/app/models/breeder.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey, Float, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class LicenseStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    EXPIRED = "expired"


class PetStatus(str, enum.Enum):
    AVAILABLE = "available"
    RESERVED = "reserved"
    SOLD = "sold"
    REMOVED = "removed"


class Breeder(Base):
    __tablename__ = "breeders"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    # Business details
    business_name = Column(String, nullable=False)
    description = Column(Text)
    established_year = Column(Integer)
    
    # License information
    license_number = Column(String, unique=True, index=True)
    license_type = Column(String)  # AWBI, State, etc.
    license_status = Column(Enum(LicenseStatus), default=LicenseStatus.PENDING)
    license_document = Column(String)  # S3 URL
    license_issuing_authority = Column(String)
    license_issue_date = Column(DateTime(timezone=True))
    license_expiry_date = Column(DateTime(timezone=True))
    license_verified_at = Column(DateTime(timezone=True))
    license_verified_by = Column(Integer, ForeignKey("users.id"))
    license_rejection_reason = Column(Text)
    
    # Rating and stats
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    total_sales = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    
    # Verification
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime(timezone=True))
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="breeder_profile", foreign_keys=[user_id])
    pets = relationship("Pet", back_populates="breeder")
    orders = relationship("Order", back_populates="breeder")
    reviews = relationship("Review", back_populates="breeder")


class Pet(Base):
    __tablename__ = "pets"
    
    id = Column(Integer, primary_key=True, index=True)
    breeder_id = Column(Integer, ForeignKey("breeders.id"))
    
    # Basic info
    name = Column(String, nullable=False)
    species = Column(String, nullable=False)  # dog, cat, bird, etc.
    breed = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    age_months = Column(Integer)
    color = Column(String)
    weight = Column(Float)
    
    # Pricing
    price = Column(Float, nullable=False)
    discount_percentage = Column(Float, default=0)
    
    # Description
    description = Column(Text)
    temperament = Column(String)
    training_status = Column(String)
    special_notes = Column(Text)
    
    # Health
    is_vaccinated = Column(Boolean, default=False)
    is_neutered = Column(Boolean, default=False)
    health_certificate = Column(String)  # S3 URL
    
    # Status
    status = Column(Enum(PetStatus), default=PetStatus.AVAILABLE)
    featured = Column(Boolean, default=False)
    
    # Stats
    views = Column(Integer, default=0)
    inquiries = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    sold_at = Column(DateTime(timezone=True))
    
    # Relationships
    breeder = relationship("Breeder", back_populates="pets")
    images = relationship("PetImage", back_populates="pet")
    health_records = relationship("HealthRecord", back_populates="pet")
    orders = relationship("Order", back_populates="pet")
    wishlists = relationship("Wishlist", back_populates="pet")


class PetImage(Base):
    __tablename__ = "pet_images"
    
    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id"))
    image_url = Column(String, nullable=False)  # S3 URL
    thumbnail_url = Column(String)
    caption = Column(String)
    is_primary = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    pet = relationship("Pet", back_populates="images")


class HealthRecord(Base):
    __tablename__ = "health_records"
    
    id = Column(Integer, primary_key=True, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id"))
    
    record_type = Column(String)  # vaccination, checkup, treatment, etc.
    date = Column(DateTime(timezone=True), nullable=False)
    description = Column(Text)
    veterinarian = Column(String)
    clinic_name = Column(String)
    document_url = Column(String)  # S3 URL
    next_due_date = Column(DateTime(timezone=True))
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    pet = relationship("Pet", back_populates="health_records")


# backend/app/models/seller.py
class ProductCategory(str, enum.Enum):
    FOOD = "food"
    TOYS = "toys"
    ACCESSORIES = "accessories"
    GROOMING = "grooming"
    HEALTH = "health"
    TRAINING = "training"
    HOUSING = "housing"
    OTHER = "other"


class Seller(Base):
    __tablename__ = "sellers"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    # Business details
    business_name = Column(String, nullable=False)
    business_type = Column(String)  # retailer, manufacturer, distributor
    gst_number = Column(String, unique=True)
    description = Column(Text)
    
    # Rating and stats
    rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    total_sales = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    
    # Verification
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime(timezone=True))
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="seller_profile", foreign_keys=[user_id])
    products = relationship("Product", back_populates="seller")
    orders = relationship("Order", back_populates="seller")
    reviews = relationship("Review", back_populates="seller")


class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"))
    
    # Basic info
    name = Column(String, nullable=False)
    description = Column(Text)
    category = Column(Enum(ProductCategory), nullable=False)
    brand = Column(String)
    sku = Column(String, unique=True, index=True)
    
    # Pricing
    price = Column(Float, nullable=False)
    compare_price = Column(Float)
    cost_price = Column(Float)
    
    # Inventory
    stock = Column(Integer, default=0)
    low_stock_threshold = Column(Integer, default=10)
    
    # Specifications
    specifications = Column(JSON)  # {weight, dimensions, material, etc.}
    weight = Column(Float)  # in kg
    dimensions = Column(JSON)  # {length, width, height}
    
    # Status
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    
    # Stats
    views = Column(Integer, default=0)
    total_sold = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    seller = relationship("Seller", back_populates="products")
    images = relationship("ProductImage", back_populates="product")
    orders = relationship("Order", back_populates="product")
    wishlists = relationship("Wishlist", back_populates="product")


class ProductImage(Base):
    __tablename__ = "product_images"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    image_url = Column(String, nullable=False)  # S3 URL
    thumbnail_url = Column(String)
    alt_text = Column(String)
    is_primary = Column(Boolean, default=False)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    product = relationship("Product", back_populates="images")


# backend/app/models/review.py
class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    breeder_id = Column(Integer, ForeignKey("breeders.id"), nullable=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    
    rating = Column(Integer, nullable=False)  # 1-5
    title = Column(String)
    comment = Column(Text)
    
    # Review metadata
    is_verified_purchase = Column(Boolean, default=True)
    helpful_count = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="reviews")
    breeder = relationship("Breeder", back_populates="reviews")
    seller = relationship("Seller", back_populates="reviews")
    order = relationship("Order", back_populates="reviews")


# backend/app/models/wishlist.py
class Wishlist(Base):
    __tablename__ = "wishlists"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    
    added_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="wishlist")
    pet = relationship("Pet", back_populates="wishlists")
    product = relationship("Product", back_populates="wishlists")