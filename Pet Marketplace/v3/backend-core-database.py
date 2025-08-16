# backend/app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10
)

# Create session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Create base class for models
Base = declarative_base()

# Import all models to ensure they're registered
def init_db() -> None:
    """Initialize database with all tables"""
    # Import all models here
    from app.models.user import User, TokenBlacklist
    from app.models.breeder import Breeder, Pet, HealthRecord, PetImage
    from app.models.seller import Seller, Product, ProductImage
    from app.models.order import Order
    from app.models.payment import Payment, EscrowTransaction
    
    # Create all tables
    Base.metadata.create_all(bind=engine)