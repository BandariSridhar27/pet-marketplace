# backend/app/api/v1/sellers.py
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
import json
from datetime import datetime, timezone, timedelta

from app.api import deps
from app.models.seller import Seller, Product, ProductImage, ProductCategory
from app.models.order import Order, OrderStatus, OrderItemType
from app.schemas.seller import (
    SellerCreate, SellerUpdate, SellerResponse,
    ProductCreate, ProductUpdate, ProductResponse, ProductListResponse,
    SellerDashboard, SellerAnalytics
)
from app.services.s3 import S3Service
from app.core.config import settings

router = APIRouter()
s3_service = S3Service()


@router.post("/register", response_model=SellerResponse)
async def register_seller(
    *,
    db: Session = Depends(deps.get_db),
    seller_in: SellerCreate,
    current_user = Depends(deps.get_current_verified_user)
) -> Any:
    """Register as a seller"""
    # Check if already registered
    existing = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already registered as seller"
        )
    
    # Check GST number uniqueness
    if seller_in.gst_number:
        gst_exists = db.query(Seller).filter(
            Seller.gst_number == seller_in.gst_number
        ).first()
        if gst_exists:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="GST number already registered"
            )
    
    # Create seller profile
    seller = Seller(
        user_id=current_user.id,
        business_name=seller_in.business_name,
        business_type=seller_in.business_type,
        gst_number=seller_in.gst_number,
        description=seller_in.description
    )
    
    db.add(seller)
    db.commit()
    db.refresh(seller)
    
    return seller


@router.get("/dashboard", response_model=SellerDashboard)
async def get_seller_dashboard(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_seller)
) -> Any:
    """Get seller dashboard data"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    if not seller:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Seller profile not found"
        )
    
    # Get stats
    total_products = db.query(Product).filter(Product.seller_id == seller.id).count()
    active_products = db.query(Product).filter(
        and_(Product.seller_id == seller.id, Product.is_active == True)
    ).count()
    out_of_stock = db.query(Product).filter(
        and_(Product.seller_id == seller.id, Product.stock == 0)
    ).count()
    
    # Get recent orders
    recent_orders = db.query(Order).filter(
        and_(
            Order.seller_id == seller.id,
            Order.item_type == OrderItemType.PRODUCT
        )
    ).order_by(Order.created_at.desc()).limit(5).all()
    
    # Get low stock products
    low_stock_products = db.query(Product).filter(
        and_(
            Product.seller_id == seller.id,
            Product.stock <= Product.low_stock_threshold,
            Product.stock > 0
        )
    ).all()
    
    # Get best selling products
    best_sellers = db.query(
        Product,
        func.count(Order.id).label('order_count')
    ).join(Order).filter(
        and_(
            Product.seller_id == seller.id,
            Order.status == OrderStatus.COMPLETED
        )
    ).group_by(Product.id).order_by(func.count(Order.id).desc()).limit(5).all()
    
    # Calculate revenue (this month)
    start_of_month = datetime.now().replace(day=1, hour=0, minute=0, second=0)
    monthly_revenue = db.query(func.sum(Order.amount)).filter(
        and_(
            Order.seller_id == seller.id,
            Order.status == OrderStatus.COMPLETED,
            Order.created_at >= start_of_month
        )
    ).scalar() or 0
    
    return {
        "seller": seller,
        "stats": {
            "total_products": total_products,
            "active_products": active_products,
            "out_of_stock": out_of_stock,
            "total_revenue": seller.total_revenue,
            "monthly_revenue": monthly_revenue,
            "rating": seller.rating,
            "total_reviews": seller.total_reviews
        },
        "recent_orders": recent_orders,
        "low_stock_products": low_stock_products,
        "best_sellers": [{"product": p[0], "sales": p[1]} for p in best_sellers]
    }


@router.get("/analytics", response_model=SellerAnalytics)
async def get_seller_analytics(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_seller),
    period: str = "month"
) -> Any:
    """Get detailed analytics for seller"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    # Calculate date range
    end_date = datetime.now(timezone.utc)
    if period == "week":
        start_date = end_date - timedelta(days=7)
    elif period == "month":
        start_date = end_date - timedelta(days=30)
    elif period == "quarter":
        start_date = end_date - timedelta(days=90)
    else:  # year
        start_date = end_date - timedelta(days=365)
    
    # Get sales data
    sales_data = db.query(
        func.date(Order.created_at).label('date'),
        func.count(Order.id).label('count'),
        func.sum(Order.amount).label('revenue')
    ).filter(
        and_(
            Order.seller_id == seller.id,
            Order.status == OrderStatus.COMPLETED,
            Order.created_at >= start_date
        )
    ).group_by(func.date(Order.created_at)).all()
    
    # Get category breakdown
    category_sales = db.query(
        Product.category,
        func.count(Order.id).label('sales'),
        func.sum(Order.amount).label('revenue')
    ).join(Order).filter(
        and_(
            Product.seller_id == seller.id,
            Order.status == OrderStatus.COMPLETED
        )
    ).group_by(Product.category).all()
    
    # Get product performance
    product_performance = db.query(
        Product,
        func.count(Order.id).label('sales'),
        func.sum(Order.amount).label('revenue'),
        func.avg(Product.views).label('avg_views')
    ).join(Order, Order.product_id == Product.id).filter(
        and_(
            Product.seller_id == seller.id,
            Order.created_at >= start_date
        )
    ).group_by(Product.id).order_by(func.sum(Order.amount).desc()).limit(10).all()
    
    return {
        "period": period,
        "sales_data": [
            {"date": str(s.date), "count": s.count, "revenue": s.revenue}
            for s in sales_data
        ],
        "category_breakdown": [
            {"category": c.category, "sales": c.sales, "revenue": c.revenue}
            for c in category_sales
        ],
        "top_products": [
            {
                "product": p[0],
                "sales": p[1],
                "revenue": p[2],
                "views": p[3]
            }
            for p in product_performance
        ]
    }


