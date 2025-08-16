from typing import Optional
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db, get_redis
from app.api.v1.auth import get_current_user
from app.models.breeder import User, UserRole, Breeder


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Get current active user"""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    return current_user


async def get_current_breeder(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Breeder:
    """Get current breeder user"""
    if current_user.role != UserRole.BREEDER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a breeder account"
        )
    
    breeder = db.query(Breeder).filter(Breeder.user_id == current_user.id).first()
    if not breeder:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Breeder profile not found"
        )
    
    return breeder


async def get_current_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """Get current admin user"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    return current_user


async def get_current_seller(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """Get current seller user"""
    if current_user.role not in [UserRole.SELLER, UserRole.BREEDER]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a seller account"
        )
    return current_user


class RateLimiter:
    """Rate limiting dependency"""
    def __init__(self, max_requests: int = 10, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
    
    async def __call__(
        self,
        current_user: User = Depends(get_current_user),
        redis_client = Depends(get_redis)
    ):
        key = f"rate_limit:{current_user.id}"
        
        try:
            current = redis_client.incr(key)
            if current == 1:
                redis_client.expire(key, self.window_seconds)
            
            if current > self.max_requests:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded. Max {self.max_requests} requests per {self.window_seconds} seconds"
                )
        except Exception as e:
            # If Redis fails, allow the request
            pass
        
        return True


class PermissionChecker:
    """Permission checking dependency"""
    def __init__(self, required_permissions: list):
        self.required_permissions = required_permissions
    
    async def __call__(
        self,
        current_user: User = Depends(get_current_user)
    ):
        # In a real app, check user permissions from database
        # For now, just check role-based permissions
        role_permissions = {
            UserRole.ADMIN: ["all"],
            UserRole.BREEDER: ["create_pet", "edit_pet", "view_orders", "view_analytics"],
            UserRole.SELLER: ["create_product", "edit_product", "view_orders"],
            UserRole.BUYER: ["create_order", "view_own_orders", "create_review"]
        }
        
        user_permissions = role_permissions.get(current_user.role, [])
        
        if "all" in user_permissions:
            return True
        
        for permission in self.required_permissions:
            if permission not in user_permissions:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Permission denied. Required: {permission}"
                )
        
        return True


# Common query parameters
class PaginationParams:
    """Common pagination parameters"""
    def __init__(
        self,
        skip: int = 0,
        limit: int = 20,
        sort_by: Optional[str] = None,
        sort_order: str = "desc"
    ):
        self.skip = skip
        self.limit = min(limit, 100)  # Max 100 items per page
        self.sort_by = sort_by
        self.sort_order = sort_order


class SearchParams:
    """Common search parameters"""
    def __init__(
        self,
        q: Optional[str] = None,
        breed: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        location: Optional[str] = None
    ):
        self.q = q
        self.breed = breed
        self.min_price = min_price
        self.max_price = max_price
        self.location = location