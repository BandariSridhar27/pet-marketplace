# backend/app/core/security.py
from datetime import datetime, timedelta, timezone
from typing import Any, Union, Optional
from jose import jwt, JWTError
from passlib.context import CryptContext
import pyotp
import qrcode
import io
import base64
import secrets
import string

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def create_access_token(
    subject: Union[str, Any], 
    expires_delta: timedelta = None
) -> str:
    """Create JWT access token"""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "access"
    }
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    return encoded_jwt


def create_refresh_token(
    subject: Union[str, Any], 
    expires_delta: timedelta = None
) -> str:
    """Create JWT refresh token"""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "refresh"
    }
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    return encoded_jwt


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Generate password hash"""
    return pwd_context.hash(password)


def decode_token(token: str) -> dict:
    """Decode JWT token"""
    try:
        payload = jwt.decode(
            token, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        return None


def generate_verification_token() -> str:
    """Generate email verification token"""
    return secrets.token_urlsafe(32)


def generate_reset_token() -> str:
    """Generate password reset token"""
    return secrets.token_urlsafe(32)


def generate_mfa_secret() -> str:
    """Generate TOTP secret for MFA"""
    return pyotp.random_base32()


def generate_backup_codes(count: int = 10) -> list[str]:
    """Generate backup codes for MFA"""
    codes = []
    for _ in range(count):
        code = ''.join(secrets.choice(string.digits) for _ in range(8))
        codes.append(f"{code[:4]}-{code[4:]}")
    return codes


def generate_qr_code(email: str, secret: str) -> str:
    """Generate QR code for MFA setup"""
    totp_uri = pyotp.totp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name=settings.PROJECT_NAME
    )
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(totp_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    
    return base64.b64encode(buf.getvalue()).decode()


def verify_totp(secret: str, code: str) -> bool:
    """Verify TOTP code"""
    totp = pyotp.TOTP(secret)
    return totp.verify(code, valid_window=1)


def calculate_password_entropy(password: str) -> tuple[float, str, list[str]]:
    """Calculate password entropy and provide strength feedback"""
    import re
    import math
    
    charset_size = 0
    suggestions = []
    
    # Check character types
    has_lower = bool(re.search(r'[a-z]', password))
    has_upper = bool(re.search(r'[A-Z]', password))
    has_digit = bool(re.search(r'[0-9]', password))
    has_special = bool(re.search(r'[^a-zA-Z0-9]', password))
    
    if has_lower:
        charset_size += 26
    else:
        suggestions.append("Add lowercase letters")
        
    if has_upper:
        charset_size += 26
    else:
        suggestions.append("Add uppercase letters")
        
    if has_digit:
        charset_size += 10
    else:
        suggestions.append("Add numbers")
        
    if has_special:
        charset_size += 32
    else:
        suggestions.append("Add special characters")
    
    # Calculate base entropy
    if charset_size == 0:
        entropy = 0
    else:
        entropy = len(password) * math.log2(charset_size)
    
    # Apply length bonus
    if len(password) > 12:
        entropy *= 1.1
    if len(password) > 16:
        entropy *= 1.2
    elif len(password) < 12:
        suggestions.append(f"Use at least 12 characters (current: {len(password)})")
    
    # Check for common patterns
    if password.lower() in ['password', '12345678', 'qwerty', 'admin']:
        entropy *= 0.5
        suggestions.append("Avoid common passwords")
    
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
    
    return entropy, strength, suggestions