@router.post("/products", response_model=ProductResponse)
async def create_product(
    *,
    db: Session = Depends(deps.get_db),
    product_in: ProductCreate,
    current_user = Depends(deps.get_current_seller)
) -> Any:
    """Create a new product listing"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    if not seller:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Seller profile not found"
        )
    
    # Check if SKU exists
    if product_in.sku:
        sku_exists = db.query(Product).filter(Product.sku == product_in.sku).first()
        if sku_exists:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="SKU already exists"
            )
    
    # Create product
    product = Product(
        seller_id=seller.id,
        name=product_in.name,
        description=product_in.description,
        category=product_in.category,
        brand=product_in.brand,
        sku=product_in.sku,
        price=product_in.price,
        compare_price=product_in.compare_price,
        cost_price=product_in.cost_price,
        stock=product_in.stock,
        low_stock_threshold=product_in.low_stock_threshold,
        specifications=product_in.specifications,
        weight=product_in.weight,
        dimensions=product_in.dimensions
    )
    
    db.add(product)
    db.commit()
    db.refresh(product)
    
    return product


@router.get("/products", response_model=List[ProductListResponse])
async def get_seller_products(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_seller),
    skip: int = 0,
    limit: int = 20,
    category: Optional[ProductCategory] = None,
    is_active: Optional[bool] = None,
    in_stock: Optional[bool] = None
) -> Any:
    """Get all products for seller"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    query = db.query(Product).filter(Product.seller_id == seller.id)
    
    if category:
        query = query.filter(Product.category == category)
    
    if is_active is not None:
        query = query.filter(Product.is_active == is_active)
    
    if in_stock is not None:
        if in_stock:
            query = query.filter(Product.stock > 0)
        else:
            query = query.filter(Product.stock == 0)
    
    products = query.offset(skip).limit(limit).all()
    
    # Get primary image for each product
    for product in products:
        primary_image = db.query(ProductImage).filter(
            and_(ProductImage.product_id == product.id, ProductImage.is_primary == True)
        ).first()
        product.primary_image = primary_image.image_url if primary_image else None
    
    return products


@router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    *,
    db: Session = Depends(deps.get_db),
    product_id: int,
    product_in: ProductUpdate,
    current_user = Depends(deps.get_current_seller)
) -> Any:
    """Update product listing"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    product = db.query(Product).filter(
        and_(Product.id == product_id, Product.seller_id == seller.id)
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Update fields
    update_data = product_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    
    product.updated_at = datetime.now(timezone.utc)
    
    db.commit()
    db.refresh(product)
    
    return product


@router.post("/products/{product_id}/stock")
async def update_stock(
    *,
    db: Session = Depends(deps.get_db),
    product_id: int,
    quantity: int,
    operation: str = "add",  # add or set
    current_user = Depends(deps.get_current_seller)
) -> Any:
    """Update product stock"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    product = db.query(Product).filter(
        and_(Product.id == product_id, Product.seller_id == seller.id)
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if operation == "add":
        product.stock += quantity
    else:  # set
        product.stock = quantity
    
    db.commit()
    
    return {
        "message": "Stock updated successfully",
        "new_stock": product.stock
    }


@router.post("/products/{product_id}/images")
async def upload_product_images(
    *,
    db: Session = Depends(deps.get_db),
    product_id: int,
    current_user = Depends(deps.get_current_seller),
    files: List[UploadFile] = File(...),
    alt_texts: Optional[str] = Form(None)  # JSON string
) -> Any:
    """Upload images for a product"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    product = db.query(Product).filter(
        and_(Product.id == product_id, Product.seller_id == seller.id)
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Parse alt texts if provided
    alt_text_list = json.loads(alt_texts) if alt_texts else []
    
    # Check existing images count
    existing_count = db.query(ProductImage).filter(
        ProductImage.product_id == product_id
    ).count()
    
    if existing_count + len(files) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum 10 images allowed per product"
        )
    
    uploaded_images = []
    
    for idx, file in enumerate(files):
        # Validate file
        if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type: {file.content_type}"
            )
        
        if file.size > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large: {file.filename}"
            )
        
        # Upload to S3
        s3_key = f"products/{product_id}/{file.filename}"
        image_url = await s3_service.upload_file(file, s3_key)
        
        # Generate thumbnail
        thumbnail_url = await s3_service.create_thumbnail(image_url)
        
        # Create database record
        product_image = ProductImage(
            product_id=product_id,
            image_url=image_url,
            thumbnail_url=thumbnail_url,
            alt_text=alt_text_list[idx] if idx < len(alt_text_list) else None,
            is_primary=(existing_count == 0 and idx == 0),
            display_order=existing_count + idx
        )
        
        db.add(product_image)
        uploaded_images.append(product_image)
    
    db.commit()
    
    return {
        "message": f"Successfully uploaded {len(uploaded_images)} images",
        "images": uploaded_images
    }


@router.get("/orders")
async def get_seller_orders(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_seller),
    skip: int = 0,
    limit: int = 20,
    status: Optional[OrderStatus] = None
) -> Any:
    """Get all orders for seller"""
    seller = db.query(Seller).filter(Seller.user_id == current_user.id).first()
    
    query = db.query(Order).filter(
        and_(
            Order.seller_id == seller.id,
            Order.item_type == OrderItemType.PRODUCT
        )
    )
    
    if status:
        query = query.filter(Order.status == status)
    
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    
    return orders