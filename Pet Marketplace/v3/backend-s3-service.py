# backend/app/services/s3.py
import boto3
from botocore.exceptions import ClientError
from fastapi import UploadFile
import io
from PIL import Image
import uuid
from typing import Optional, Tuple
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class S3Service:
    """AWS S3 service for file uploads"""
    
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
        self.bucket_name = settings.AWS_S3_BUCKET
        self.region = settings.AWS_REGION
        
        # CloudFront URL if configured, otherwise use S3 URL
        if hasattr(settings, 'AWS_S3_CUSTOM_DOMAIN') and settings.AWS_S3_CUSTOM_DOMAIN:
            self.base_url = f"https://{settings.AWS_S3_CUSTOM_DOMAIN}"
        else:
            self.base_url = f"https://{self.bucket_name}.s3.{self.region}.amazonaws.com"
    
    async def upload_file(
        self, 
        file: UploadFile, 
        key: str,
        content_type: Optional[str] = None
    ) -> str:
        """Upload file to S3"""
        try:
            # Read file content
            content = await file.read()
            
            # Reset file pointer
            await file.seek(0)
            
            # Use provided content type or file's content type
            if not content_type:
                content_type = file.content_type
            
            # Upload to S3
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=content,
                ContentType=content_type,
                CacheControl='max-age=31536000'  # 1 year cache
            )
            
            # Return full URL
            return f"{self.base_url}/{key}"
            
        except ClientError as e:
            logger.error(f"Failed to upload file to S3: {str(e)}")
            raise Exception(f"Failed to upload file: {str(e)}")
    
    async def create_thumbnail(
        self, 
        image_url: str,
        size: Tuple[int, int] = (300, 300)
    ) -> str:
        """Create thumbnail for an image"""
        try:
            # Extract key from URL
            key = image_url.replace(self.base_url + "/", "")
            
            # Download original image
            response = self.s3_client.get_object(
                Bucket=self.bucket_name,
                Key=key
            )
            
            # Open image with PIL
            img = Image.open(io.BytesIO(response['Body'].read()))
            
            # Convert RGBA to RGB if necessary
            if img.mode in ('RGBA', 'LA'):
                background = Image.new('RGB', img.size, (255, 255, 255))
                background.paste(img, mask=img.split()[-1] if img.mode == 'RGBA' else None)
                img = background
            
            # Create thumbnail
            img.thumbnail(size, Image.Resampling.LANCZOS)
            
            # Save to bytes
            thumb_io = io.BytesIO()
            img.save(thumb_io, format='JPEG', quality=85, optimize=True)
            thumb_io.seek(0)
            
            # Generate thumbnail key
            thumb_key = key.replace('/', '/thumbnails/')
            
            # Upload thumbnail
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=thumb_key,
                Body=thumb_io.getvalue(),
                ContentType='image/jpeg',
                CacheControl='max-age=31536000'
            )
            
            return f"{self.base_url}/{thumb_key}"
            
        except Exception as e:
            logger.error(f"Failed to create thumbnail: {str(e)}")
            # Return original if thumbnail creation fails
            return image_url
    
    def delete_file(self, key: str) -> bool:
        """Delete file from S3"""
        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return True
        except ClientError as e:
            logger.error(f"Failed to delete file from S3: {str(e)}")
            return False
    
    def generate_presigned_url(
        self, 
        key: str, 
        expiration: int = 3600
    ) -> str:
        """Generate presigned URL for direct upload"""
        try:
            url = self.s3_client.generate_presigned_url(
                'put_object',
                Params={
                    'Bucket': self.bucket_name,
                    'Key': key
                },
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            logger.error(f"Failed to generate presigned URL: {str(e)}")
            raise Exception(f"Failed to generate upload URL: {str(e)}")
    
    def generate_unique_key(
        self, 
        prefix: str, 
        filename: str
    ) -> str:
        """Generate unique S3 key"""
        # Get file extension
        ext = filename.split('.')[-1] if '.' in filename else ''
        
        # Generate unique identifier
        unique_id = str(uuid.uuid4())
        
        # Create key
        if ext:
            return f"{prefix}/{unique_id}.{ext}"
        else:
            return f"{prefix}/{unique_id}"
    
    async def upload_base64_image(
        self, 
        base64_string: str, 
        key: str
    ) -> str:
        """Upload base64 encoded image to S3"""
        try:
            import base64
            
            # Remove data URL prefix if present
            if ',' in base64_string:
                base64_string = base64_string.split(',')[1]
            
            # Decode base64
            image_data = base64.b64decode(base64_string)
            
            # Upload to S3
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=image_data,
                ContentType='image/jpeg',
                CacheControl='max-age=31536000'
            )
            
            return f"{self.base_url}/{key}"
            
        except Exception as e:
            logger.error(f"Failed to upload base64 image: {str(e)}")
            raise Exception(f"Failed to upload image: {str(e)}")
    
    def list_files(
        self, 
        prefix: str, 
        max_keys: int = 1000
    ) -> list:
        """List files in S3 bucket with prefix"""
        try:
            response = self.s3_client.list_objects_v2(
                Bucket=self.bucket_name,
                Prefix=prefix,
                MaxKeys=max_keys
            )
            
            if 'Contents' not in response:
                return []
            
            return [
                {
                    'key': obj['Key'],
                    'url': f"{self.base_url}/{obj['Key']}",
                    'size': obj['Size'],
                    'last_modified': obj['LastModified']
                }
                for obj in response['Contents']
            ]
            
        except ClientError as e:
            logger.error(f"Failed to list files: {str(e)}")
            return []
    
    def copy_file(
        self, 
        source_key: str, 
        dest_key: str
    ) -> Optional[str]:
        """Copy file within S3 bucket"""
        try:
            copy_source = {
                'Bucket': self.bucket_name,
                'Key': source_key
            }
            
            self.s3_client.copy_object(
                CopySource=copy_source,
                Bucket=self.bucket_name,
                Key=dest_key
            )
            
            return f"{self.base_url}/{dest_key}"
            
        except ClientError as e:
            logger.error(f"Failed to copy file: {str(e)}")
            return None