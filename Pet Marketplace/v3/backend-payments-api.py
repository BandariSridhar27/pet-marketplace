# backend/app/api/v1/payments.py
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
import razorpay
import hmac
import hashlib
from datetime import datetime, timedelta, timezone
import json

from app.api import deps
from app.models.payment import Payment, EscrowTransaction, PaymentStatus, EscrowStatus
from app.models.order import Order, OrderStatus, OrderItemType
from app.models.user import User
from app.models.breeder import Pet
from app.models.seller import Product
from app.schemas.payment import (
    CreateOrderRequest, CreateOrderResponse,
    PaymentVerificationRequest, PaymentVerificationResponse,
    EscrowResponse, EscrowReleaseRequest,
    RefundRequest, RefundResponse,
    PaymentHistoryResponse
)
from app.core.config import settings
from app.services.email import send_order_confirmation_email, send_payment_received_email
from app.services.sms import send_order_confirmation_sms, send_escrow_released_sms

router = APIRouter()

# Initialize Razorpay client
razorpay_client = razorpay.Client(
    auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
)


@router.post("/create-order", response_model=CreateOrderResponse)
async def create_payment_order(
    *,
    db: Session = Depends(deps.get_db),
    order_data: CreateOrderRequest,
    current_user = Depends(deps.get_current_verified_user)
) -> Any:
    """Create Razorpay order for payment"""
    
    # Validate item exists and is available
    if order_data.item_type == OrderItemType.PET:
        pet = db.query(Pet).filter(Pet.id == order_data.item_id).first()
        if not pet:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Pet not found"
            )
        if pet.status != "available":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pet is not available"
            )
        
        item = pet
        breeder_id = pet.breeder_id
        seller_id = None
        amount = pet.price * (1 - pet.discount_percentage / 100)
        
    else:  # PRODUCT
        product = db.query(Product).filter(Product.id == order_data.item_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )
        if product.stock < order_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient stock"
            )
        
        item = product
        breeder_id = None
        seller_id = product.seller_id
        amount = product.price * order_data.quantity
    
    # Calculate fees
    processing_fee = amount * 0.02  # 2% processing fee
    escrow_fee = amount * 0.01  # 1% escrow fee
    total_amount = amount + processing_fee + escrow_fee
    
    # Create order in database
    order = Order(
        buyer_id=current_user.id,
        item_type=order_data.item_type,
        pet_id=order_data.item_id if order_data.item_type == OrderItemType.PET else None,
        product_id=order_data.item_id if order_data.item_type == OrderItemType.PRODUCT else None,
        breeder_id=breeder_id,
        seller_id=seller_id,
        quantity=order_data.quantity,
        amount=amount,
        processing_fee=processing_fee,
        escrow_fee=escrow_fee,
        total_amount=total_amount,
        delivery_address=order_data.delivery_address,
        delivery_phone=order_data.delivery_phone,
        notes=order_data.notes
    )
    
    db.add(order)
    db.commit()
    db.refresh(order)
    
    # Create Razorpay order
    try:
        razorpay_order = razorpay_client.order.create({
            "amount": int(total_amount * 100),  # Amount in paise
            "currency": "INR",
            "receipt": f"order_{order.id}",
            "payment_capture": 1,
            "notes": {
                "order_id": order.id,
                "item_type": order_data.item_type,
                "item_id": order_data.item_id,
                "buyer_id": current_user.id
            }
        })
        
        # Create payment record
        payment = Payment(
            order_id=order.id,
            user_id=current_user.id,
            amount=amount,
            processing_fee=processing_fee,
            escrow_fee=escrow_fee,
            currency="INR",
            payment_method=order_data.payment_method,
            emi_months=order_data.emi_months,
            razorpay_order_id=razorpay_order["id"],
            status=PaymentStatus.PENDING
        )
        
        db.add(payment)
        db.commit()
        db.refresh(payment)
        
        return {
            "order_id": order.id,
            "razorpay_order_id": razorpay_order["id"],
            "amount": total_amount,
            "currency": "INR",
            "key_id": settings.RAZORPAY_KEY_ID,
            "prefill": {
                "name": current_user.name,
                "email": current_user.email,
                "contact": current_user.phone or ""
            },
            "notes": razorpay_order["notes"],
            "theme": {
                "color": "#9333EA"
            }
        }
        
    except Exception as e:
        # Rollback order creation
        db.delete(order)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create payment order: {str(e)}"
        )


