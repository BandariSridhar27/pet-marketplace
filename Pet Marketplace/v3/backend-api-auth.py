# backend/app/api/v1/auth.py
from datetime import datetime, timedelta, timezone
from typing import Any
from fastapi import APIRouter, Body, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import or_
import json

from app.api import deps
from app.core import security
from app.core.config import settings
from app.core.security import get_password_hash, verify_password
from app.models.user import User, TokenBlacklist
from app.schemas import auth as auth_schemas
from app.services.email import send_verification_email, send_password_reset_email
from app.services.sms import send_otp_sms

router = APIRouter()


@router.post("/signup", response_model=auth_schemas.UserResponse)
async def signup(
    *,
    db: Session = Depends(deps.get_db),
    user_in: auth_schemas.UserSignup,
    background_tasks: BackgroundTasks
) -> Any:
    """Create new user account"""
    # Check if user exists
    user = db.query(User).filter(
        or_(User.email == user_in.email, User.phone == user_in.phone)
    ).first()
    
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email or phone already exists"
        )
    
    # Create new user
    user = User(
        email=user_in.email,
        name=user_in.name,
        phone=user_in.phone,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        verification_token=security.generate_verification_token()
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Send verification email
    background_tasks.add_task(
        send_verification_email,
        email=user.email,
        name=user.name,
        token=user.verification_token
    )
    
    return user


@router.post("/login", response_model=auth_schemas.Token)
async def login(
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """OAuth2 compatible login"""
    # Find user
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    
    # Check if MFA is enabled
    if user.mfa_enabled:
        # Return partial token that requires MFA verification
        temp_token = security.create_access_token(
            subject=user.id,
            expires_delta=timedelta(minutes=5)  # Short-lived for MFA
        )
        return {
            "access_token": temp_token,
            "refresh_token": "",
            "token_type": "mfa_required",
            "mfa_required": True
        }
    
    # Update last login
    user.last_login = datetime.now(timezone.utc)
    db.commit()
    
    # Create tokens
    access_token = security.create_access_token(subject=user.id)
    refresh_token = security.create_refresh_token(subject=user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/verify-email")
async def verify_email(
    *,
    db: Session = Depends(deps.get_db),
    token: str
) -> Any:
    """Verify email with token"""
    user = db.query(User).filter(User.verification_token == token).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification token"
        )
    
    user.is_verified = True
    user.verified_at = datetime.now(timezone.utc)
    user.verification_token = None
    
    db.commit()
    
    return {"message": "Email verified successfully"}


@router.post("/mfa/setup", response_model=auth_schemas.MFAResponse)
async def setup_mfa(
    *,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    mfa_in: auth_schemas.MFASetup
) -> Any:
    """Setup MFA for user"""
    # Verify password
    if not verify_password(mfa_in.password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password"
        )
    
    # Generate MFA secret and backup codes
    secret = security.generate_mfa_secret()
    backup_codes = security.generate_backup_codes()
    qr_code = security.generate_qr_code(current_user.email, secret)
    
    # Store temporarily (will be confirmed later)
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{qr_code}",
        "backup_codes": backup_codes
    }


@router.post("/mfa/confirm")
async def confirm_mfa(
    *,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    mfa_confirm: auth_schemas.MFAConfirm
) -> Any:
    """Confirm MFA setup with verification code"""
    # Verify TOTP code
    if not security.verify_totp(mfa_confirm.secret, mfa_confirm.code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code"
        )
    
    # Enable MFA
    backup_codes = security.generate_backup_codes()
    current_user.mfa_enabled = True
    current_user.mfa_secret = mfa_confirm.secret
    current_user.backup_codes = json.dumps(
        [get_password_hash(code) for code in backup_codes]
    )
    
    db.commit()
    
    return {
        "message": "MFA enabled successfully",
        "backup_codes": backup_codes
    }


@router.post("/mfa/verify", response_model=auth_schemas.Token)
async def verify_mfa(
    *,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    mfa_verification: auth_schemas.MFAVerification
) -> Any:
    """Verify MFA code and issue full tokens"""
    if not current_user.mfa_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="MFA not enabled for this user"
        )
    
    # Try TOTP code first
    if mfa_verification.code:
        if not security.verify_totp(current_user.mfa_secret, mfa_verification.code):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid MFA code"
            )
    # Try backup code
    elif mfa_verification.backup_code:
        backup_codes = json.loads(current_user.backup_codes or "[]")
        valid_backup = False
        
        for i, hashed_code in enumerate(backup_codes):
            if verify_password(mfa_verification.backup_code, hashed_code):
                valid_backup = True
                # Remove used backup code
                backup_codes.pop(i)
                current_user.backup_codes = json.dumps(backup_codes)
                db.commit()
                break
        
        if not valid_backup:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid backup code"
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="MFA code or backup code required"
        )
    
    # Update last login
    current_user.last_login = datetime.now(timezone.utc)
    db.commit()
    
    # Issue full tokens
    access_token = security.create_access_token(subject=current_user.id)
    refresh_token = security.create_refresh_token(subject=current_user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }


