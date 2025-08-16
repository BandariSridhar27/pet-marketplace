# backend/app/services/sms.py
from twilio.rest import Client
from typing import Optional, Dict
import logging
import random
import string
from datetime import datetime, timedelta

from app.core.config import settings

logger = logging.getLogger(__name__)


class SMSService:
    """SMS service using Twilio"""
    
    def __init__(self):
        self.account_sid = settings.TWILIO_ACCOUNT_SID
        self.auth_token = settings.TWILIO_AUTH_TOKEN
        self.from_number = settings.TWILIO_PHONE_NUMBER
        self.client = None
        
        if self.account_sid and self.auth_token:
            self.client = Client(self.account_sid, self.auth_token)
    
    def send_sms(self, to_number: str, message: str) -> Dict:
        """Send SMS message"""
        try:
            if not self.client:
                logger.warning("Twilio client not initialized")
                return {
                    "success": False,
                    "error": "SMS service not configured"
                }
            
            # Ensure number has country code
            if not to_number.startswith('+'):
                # Default to India if no country code
                to_number = f"+91{to_number}"
            
            message = self.client.messages.create(
                body=message,
                from_=self.from_number,
                to=to_number
            )
            
            logger.info(f"SMS sent successfully to {to_number}, SID: {message.sid}")
            
            return {
                "success": True,
                "message_sid": message.sid,
                "status": message.status
            }
            
        except Exception as e:
            logger.error(f"Failed to send SMS to {to_number}: {str(e)}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def generate_otp(self, length: int = 6) -> str:
        """Generate random OTP"""
        return ''.join(random.choices(string.digits, k=length))
    
    def send_otp(self, to_number: str, otp: Optional[str] = None) -> Dict:
        """Send OTP via SMS"""
        if not otp:
            otp = self.generate_otp()
        
        message = f"Your PetPals verification code is: {otp}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this, please ignore this message."
        
        result = self.send_sms(to_number, message)
        
        if result["success"]:
            result["otp"] = otp
            result["expires_at"] = datetime.utcnow() + timedelta(minutes=5)
        
        return result


# SMS templates
class SMSTemplates:
    @staticmethod
    def order_confirmation(order_id: str, amount: float) -> str:
        return f"Order #{order_id} confirmed! Amount: ₹{amount:,.2f}. Track your order at petpals.com/orders"
    
    @staticmethod
    def delivery_update(order_id: str, status: str) -> str:
        return f"Order #{order_id} update: {status}. Check details at petpals.com/orders"
    
    @staticmethod
    def payment_received(amount: float) -> str:
        return f"Payment of ₹{amount:,.2f} received successfully. Thank you for using PetPals!"
    
    @staticmethod
    def escrow_released(order_id: str, amount: float) -> str:
        return f"Good news! Payment of ₹{amount:,.2f} for Order #{order_id} has been released to your account."
    
    @staticmethod
    def license_approved() -> str:
        return "Congratulations! Your breeder license has been approved. You can now start listing pets on PetPals."
    
    @staticmethod
    def license_rejected(reason: str) -> str:
        return f"Your license application needs attention: {reason[:100]}... Please check your email for details."


# Initialize SMS service
sms_service = SMSService()


# Convenience functions
async def send_otp_sms(phone: str) -> Dict:
    """Send OTP to phone number"""
    return sms_service.send_otp(phone)


async def send_order_confirmation_sms(phone: str, order_id: str, amount: float) -> Dict:
    """Send order confirmation SMS"""
    message = SMSTemplates.order_confirmation(order_id, amount)
    return sms_service.send_sms(phone, message)


async def send_delivery_update_sms(phone: str, order_id: str, status: str) -> Dict:
    """Send delivery update SMS"""
    message = SMSTemplates.delivery_update(order_id, status)
    return sms_service.send_sms(phone, message)


async def send_payment_received_sms(phone: str, amount: float) -> Dict:
    """Send payment received SMS"""
    message = SMSTemplates.payment_received(amount)
    return sms_service.send_sms(phone, message)


async def send_escrow_released_sms(phone: str, order_id: str, amount: float) -> Dict:
    """Send escrow released SMS"""
    message = SMSTemplates.escrow_released(order_id, amount)
    return sms_service.send_sms(phone, message)


async def send_license_status_sms(phone: str, approved: bool, reason: str = "") -> Dict:
    """Send license status SMS"""
    if approved:
        message = SMSTemplates.license_approved()
    else:
        message = SMSTemplates.license_rejected(reason)
    
    return sms_service.send_sms(phone, message)