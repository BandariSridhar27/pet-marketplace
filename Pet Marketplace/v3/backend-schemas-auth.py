# backend/app/schemas/auth.py
from pydantic import BaseModel, EmailStr, validator, Field
from typing import Optional, List
from datetime import datetime
import re
import math

from app.models.user import UserRole


class PasswordStrength(BaseModel):
    entropy: float
    strength: str
    suggestions: List[str]


class UserSignup(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=8)
    phone: Optional[str] = Field(None, regex=r'^\+?[1-9]\d{1,14}$')
    role: UserRole = UserRole.BUYER
    
    @validator('password')
    def validate_password_strength(cls, v):
        """Validate password has minimum 50 bits of entropy"""
        entropy = cls.calculate_entropy(v)
        if entropy < 50:
            raise ValueError(f'Password is too weak. Minimum entropy required: 50 bits (current: {entropy:.1f})')
        return v
    
    @staticmethod
    def calculate_entropy(password: str) -> float:
        """Calculate password entropy in bits"""
        charset_size = 0
        
        # Check character types
        if re.search(r'[a-z]', password):
            charset_size += 26
        if re.search(r'[A-Z]', password):
            charset_size += 26
        if re.search(r'[0-9]', password):
            charset_size += 10
        if re.search(r'[^a-zA-Z0-9]', password):
            charset_size += 32
        
        # Calculate entropy
        if charset_size == 0:
            return 0
        
        entropy = len(password) * math.log2(charset_size)
        
        # Apply length bonus
        if len(password) > 12:
            entropy *= 1.1
        if len(password) > 16:
            entropy *= 1.2
            
        return entropy


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class MFAVerification(BaseModel):
    code: str = Field(..., min_length=6, max_length=6)
    backup_code: Optional[str] = None


class MFASetup(BaseModel):
    password: str  # Require password to enable MFA


class MFAConfirm(BaseModel):
    code: str = Field(..., min_length=6, max_length=6)
    secret: str


class PasswordReset(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)
    
    @validator('new_password')
    def validate_password_strength(cls, v):
        """Validate password has minimum 50 bits of entropy"""
        entropy = UserSignup.calculate_entropy(v)
        if entropy < 50:
            raise ValueError(f'Password is too weak. Minimum entropy required: 50 bits (current: {entropy:.1f})')
        return v


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenRefresh(BaseModel):
    refresh_token: str


class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    phone: Optional[str]
    role: UserRole
    is_active: bool
    is_verified: bool
    mfa_enabled: bool
    avatar: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class MFAResponse(BaseModel):
    secret: str
    qr_code: str
    backup_codes: List[str]


class PasswordStrengthCheck(BaseModel):
    password: str