@router.post("/refresh", response_model=auth_schemas.Token)
async def refresh_token(
    *,
    db: Session = Depends(deps.get_db),
    token_data: auth_schemas.TokenRefresh
) -> Any:
    """Refresh access token"""
    # Decode refresh token
    payload = security.decode_token(token_data.refresh_token)
    
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    # Check if token is blacklisted
    blacklisted = db.query(TokenBlacklist).filter(
        TokenBlacklist.token == token_data.refresh_token
    ).first()
    
    if blacklisted:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked"
        )
    
    # Get user
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )
    
    # Issue new tokens
    access_token = security.create_access_token(subject=user.id)
    new_refresh_token = security.create_refresh_token(subject=user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


@router.post("/logout")
async def logout(
    *,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
    token: str = Depends(deps.get_token)
) -> Any:
    """Logout user and blacklist token"""
    # Decode token to get expiry
    payload = security.decode_token(token)
    
    if payload:
        # Blacklist the token
        blacklist_entry = TokenBlacklist(
            token=token,
            user_id=current_user.id,
            expires_at=datetime.fromtimestamp(payload.get("exp"), tz=timezone.utc)
        )
        db.add(blacklist_entry)
        db.commit()
    
    return {"message": "Successfully logged out"}


@router.post("/password-reset")
async def request_password_reset(
    *,
    db: Session = Depends(deps.get_db),
    reset_request: auth_schemas.PasswordReset,
    background_tasks: BackgroundTasks
) -> Any:
    """Request password reset"""
    user = db.query(User).filter(User.email == reset_request.email).first()
    
    if user:
        # Generate reset token
        reset_token = security.generate_reset_token()
        user.reset_token = reset_token
        user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
        
        db.commit()
        
        # Send reset email
        background_tasks.add_task(
            send_password_reset_email,
            email=user.email,
            name=user.name,
            token=reset_token
        )
    
    # Always return success to prevent email enumeration
    return {"message": "If the email exists, a reset link has been sent"}


@router.post("/password-reset/confirm")
async def confirm_password_reset(
    *,
    db: Session = Depends(deps.get_db),
    reset_confirm: auth_schemas.PasswordResetConfirm
) -> Any:
    """Confirm password reset with token"""
    user = db.query(User).filter(
        User.reset_token == reset_confirm.token
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset token"
        )
    
    if user.reset_token_expires < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has expired"
        )
    
    # Update password
    user.hashed_password = get_password_hash(reset_confirm.new_password)
    user.reset_token = None
    user.reset_token_expires = None
    
    db.commit()
    
    return {"message": "Password reset successfully"}


@router.post("/check-password-strength", response_model=auth_schemas.PasswordStrength)
async def check_password_strength(
    password_check: auth_schemas.PasswordStrengthCheck
) -> Any:
    """Check password strength and get suggestions"""
    entropy, strength, suggestions = security.calculate_password_entropy(
        password_check.password
    )
    
    return {
        "entropy": entropy,
        "strength": strength,
        "suggestions": suggestions
    }