@router.post("/verify", response_model=PaymentVerificationResponse)
async def verify_payment(
    *,
    db: Session = Depends(deps.get_db),
    verification_data: PaymentVerificationRequest,
    current_user = Depends(deps.get_current_user)
) -> Any:
    """Verify Razorpay payment and create escrow"""
    
    # Get payment record
    payment = db.query(Payment).filter(
        Payment.razorpay_order_id == verification_data.razorpay_order_id
    ).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    # Verify signature
    try:
        signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode('utf-8'),
            f"{verification_data.razorpay_order_id}|{verification_data.razorpay_payment_id}".encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        if signature != verification_data.razorpay_signature:
            raise Exception("Invalid signature")
            
    except Exception as e:
        payment.status = PaymentStatus.FAILED
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment verification failed"
        )
    
    # Update payment status
    payment.razorpay_payment_id = verification_data.razorpay_payment_id
    payment.razorpay_signature = verification_data.razorpay_signature
    payment.status = PaymentStatus.COMPLETED
    payment.paid_at = datetime.now(timezone.utc)
    
    # Update order
    order = payment.order
    order.payment_status = "completed"
    order.status = OrderStatus.PROCESSING
    
    # Update item status
    if order.item_type == OrderItemType.PET:
        pet = db.query(Pet).filter(Pet.id == order.pet_id).first()
        pet.status = "reserved"
    else:
        product = db.query(Product).filter(Product.id == order.product_id).first()
        product.stock -= order.quantity
    
    # Create escrow transaction
    escrow = EscrowTransaction(
        payment_id=payment.id,
        order_id=order.id,
        amount=order.amount,  # Original amount goes to escrow
        release_date=datetime.now(timezone.utc) + timedelta(days=7),  # 7 days hold
        status=EscrowStatus.ACTIVE
    )
    
    db.add(escrow)
    db.commit()
    db.refresh(escrow)
    
    # Send confirmation emails/SMS
    # await send_order_confirmation_email(current_user.email, current_user.name, order.id, order.total_amount)
    # if current_user.phone:
    #     await send_order_confirmation_sms(current_user.phone, order.id, order.total_amount)
    
    return {
        "success": True,
        "order_id": order.id,
        "payment_id": payment.id,
        "escrow_id": escrow.id,
        "amount": order.total_amount,
        "status": "Payment successful and funds held in escrow"
    }


