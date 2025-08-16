# backend/app/models/user.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum

from app.core.database import Base


class UserRole(str, enum.Enum):
    BUYER = "buyer"
    BREEDER = "breeder"
    SELLER = "seller"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    phone = Column(String, unique=True, index=True)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.BUYER)
    
    # Authentication
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String, unique=True)
    verified_at = Column(DateTime(timezone=True))
    
    # MFA
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String)
    backup_codes = Column(Text)  # JSON array of backup codes
    
    # Password reset
    reset_token = Column(String, unique=True)
    reset_token_expires = Column(DateTime(timezone=True))
    
    # Profile
    avatar = Column(String)  # S3 URL
    address = Column(Text)
    city = Column(String)
    state = Column(String)
    pincode = Column(String)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))
    
    # Relationships
    breeder_profile = relationship("Breeder", back_populates="user", uselist=False)
    seller_profile = relationship("Seller", back_populates="user", uselist=False)
    orders = relationship("Order", back_populates="buyer")
    reviews = relationship("Review", back_populates="user")
    wishlist = relationship("Wishlist", back_populates="user")
    
    # Token blacklist for logout
    blacklisted_tokens = relationship("TokenBlacklist", back_populates="user")


class TokenBlacklist(Base):
    __tablename__ = "token_blacklist"
    
    id = Column(Integer, primary_key=True, index=True)
    token = Column(String, unique=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    blacklisted_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True))
    
    user = relationship("User", back_populates="blacklisted_tokens")