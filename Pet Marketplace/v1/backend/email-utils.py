from typing import Optional
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Email service for sending emails"""
    
    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.EMAILS_FROM_EMAIL
        self.from_name = settings.EMAILS_FROM_NAME
        self.use_tls = settings.SMTP_TLS
    
    def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """Send an email"""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = to_email
            
            # Add text and HTML parts
            if text_content:
                part1 = MIMEText(text_content, 'plain')
                msg.attach(part1)
            
            part2 = MIMEText(html_content, 'html')
            msg.attach(part2)
            
            # Send email
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                if self.use_tls:
                    server.starttls()
                if self.smtp_user and self.smtp_password:
                    server.login(self.smtp_user, self.smtp_password)
                server.send_message(msg)
            
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False


# Email templates
def get_email_template(template_name: str, **kwargs) -> dict:
    """Get email template content"""
    templates = {
        "verification": {
            "subject": "Verify Your PetPals Account",
            "html": f"""
            <html>
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; padding: 30px;">
                        <h1 style="color: #8b5cf6; text-align: center;">Welcome to PetPals! 🐾</h1>
                        <p>Hi {kwargs.get('name', 'there')},</p>
                        <p>Thank you for creating an account with PetPals. To complete your registration, please verify your email address.</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="{kwargs.get('verification_link', '#')}" style="background-color: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
                        </div>
                        <p>Or copy and paste this link in your browser:</p>
                        <p style="background-color: #f4f4f4; padding: 10px; border-radius: 5px; word-break: break-all;">{kwargs.get('verification_link', '#')}</p>
                        <p>This link will expire in 24 hours.</p>
                        <hr style="border: 1px solid #eee; margin: 30px 0;">
                        <p style="color: #666; font-size: 14px;">If you didn't create an account with PetPals, please ignore this email.</p>
                    </div>
                </body>
            </html>
            """,
            "text": f"""
            Welcome to PetPals!
            
            Hi {kwargs.get('name', 'there')},
            
            Thank you for creating an account with PetPals. To complete your registration, please verify your email address.
            
            Verify your email: {kwargs.get('verification_link', '#')}
            
            This link will expire in 24 hours.
            
            If you didn't create an account with PetPals, please ignore this email.
            """
        },
        "password_reset": {
            "subject": "Reset Your PetPals Password",
            "html": f"""
            <html>
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; padding: 30px;">
                        <h1 style="color: #8b5cf6; text-align: center;">Password Reset Request 🔐</h1>
                        <p>Hi {kwargs.get('name', 'there')},</p>
                        <p>We received a request to reset your PetPals account password. Click the button below to create a new password:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="{kwargs.get('reset_link', '#')}" style="background-color: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
                        </div>
                        <p>Or copy and paste this link in your browser:</p>
                        <p style="background-color: #f4f4f4; padding: 10px; border-radius: 5px; word-break: break-all;">{kwargs.get('reset_link', '#')}</p>
                        <p>This link will expire in 1 hour for security reasons.</p>
                        <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p style="margin: 0; color: #856404;"><strong>Security Tip:</strong> Create a strong password with at least 8 characters, including uppercase, lowercase, numbers, and special characters.</p>
                        </div>
                        <hr style="border: 1px solid #eee; margin: 30px 0;">
                        <p style="color: #666; font-size: 14px;">If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
                    </div>
                </body>
            </html>
            """,
            "text": f"""
            Password Reset Request
            
            Hi {kwargs.get('name', 'there')},
            
            We received a request to reset your PetPals account password.
            
            Reset your password: {kwargs.get('reset_link', '#')}
            
            This link will expire in 1 hour for security reasons.
            
            Security Tip: Create a strong password with at least 8 characters, including uppercase, lowercase, numbers, and special characters.
            
            If you didn't request a password reset, please ignore this email or contact support if you have concerns.
            """
        },
        "mfa_enabled": {
            "subject": "Two-Factor Authentication Enabled",
            "html": f"""
            <html>
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; padding: 30px;">
                        <h1 style="color: #10b981; text-align: center;">2FA Successfully Enabled! ✅</h1>
                        <p>Hi {kwargs.get('name', 'there')},</p>
                        <p>Great news! Two-factor authentication has been successfully enabled on your PetPals account.</p>
                        <div style="background-color: #d1fae5; border: 1px solid #10b981; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p style="margin: 0; color: #065f46;"><strong>Your account is now more secure!</strong> You'll need to enter a verification code from your authenticator app each time you sign in.</p>
                        </div>
                        <p><strong>Important:</strong> Keep your backup codes in a safe place. You can use them to access your account if you lose access to your authenticator device.</p>
                        <hr style="border: 1px solid #eee; margin: 30px 0;">
                        <p style="color: #666; font-size: 14px;">If you didn't enable 2FA, please contact our support team immediately.</p>
                    </div>
                </body>
            </html>
            """,
            "text": f"""
            2FA Successfully Enabled!
            
            Hi {kwargs.get('name', 'there')},
            
            Great news! Two-factor authentication has been successfully enabled on your PetPals account.
            
            Your account is now more secure! You'll need to enter a verification code from your authenticator app each time you sign in.
            
            Important: Keep your backup codes in a safe place. You can use them to access your account if you lose access to your authenticator device.
            
            If you didn't enable 2FA, please contact our support team immediately.
            """
        },
        "order_confirmation": {
            "subject": f"Order Confirmed - {kwargs.get('pet_name', 'Your Pet')} 🎉",
            "html": f"""
            <html>
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; padding: 30px;">
                        <h1 style="color: #8b5cf6; text-align: center;">Order Confirmed! 🎉</h1>
                        <p>Hi {kwargs.get('name', 'there')},</p>
                        <p>Thank you for your order! We're excited to help you welcome {kwargs.get('pet_name', 'your new pet')} to your family.</p>
                        <div style="background-color: #f4f4f4; padding: 20px; border-radius: 5px; margin: 20px 0;">
                            <h3 style="color: #333; margin-top: 0;">Order Details:</h3>
                            <p><strong>Pet:</strong> {kwargs.get('pet_name', 'N/A')}</p>
                            <p><strong>Breed:</strong> {kwargs.get('breed', 'N/A')}</p>
                            <p><strong>Order ID:</strong> #{kwargs.get('order_id', 'N/A')}</p>
                            <p><strong>Amount:</strong> ₹{kwargs.get('amount', '0')}</p>
                            <p><strong>Payment Method:</strong> {kwargs.get('payment_method', 'N/A')}</p>
                        </div>
                        <p>The breeder will contact you within 24 hours to arrange delivery details.</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="{kwargs.get('order_link', '#')}" style="background-color: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">View Order Details</a>
                        </div>
                        <hr style="border: 1px solid #eee; margin: 30px 0;">
                        <p style="color: #666; font-size: 14px;">If you have any questions, please don't hesitate to contact our support team.</p>
                    </div>
                </body>
            </html>
            """,
            "text": f"""
            Order Confirmed!
            
            Hi {kwargs.get('name', 'there')},
            
            Thank you for your order! We're excited to help you welcome {kwargs.get('pet_name', 'your new pet')} to your family.
            
            Order Details:
            Pet: {kwargs.get('pet_name', 'N/A')}
            Breed: {kwargs.get('breed', 'N/A')}
            Order ID: #{kwargs.get('order_id', 'N/A')}
            Amount: ₹{kwargs.get('amount', '0')}
            Payment Method: {kwargs.get('payment_method', 'N/A')}
            
            The breeder will contact you within 24 hours to arrange delivery details.
            
            View Order Details: {kwargs.get('order_link', '#')}
            
            If you have any questions, please don't hesitate to contact our support team.
            """
        }
    }
    
    template = templates.get(template_name, {})
    return {
        "subject": template.get("subject", "PetPals Notification"),
        "html": template.get("html", ""),
        "text": template.get("text", "")
    }


# Email service instance
email_service = EmailService()


# Convenience functions
async def send_verification_email(email: str, name: str):
    """Send account verification email"""
    verification_link = f"{settings.FRONTEND_URL}/auth/verify?token=dummy_token"  # In production, generate real token
    
    template = get_email_template(
        "verification",
        name=name,
        verification_link=verification_link
    )
    
    return email_service.send_email(
        to_email=email,
        subject=template["subject"],
        html_content=template["html"],
        text_content=template["text"]
    )


async def send_password_reset_email(email: str, name: str, reset_token: str):
    """Send password reset email"""
    reset_link = f"{settings.FRONTEND_URL}/auth/reset-password/{reset_token}"
    
    template = get_email_template(
        "password_reset",
        name=name,
        reset_link=reset_link
    )
    
    return email_service.send_email(
        to_email=email,
        subject=template["subject"],
        html_content=template["html"],
        text_content=template["text"]
    )


async def send_mfa_enabled_email(email: str, name: str):
    """Send MFA enabled confirmation email"""
    template = get_email_template(
        "mfa_enabled",
        name=name
    )
    
    return email_service.send_email(
        to_email=email,
        subject=template["subject"],
        html_content=template["html"],
        text_content=template["text"]
    )


async def send_order_confirmation_email(
    email: str,
    name: str,
    order_details: dict
):
    """Send order confirmation email"""
    template = get_email_template(
        "order_confirmation",
        name=name,
        pet_name=order_details.get("pet_name"),
        breed=order_details.get("breed"),
        order_id=order_details.get("order_id"),
        amount=order_details.get("amount"),
        payment_method=order_details.get("payment_method"),
        order_link=f"{settings.FRONTEND_URL}/orders/{order_details.get('order_id')}"
    )
    
    return email_service.send_email(
        to_email=email,
        subject=template["subject"],
        html_content=template["html"],
        text_content=template["text"]
    )