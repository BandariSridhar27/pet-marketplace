from datetime import timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
import secrets

from app.core.database import get_db, get_redis
from app.core.security import (
    verify_password, get_password_hash, create_access_token, 
    create_refresh_token, decode_token, verify_token_type,
    generate_secret_key, generate_qr_code, verify_otp,
    generate_backup_codes, validate_password_strength,
    mask_email, mask_phone
)
from app.core.config import settings
from app.models.breeder import User, UserRole, Breeder
from app.schemas.breeder import (
    UserCreate, UserResponse, Token, LoginRequest,
    MFAVerifyRequest, ResetPasswordRequest
)
from app.utils.email import send_verification_email, send_password_reset_email
from app.utils.sms import send_otp_sms


router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


@router.post("/signup", response_model=UserResponse)
async def signup(
    user_data: UserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Create a new user account"""
    # Check if user exists
    existing_user = db.query(User).filter(
        (User.email == user_data.email) | (User.phone == user_data.phone)
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email or phone already exists"
        )
    
    # Validate password strength
    password_validation = validate_password_strength(user_data.password)
    if not password_validation["valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Password is too weak",
                "feedback": password_validation["feedback"]
            }
        )
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        phone=user_data.phone,
        role=user_data.role,
        hashed_password=hashed_password,
        mfa_secret=generate_secret_key()  # Pre-generate for later activation
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create breeder profile if role is breeder
    if user_data.role == UserRole.BREEDER:
        breeder = Breeder(user_id=user.id)
        db.add(breeder)
        db.commit()
    
    # Send verification email
    background_tasks.add_task(
        send_verification_email, 
        user.email, 
        user.name
    )
    
    return user


@router.post("/login", response_model=Token)
async def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db),
    redis_client = Depends(get_redis)
):
    """Login to get access token"""
    # Check rate limiting
    rate_key = f"login_attempts:{login_data.email}"
    attempts = redis_client.get(rate_key)
    if attempts and int(attempts) >= 5:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Please try again later."
        )
    
    # Find user
    user = db.query(User).filter(User.email == login_data.email).first()
    
    if not user or not verify_password(login_data.password, user.hashed_password):
        # Increment failed attempts
        redis_client.incr(rate_key)
        redis_client.expire(rate_key, 900)  # 15 minutes
        
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Check if account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account has been deactivated"
        )
    
    # Clear failed attempts
    redis_client.delete(rate_key)
    
    # If MFA is enabled, require OTP verification
    if user.mfa_enabled:
        # Generate temporary token for MFA
        temp_token = secrets.token_urlsafe(32)
        redis_client.setex(
            f"mfa_pending:{temp_token}", 
            300,  # 5 minutes
            user.id
        )
        
        return {
            "access_token": temp_token,
            "refresh_token": "",
            "token_type": "mfa_required",
            "masked_phone": mask_phone(user.phone) if user.phone else None
        }
    
    # Create tokens
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role}
    )
    refresh_token = create_refresh_token(
        data={"sub": str(user.id)}
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/mfa/verify", response_model=Token)
async def verify_mfa(
    mfa_data: MFAVerifyRequest,
    db: Session = Depends(get_db),
    redis_client = Depends(get_redis)
):
    """Verify MFA OTP code"""
    # Get user from email
    user = db.query(User).filter(User.email == mfa_data.email).first()
    if not user or not user.mfa_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid request"
        )
    
    # Verify OTP
    if not verify_otp(user.mfa_secret, mfa_data.otp_code):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid OTP code"
        )
    
    # Create tokens
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": user.role}
    )
    refresh_token = create_refresh_token(
        data={"sub": str(user.id)}
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/mfa/enable")
async def enable_mfa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Enable MFA for user account"""
    if current_user.mfa_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="MFA is already enabled"
        )
    
    # Generate QR code for authenticator app
    qr_code_url = generate_qr_code(current_user.email, current_user.mfa_secret)
    backup_codes = generate_backup_codes()
    
    # Store backup codes in Redis (in production, store hashed in DB)
    redis_client = get_redis()
    for code in backup_codes:
        redis_client.sadd(f"backup_codes:{current_user.id}", code)
    
    return {
        "qr_code": qr_code_url,
        "secret": current_user.mfa_secret,
        "backup_codes": backup_codes
    }


@router.post("/mfa/confirm")
async def confirm_mfa(
    otp_code: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Confirm MFA setup with OTP code"""
    if current_user.mfa_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="MFA is already enabled"
        )
    
    # Verify OTP with the stored secret
    if not verify_otp(current_user.mfa_secret, otp_code):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid OTP code"
        )
    
    # Enable MFA
    current_user.mfa_enabled = True
    db.commit()
    
    return {"message": "MFA enabled successfully"}


@router.post("/refresh", response_model=Token)
async def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_db)
):
    """Refresh access token using refresh token"""
    try:
        payload = decode_token(refresh_token)
        verify_token_type(payload, "refresh")
        
        user_id = payload.get("sub")
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Create new tokens
        access_token = create_access_token(
            data={"sub": str(user.id), "email": user.email, "role": user.role}
        )
        new_refresh_token = create_refresh_token(
            data={"sub": str(user.id)}
        )
        
        return {
            "access_token": access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )


@router.post("/password/reset-request")
async def request_password_reset(
    reset_data: ResetPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    redis_client = Depends(get_redis)
):
    """Request password reset link"""
    user = db.query(User).filter(User.email == reset_data.email).first()
    
    # Always return success to prevent email enumeration
    if user:
        # Generate reset token
        reset_token = secrets.token_urlsafe(32)
        
        # Store in Redis with 1 hour expiry
        redis_client.setex(
            f"password_reset:{reset_token}",
            3600,
            user.id
        )
        
        # Send reset email
        background_tasks.add_task(
            send_password_reset_email,
            user.email,
            user.name,
            reset_token
        )
    
    return {
        "message": "If an account exists with this email, a password reset link has been sent."
    }


@router.post("/password/reset/{token}")
async def reset_password(
    token: str,
    new_password: str,
    db: Session = Depends(get_db),
    redis_client = Depends(get_redis)
):
    """Reset password using token"""
    # Get user ID from token
    user_id = redis_client.get(f"password_reset:{token}")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token"
        )
    
    # Validate new password
    password_validation = validate_password_strength(new_password)
    if not password_validation["valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Password is too weak",
                "feedback": password_validation["feedback"]
            }
        )
    
    # Update password
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user:
        user.hashed_password = get_password_hash(new_password)
        db.commit()
        
        # Delete reset token
        redis_client.delete(f"password_reset:{token}")
    
    return {"message": "Password reset successfully"}


@router.post("/logout")
async def logout(
    token: str = Depends(oauth2_scheme),
    redis_client = Depends(get_redis)
):
    """Logout and invalidate token"""
    # Add token to blacklist
    payload = decode_token(token)
    exp = payload.get("exp")
    
    if exp:
        # Calculate TTL
        from datetime import datetime
        ttl = exp - int(datetime.utcnow().timestamp())
        if ttl > 0:
            redis_client.setex(f"blacklist:{token}", ttl, "1")
    
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """Get current user information"""
    return current_user


# Dependency to get current user
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
    redis_client = Depends(get_redis)
) -> User:
    """Get current authenticated user"""
    # Check if token is blacklisted
    if redis_client.get(f"blacklist:{token}"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked"
        )
    
    try:
        payload = decode_token(token)
        verify_token_type(payload, "access")
        
        user_id = payload.get("sub")
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive"
            )
        
        return user
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials"
        )