@router.get("/escrow/{order_id}", response_model=EscrowResponse)
async def get_escrow_status(
    *,
    db: Session = Depends(deps.get_db),
    order_id: int,
    current_user = Depends(deps.get_current_user)
) -> Any:
    """Get escrow transaction status"""
    escrow = db.query(EscrowTransaction).filter(
        EscrowTransaction.order_id == order_id
    ).first()
    
    if not escrow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Escrow transaction not found"
        )
    
    # Verify user has access
    order = escrow.order
    if (order.buyer_id != current_user.id and 
        order.breeder_id != current_user.breeder_profile.id if current_user.breeder_profile else False and
        order.seller_id != current_user.seller_profile.id if current_user.seller_profile else False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Calculate remaining days
    remaining_days = (escrow.release_date - datetime.now(timezone.utc)).days
    
    return {
        "escrow_id": escrow.id,
        "order_id": escrow.order_id,
        "amount": escrow.amount,
        "status": escrow.status,
        "created_at": escrow.created_at,
        "release_date": escrow.release_date,
        "remaining_days": max(0, remaining_days),
        "released_at": escrow.released_at,
        "released_by": escrow.released_by,
        "dispute_reason": escrow.dispute_reason,
        "can_release": (
            current_user.id == order.buyer_id and 
            escrow.status == EscrowStatus.ACTIVE
        ),
        "can_dispute": (
            escrow.status == EscrowStatus.ACTIVE and
            remaining_days > 0
        )
    }


@router.post("/escrow/{escrow_id}/release")
async def release_escrow_payment(
    *,
    db: Session = Depends(deps.get_db),
    escrow_id: int,
    release_data: EscrowReleaseRequest,
    current_user = Depends(deps.get_current_user)
) -> Any:
    """Release escrow payment to breeder/seller"""
    escrow = db.query(EscrowTransaction).filter(
        EscrowTransaction.id == escrow_id
    ).first()
    
    if not escrow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Escrow transaction not found"
        )
    
    # Verify buyer is releasing
    if escrow.order.buyer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only buyer can release payment"
        )
    
    if escrow.status != EscrowStatus.ACTIVE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Escrow not active"
        )
    
    # Verify delivery confirmation
    if not release_data.confirm_delivery:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Delivery confirmation required"
        )
    
    # Release payment
    escrow.status = EscrowStatus.RELEASED
    escrow.released_at = datetime.now(timezone.utc)
    escrow.released_by = current_user.id
    
    # Update order status
    order = escrow.order
    order.status = OrderStatus.COMPLETED
    order.completed_at = datetime.now(timezone.utc)
    
    # Update breeder/seller revenue
    if order.breeder_id:
        breeder = order.breeder
        breeder.total_revenue += escrow.amount
        breeder.total_sales += 1
    else:
        seller = order.seller
        seller.total_revenue += escrow.amount
        seller.total_sales += 1
    
    # Update pet status if applicable
    if order.pet_id:
        pet = order.pet
        pet.status = "sold"
        pet.sold_at = datetime.now(timezone.utc)
    
    db.commit()
    
    # TODO: Initiate actual bank transfer via Razorpay Route API
    # This would transfer funds from escrow account to breeder/seller account
    
    # Send notifications
    recipient = order.breeder.user if order.breeder_id else order.seller.user
    # await send_payment_received_email(recipient.email, recipient.name, escrow.amount)
    # if recipient.phone:
    #     await send_escrow_released_sms(recipient.phone, order.id, escrow.amount)
    
    return {
        "success": True,
        "message": "Payment released successfully",
        "released_amount": escrow.amount,
        "recipient": recipient.name
    }


@router.post("/escrow/{escrow_id}/dispute")
async def dispute_escrow_transaction(
    *,
    db: Session = Depends(deps.get_db),
    escrow_id: int,
    reason: str,
    current_user = Depends(deps.get_current_user)
) -> Any:
    """Initiate dispute for escrow transaction"""
    escrow = db.query(EscrowTransaction).filter(
        EscrowTransaction.id == escrow_id
    ).first()
    
    if not escrow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Escrow transaction not found"
        )
    
    # Verify user is involved in transaction
    order = escrow.order
    is_buyer = order.buyer_id == current_user.id
    is_breeder = order.breeder_id == current_user.breeder_profile.id if current_user.breeder_profile else False
    is_seller = order.seller_id == current_user.seller_profile.id if current_user.seller_profile else False
    
    if not (is_buyer or is_breeder or is_seller):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    if escrow.status != EscrowStatus.ACTIVE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only dispute active escrow"
        )
    
    # Create dispute
    escrow.status = EscrowStatus.DISPUTED
    escrow.dispute_reason = reason
    escrow.disputed_by = current_user.id
    escrow.disputed_at = datetime.now(timezone.utc)
    
    # Update order status
    order.status = OrderStatus.DISPUTED
    
    db.commit()
    
    # Notify admin and other party
    # TODO: Send notifications via WebSocket and email
    
    return {
        "success": True,
        "message": "Dispute initiated. Our team will review and contact you within 24-48 hours.",
        "dispute_id": f"DISP-{escrow.id}-{int(datetime.now().timestamp())}"
    }


