from datetime import datetime, timedelta
from typing import Optional, Union
import secrets
import pyotp
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status

from app.core.config import settings


# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash"""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash a password"""
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """Create a JWT refresh token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def decode_token(token: str) -> dict:
    """Decode and verify a JWT token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


def verify_token_type(payload: dict, expected_type: str) -> bool:
    """Verify the token type (access or refresh)"""
    token_type = payload.get("type")
    if token_type != expected_type:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token type. Expected {expected_type}",
        )
    return True


# 2FA / MFA Functions
def generate_secret_key() -> str:
    """Generate a secret key for 2FA"""
    return pyotp.random_base32()


def generate_qr_code(email: str, secret: str) -> str:
    """Generate a QR code URL for 2FA setup"""
    totp_uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name="PetPals Marketplace"
    )
    # In production, use a QR code library to generate actual QR code
    return totp_uri


def verify_otp(secret: str, otp_code: str) -> bool:
    """Verify an OTP code"""
    totp = pyotp.TOTP(secret)
    return totp.verify(otp_code, valid_window=1)


def generate_backup_codes(count: int = 10) -> list:
    """Generate backup codes for account recovery"""
    codes = []
    for _ in range(count):
        code = secrets.token_hex(4).upper()
        codes.append(f"{code[:4]}-{code[4:]}")
    return codes


# Password validation
def validate_password_strength(password: str) -> dict:
    """Validate password strength and return entropy info"""
    import re
    
    # Initialize
    feedback = []
    charset = 0
    
    # Length check
    if len(password) < 8:
        feedback.append("Password must be at least 8 characters long")
    
    # Character set analysis
    if re.search(r'[a-z]', password):
        charset += 26
    else:
        feedback.append("Add lowercase letters")
    
    if re.search(r'[A-Z]', password):
        charset += 26
    else:
        feedback.append("Add uppercase letters")
    
    if re.search(r'[0-9]', password):
        charset += 10
    else:
        feedback.append("Add numbers")
    
    if re.search(r'[^a-zA-Z0-9]', password):
        charset += 32
    else:
        feedback.append("Add special characters")
    
    # Check for common patterns
    if re.search(r'(.)\1{2,}', password):
        feedback.append("Avoid repeating characters")
    
    common_patterns = ['123', 'abc', 'qwe', 'pass', 'admin', 'password']
    if any(pattern in password.lower() for pattern in common_patterns):
        feedback.append("Avoid common patterns")
    
    # Calculate entropy
    import math
    if charset > 0 and len(password) > 0:
        entropy = math.log2(charset ** len(password))
    else:
        entropy = 0
    
    # Determine strength
    if entropy < 25:
        strength = "Very Weak"
    elif entropy < 50:
        strength = "Weak"
    elif entropy < 75:
        strength = "Fair"
    elif entropy < 100:
        strength = "Good"
    else:
        strength = "Excellent"
    
    return {
        "entropy": entropy,
        "strength": strength,
        "feedback": feedback,
        "valid": len(feedback) == 0 and entropy >= 50
    }


# Generate random tokens
def generate_verification_token() -> str:
    """Generate a random verification token"""
    return secrets.token_urlsafe(32)


def generate_password_reset_token() -> str:
    """Generate a password reset token"""
    return secrets.token_urlsafe(32)


# Rate limiting helpers
def get_rate_limit_key(identifier: str, action: str) -> str:
    """Generate a rate limit key for Redis"""
    return f"rate_limit:{action}:{identifier}"


# Email/Phone masking for privacy
def mask_email(email: str) -> str:
    """Mask email for privacy (e.g., j***@example.com)"""
    parts = email.split('@')
    if len(parts) != 2:
        return email
    
    username = parts[0]
    if len(username) <= 2:
        masked = username[0] + '*' * (len(username) - 1)
    else:
        masked = username[0] + '*' * (len(username) - 2) + username[-1]
    
    return f"{masked}@{parts[1]}"


def mask_phone(phone: str) -> str:
    """Mask phone number for privacy (e.g., +91 98***12345)"""
    if len(phone) < 10:
        return phone
    
    # Keep first 2 and last 5 digits
    return phone[:2] + '*' * (len(phone) - 7) + phone[-5:]