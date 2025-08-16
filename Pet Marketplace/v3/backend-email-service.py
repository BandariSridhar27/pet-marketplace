# backend/app/services/email.py
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
import logging
from jinja2 import Template

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Email service for sending transactional emails"""
    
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
        """Send email using SMTP"""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = to_email
            
            # Add text and HTML parts
            if text_content:
                text_part = MIMEText(text_content, 'plain')
                msg.attach(text_part)
            
            html_part = MIMEText(html_content, 'html')
            msg.attach(html_part)
            
            # Send email
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                if self.use_tls:
                    server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.send_message(msg)
            
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False
    
    def send_bulk_email(
        self,
        to_emails: List[str],
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> dict:
        """Send bulk emails"""
        results = {"success": [], "failed": []}
        
        for email in to_emails:
            if self.send_email(email, subject, html_content, text_content):
                results["success"].append(email)
            else:
                results["failed"].append(email)
        
        return results


# Email templates
VERIFICATION_EMAIL_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🐾 Welcome to PetPals Marketplace!</h1>
        </div>
        <div class="content">
            <h2>Hi {{ name }},</h2>
            <p>Thank you for joining PetPals Marketplace! We're excited to have you as part of our community.</p>
            <p>Please verify your email address by clicking the button below:</p>
            <center>
                <a href="{{ verification_url }}" class="button">Verify Email Address</a>
            </center>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px;">{{ verification_url }}</p>
            <p>This link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with PetPals, please ignore this email.</p>
        </div>
        <div class="footer">
            <p>© 2024 PetPals Marketplace. All rights reserved.</p>
            <p>Questions? Contact us at support@petpals.com</p>
        </div>
    </div>
</body>
</html>
"""

PASSWORD_RESET_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 25px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
            <h2>Hi {{ name }},</h2>
            <p>We received a request to reset your password for your PetPals account.</p>
            <p>Click the button below to reset your password:</p>
            <center>
                <a href="{{ reset_url }}" class="button">Reset Password</a>
            </center>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px;">{{ reset_url }}</p>
            <div class="warning">
                <strong>⚠️ Important:</strong> This link will expire in 1 hour for security reasons.
            </div>
            <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
            <p>For security reasons, we recommend changing your password regularly and using a strong, unique password.</p>
        </div>
        <div class="footer">
            <p>© 2024 PetPals Marketplace. All rights reserved.</p>
            <p>Questions? Contact us at support@petpals.com</p>
        </div>
    </div>
</body>
</html>
"""

MFA_ENABLED_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
        .success { background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🛡️ Two-Factor Authentication Enabled</h1>
        </div>
        <div class="content">
            <h2>Hi {{ name }},</h2>
            <div class="success">
                <strong>✅ Success!</strong> Two-factor authentication has been enabled on your PetPals account.
            </div>
            <p>Your account is now protected with an additional layer of security. You'll need to enter a verification code from your authenticator app each time you sign in.</p>
            <h3>What this means:</h3>
            <ul>
                <li>Enhanced security for your account and personal information</li>
                <li>Protection against unauthorized access</li>
                <li>Peace of mind when using PetPals Marketplace</li>
            </ul>
            <p>If you didn't enable two-factor authentication, please contact our support team immediately.</p>
        </div>
        <div class="footer">
            <p>© 2024 PetPals Marketplace. All rights reserved.</p>
            <p>Questions? Contact us at support@petpals.com</p>
        </div>
    </div>
</body>
</html>
"""


# Initialize email service
email_service = EmailService()


# Convenience functions
async def send_verification_email(email: str, name: str, token: str) -> bool:
    """Send email verification"""
    verification_url = f"{settings.FRONTEND_URL}/auth/verify-email?token={token}"
    
    template = Template(VERIFICATION_EMAIL_TEMPLATE)
    html_content = template.render(
        name=name,
        verification_url=verification_url
    )
    
    return email_service.send_email(
        to_email=email,
        subject="Verify your PetPals account",
        html_content=html_content
    )


async def send_password_reset_email(email: str, name: str, token: str) -> bool:
    """Send password reset email"""
    reset_url = f"{settings.FRONTEND_URL}/auth/reset-password?token={token}"
    
    template = Template(PASSWORD_RESET_TEMPLATE)
    html_content = template.render(
        name=name,
        reset_url=reset_url
    )
    
    return email_service.send_email(
        to_email=email,
        subject="Reset your PetPals password",
        html_content=html_content
    )


async def send_mfa_enabled_email(email: str, name: str) -> bool:
    """Send MFA enabled confirmation"""
    template = Template(MFA_ENABLED_TEMPLATE)
    html_content = template.render(name=name)
    
    return email_service.send_email(
        to_email=email,
        subject="Two-Factor Authentication Enabled",
        html_content=html_content
    )