@router.post("/refund", response_model=RefundResponse)
async def process_refund(
    *,
    db: Session = Depends(deps.get_db),
    refund_data: RefundRequest,
    current_user = Depends(deps.get_current_admin_user)
) -> Any:
    """Process refund for a payment (Admin only)"""
    payment = db.query(Payment).filter(Payment.id == refund_data.payment_id).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    if payment.status != PaymentStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only refund completed payments"
        )
    
    # Check escrow status
    escrow = payment.escrow
    if escrow and escrow.status == EscrowStatus.RELEASED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot refund - payment already released to seller"
        )
    
    try:
        # Process refund via Razorpay
        refund_amount = refund_data.amount or payment.amount
        
        razorpay_refund = razorpay_client.payment.refund(
            payment.razorpay_payment_id,
            {
                "amount": int(refund_amount * 100),  # Amount in paise
                "notes": {
                    "reason": refund_data.reason,
                    "processed_by": current_user.id
                }
            }
        )
        
        # Update payment status
        if refund_amount == payment.amount:
            payment.status = PaymentStatus.REFUNDED
        else:
            payment.status = PaymentStatus.PARTIALLY_REFUNDED
        
        payment.refunded_at = datetime.now(timezone.utc)
        payment.refund_amount = refund_amount
        payment.refund_reason = refund_data.reason
        
        # Update escrow if exists
        if escrow:
            escrow.status = EscrowStatus.REFUNDED
        
        # Update order status
        order = payment.order
        order.status = OrderStatus.CANCELLED
        
        # Restore item status/stock
        if order.item_type == OrderItemType.PET:
            pet = order.pet
            pet.status = "available"
        else:
            product = order.product
            product.stock += order.quantity
        
        db.commit()
        
        return {
            "success": True,
            "refund_id": razorpay_refund["id"],
            "amount": refund_amount,
            "status": razorpay_refund["status"],
            "message": "Refund processed successfully"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process refund: {str(e)}"
        )


@router.get("/history", response_model=List[PaymentHistoryResponse])
async def get_payment_history(
    *,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_user),
    skip: int = 0,
    limit: int = 20,
    status: Optional[PaymentStatus] = None
) -> Any:
    """Get user's payment history"""
    query = db.query(Payment).filter(Payment.user_id == current_user.id)
    
    if status:
        query = query.filter(Payment.status == status)
    
    payments = query.order_by(Payment.created_at.desc()).offset(skip).limit(limit).all()
    
    return payments


@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    db: Session = Depends(deps.get_db)
) -> Any:
    """Handle Razorpay webhooks"""
    # Verify webhook signature
    webhook_signature = request.headers.get("X-Razorpay-Signature")
    webhook_body = await request.body()
    
    try:
        razorpay_client.utility.verify_webhook_signature(
            webhook_body.decode('utf-8'),
            webhook_signature,
            settings.RAZORPAY_WEBHOOK_SECRET
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook signature"
        )
    
    # Parse webhook data
    data = json.loads(webhook_body)
    event = data.get("event")
    payload = data.get("payload", {}).get("payment", {}).get("entity", {})
    
    # Handle different webhook events
    if event == "payment.captured":
        # Payment successful
        order_id = payload.get("notes", {}).get("order_id")
        if order_id:
            payment = db.query(Payment).filter(
                Payment.razorpay_order_id == payload.get("order_id")
            ).first()
            
            if payment and payment.status == PaymentStatus.PENDING:
                payment.status = PaymentStatus.COMPLETED
                payment.razorpay_payment_id = payload.get("id")
                payment.paid_at = datetime.now(timezone.utc)
                db.commit()
    
    elif event == "payment.failed":
        # Payment failed
        payment = db.query(Payment).filter(
            Payment.razorpay_order_id == payload.get("order_id")
        ).first()
        
        if payment:
            payment.status = PaymentStatus.FAILED
            db.commit()
    
    elif event == "refund.processed":
        # Refund processed
        payment = db.query(Payment).filter(
            Payment.razorpay_payment_id == payload.get("payment_id")
        ).first()
        
        if payment:
            refund_amount = payload.get("amount") / 100  # Convert from paise
            if refund_amount == payment.amount:
                payment.status = PaymentStatus.REFUNDED
            else:
                payment.status = PaymentStatus.PARTIALLY_REFUNDED
            payment.refund_amount = refund_amount
            payment.refunded_at = datetime.now(timezone.utc)
            db.commit()
    
    return {"status": "ok"}