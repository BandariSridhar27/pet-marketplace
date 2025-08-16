# backend/app/middleware/rate_limit.py
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from datetime import datetime, timedelta
import redis
import json
from typing import Dict, Optional
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Rate limiting middleware using Redis"""
    
    def __init__(self, app):
        super().__init__(app)
        self.redis_client = self._get_redis_client()
        self.rate_limits = self._get_rate_limits()
    
    def _get_redis_client(self) -> Optional[redis.Redis]:
        """Initialize Redis client"""
        try:
            client = redis.from_url(
                settings.REDIS_URL,
                decode_responses=True
            )
            client.ping()
            return client
        except Exception as e:
            logger.error(f"Failed to connect to Redis: {str(e)}")
            return None
    
    def _get_rate_limits(self) -> Dict:
        """Define rate limits for different endpoints"""
        return {
            # Auth endpoints - stricter limits
            "/api/v1/auth/login": {"requests": 5, "window": 900},  # 5 per 15 min
            "/api/v1/auth/signup": {"requests": 3, "window": 3600},  # 3 per hour
            "/api/v1/auth/password-reset": {"requests": 3, "window": 3600},  # 3 per hour
            "/api/v1/auth/mfa/verify": {"requests": 10, "window": 900},  # 10 per 15 min
            
            # General API - more relaxed
            "default": {
                "requests": settings.RATE_LIMIT_PER_MINUTE,
                "window": 60
            }
        }
    
    def _get_client_ip(self, request: Request) -> str:
        """Get client IP address"""
        # Check for proxy headers
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()
        
        real_ip = request.headers.get("X-Real-IP")
        if real_ip:
            return real_ip
        
        return request.client.host
    
    def _get_rate_limit_key(self, client_ip: str, path: str) -> str:
        """Generate rate limit key"""
        return f"rate_limit:{client_ip}:{path}"
    
    def _check_rate_limit(
        self, 
        client_ip: str, 
        path: str, 
        limit_config: Dict
    ) -> tuple[bool, Dict]:
        """Check if request is within rate limit"""
        if not self.redis_client:
            # If Redis is not available, allow requests
            return True, {}
        
        key = self._get_rate_limit_key(client_ip, path)
        
        try:
            # Get current request count
            current = self.redis_client.get(key)
            
            if current is None:
                # First request
                self.redis_client.setex(
                    key,
                    limit_config["window"],
                    json.dumps({
                        "count": 1,
                        "first_request": datetime.utcnow().isoformat()
                    })
                )
                return True, {
                    "requests_remaining": limit_config["requests"] - 1,
                    "reset_time": datetime.utcnow() + timedelta(seconds=limit_config["window"])
                }
            
            # Parse current data
            data = json.loads(current)
            
            if data["count"] >= limit_config["requests"]:
                # Rate limit exceeded
                ttl = self.redis_client.ttl(key)
                return False, {
                    "retry_after": ttl,
                    "reset_time": datetime.utcnow() + timedelta(seconds=ttl)
                }
            
            # Increment counter
            data["count"] += 1
            self.redis_client.setex(
                key,
                self.redis_client.ttl(key),
                json.dumps(data)
            )
            
            return True, {
                "requests_remaining": limit_config["requests"] - data["count"],
                "reset_time": datetime.utcnow() + timedelta(seconds=self.redis_client.ttl(key))
            }
            
        except Exception as e:
            logger.error(f"Rate limit check failed: {str(e)}")
            # On error, allow request
            return True, {}
    
    async def dispatch(self, request: Request, call_next):
        """Process request with rate limiting"""
        # Skip rate limiting for static files and docs
        if request.url.path.startswith("/static") or request.url.path in ["/docs", "/redoc", "/openapi.json"]:
            return await call_next(request)
        
        # Get client IP
        client_ip = self._get_client_ip(request)
        
        # Get rate limit config for endpoint
        path = request.url.path
        limit_config = self.rate_limits.get(path, self.rate_limits["default"])
        
        # Check rate limit
        allowed, info = self._check_rate_limit(client_ip, path, limit_config)
        
        if not allowed:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "message": "Too many requests",
                    "retry_after": info.get("retry_after", 60),
                    "reset_time": info.get("reset_time", datetime.utcnow() + timedelta(seconds=60)).isoformat()
                },
                headers={
                    "Retry-After": str(info.get("retry_after", 60)),
                    "X-RateLimit-Limit": str(limit_config["requests"]),
                    "X-RateLimit-Remaining": "0",
                    "X-RateLimit-Reset": str(int(info.get("reset_time", datetime.utcnow()).timestamp()))
                }
            )
        
        # Process request
        response = await call_next(request)
        
        # Add rate limit headers
        if info:
            response.headers["X-RateLimit-Limit"] = str(limit_config["requests"])
            response.headers["X-RateLimit-Remaining"] = str(info.get("requests_remaining", 0))
            response.headers["X-RateLimit-Reset"] = str(int(info.get("reset_time", datetime.utcnow()).timestamp()))
        
        return response