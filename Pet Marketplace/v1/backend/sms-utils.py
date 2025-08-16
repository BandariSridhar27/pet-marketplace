import logging
from typing import Optional
from twilio.rest import Client
from twilio.base.exceptions import TwilioException

from app.core.config import settings

logger = logging.getLogger(__name__)


class SMSService:
    """SMS service for sending OTP and notifications"""
    
    def __init__(self):
        self.account_sid = settings.TWILIO_ACCOUNT_SID
        self.auth_token = settings.TWILIO_AUTH_TOKEN
        self.from_number = settings.TWILIO_PHONE_NUMBER
        self.client = None
        
        if self.account_sid and self.auth_token:
            try:
                self.client = Client(self.account_sid, self.auth_token)
                logger.info("Twilio client initialized successfully")
            except Exception as e:
                logger.error(f"Failed to initialize Twilio client: {str(e)}")
    
    def send_sms(self, to_number: str, message: str) -> bool:
        """Send an SMS message"""
        if not self.client:
            logger.error("Twilio client not initialized")
            return False
        
        try:
            # Ensure number has country code
            if not to_number.startswith('+'):
                # Assuming Indian numbers if no country code
                to_number = f"+91{to_number}" if len(to_number) == 10 else to_number
            
            message = self.client.messages.create(
                body=message,
                from_=self.from_number,
                to=to_number
            )
            
            logger.info(f"SMS sent successfully to {to_number}. SID: {message.sid}")
            return True
            
        except TwilioException as e:
            logger.error(f"Twilio error sending SMS to {to_number}: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Error sending SMS to {to_number}: {str(e)}")
            return False
    
    def send_otp(self, to_number: str, otp_code: str) -> bool:
        """Send OTP via SMS"""
        message = f"Your PetPals verification code is: {otp_code}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this message."
        return self.send_sms(to_number, message)
    
    def send_order_notification(self, to_number: str, order_details: dict) -> bool:
        """Send order notification via SMS"""
        message = f"""PetPals Order Update 🐾

Order #{order_details.get('order_id', 'N/A')} confirmed!
Pet: {order_details.get('pet_name', 'N/A')}
Amount: ₹{order_details.get('amount', 'N/A')}

The breeder will contact you soon.

Thank you for choosing PetPals!"""
        return self.send_sms(to_number, message)
    
    def send_delivery_notification(self, to_number: str, delivery_details: dict) -> bool:
        """Send delivery notification via SMS"""
        message = f"""PetPals Delivery Update 🚚

Your pet {delivery_details.get('pet_name', '')} is scheduled for delivery on {delivery_details.get('delivery_date', 'N/A')}.

Order #{delivery_details.get('order_id', 'N/A')}

The breeder will contact you with exact timing."""
        return self.send_sms(to_number, message)
    
    def send_payment_reminder(self, to_number: str, payment_details: dict) -> bool:
        """Send payment reminder via SMS"""
        message = f"""PetPals Payment Reminder 💳

EMI payment of ₹{payment_details.get('amount', 'N/A')} is due on {payment_details.get('due_date', 'N/A')}.

Order #{payment_details.get('order_id', 'N/A')}

Pay now to avoid late fees."""
        return self.send_sms(to_number, message)
    
    def send_verification_success(self, to_number: str, name: str) -> bool:
        """Send verification success notification"""
        message = f"""Welcome to PetPals, {name}! 🎉

Your account has been verified successfully.

Start browsing adorable pets at petpals.com

Happy pet hunting! 🐾"""
        return self.send_sms(to_number, message)


# SMS service instance
sms_service = SMSService()


# Convenience functions
async def send_otp_sms(phone: str, otp_code: str) -> bool:
    """Send OTP code via SMS"""
    return sms_service.send_otp(phone, otp_code)


async def send_order_sms(phone: str, order_details: dict) -> bool:
    """Send order confirmation SMS"""
    return sms_service.send_order_notification(phone, order_details)


async def send_delivery_sms(phone: str, delivery_details: dict) -> bool:
    """Send delivery notification SMS"""
    return sms_service.send_delivery_notification(phone, delivery_details)


async def send_payment_reminder_sms(phone: str, payment_details: dict) -> bool:
    """Send payment reminder SMS"""
    return sms_service.send_payment_reminder(phone, payment_details)


async def send_welcome_sms(phone: str, name: str) -> bool:
    """Send welcome SMS after verification"""
    return sms_service.send_verification_success(phone, name)