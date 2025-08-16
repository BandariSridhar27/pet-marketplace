# PetPals Marketplace - Complete Setup Instructions

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Docker & Docker Compose** (v20.10+)
- **Node.js** (v18+) - for local development
- **Python** (v3.11+) - for local development
- **PostgreSQL** (v15+) - if not using Docker
- **Redis** (v7+) - if not using Docker
- **Git**

## 🚀 Quick Start with Docker

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/petpals-marketplace.git
cd petpals-marketplace
```

### 2. Create Environment Files

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
# Application
PROJECT_NAME="PetPals Marketplace"
VERSION="1.0.0"
API_V1_STR="/api/v1"
DEBUG=True

# Security
SECRET_KEY="your-secret-key-here-change-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL="postgresql://petpals_user:petpals_password@localhost:5432/petpals_db"

# Redis
REDIS_URL="redis://localhost:6379/0"

# CORS
BACKEND_CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]

# Frontend URL
FRONTEND_URL="http://localhost:3000"

# Email Configuration
SMTP_TLS=True
SMTP_PORT=587
SMTP_HOST="smtp.gmail.com"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
EMAILS_FROM_EMAIL="noreply@petpals.com"
EMAILS_FROM_NAME="PetPals Marketplace"

# Twilio (for SMS)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Razorpay (Payment Gateway)
RAZORPAY_KEY_ID="rzp_test_xxxxx"
RAZORPAY_KEY_SECRET="your-razorpay-secret"
RAZORPAY_WEBHOOK_SECRET="your-webhook-secret"

# AWS S3 (File Storage)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_S3_BUCKET="petpals-marketplace"
AWS_REGION="ap-south-1"

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
RATE_LIMIT_PER_HOUR=1000
```

#### Frontend (.env.local)
```bash
cd ../frontend
cp .env.local.example .env.local
```

Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxx
```

### 3. Start with Docker Compose

```bash
# From project root
docker-compose up --build
```

This will start:
- PostgreSQL database on port 5432
- Redis cache on port 6379
- Backend API on port 8000
- Frontend on port 3000
- Adminer (database GUI) on port 8080

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API Docs**: http://localhost:8000/docs
- **Database Admin**: http://localhost:8080
  - System: PostgreSQL
  - Server: postgres
  - Username: petpals_user
  - Password: petpals_password
  - Database: petpals_db

## 💻 Local Development Setup (Without Docker)

### Backend Setup

1. **Create virtual environment**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Setup PostgreSQL database**
```bash
# Create database
createdb petpals_db

# Create user
psql -c "CREATE USER petpals_user WITH PASSWORD 'petpals_password';"
psql -c "GRANT ALL PRIVILEGES ON DATABASE petpals_db TO petpals_user;"
```

4. **Run database migrations**
```bash
# Initialize Alembic (first time only)
alembic init alembic

# Create initial migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

5. **Start the backend server**
```bash
uvicorn app.main:app --reload
```

### Frontend Setup

1. **Install dependencies**
```bash
cd frontend
npm install
```

2. **Start development server**
```bash
npm run dev
```

## 🔧 Configuration for Services

### 1. AWS S3 Setup

1. Create an S3 bucket named `petpals-marketplace`
2. Configure CORS:
```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
        "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
        "ExposeHeaders": []
    }
]
```
3. Create IAM user with S3 access and get credentials

### 2. Razorpay Setup

1. Sign up at https://razorpay.com
2. Get test API keys from dashboard
3. Configure webhook endpoint: `http://yourdomain.com/api/v1/payments/webhook`

### 3. Email Configuration (Gmail)

1. Enable 2-factor authentication on Gmail
2. Generate app-specific password
3. Use the app password in SMTP_PASSWORD

### 4. Twilio Setup

1. Sign up at https://www.twilio.com
2. Get a phone number
3. Copy Account SID and Auth Token

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
pytest
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

## 📱 Default Test Accounts

After running migrations, you can create test accounts:

```python
# Run this in Python shell or create a script
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.core.database import SessionLocal

db = SessionLocal()

# Create buyer account
buyer = User(
    email="buyer@example.com",
    name="Test Buyer",
    hashed_password=get_password_hash("Test@123456"),
    role=UserRole.BUYER,
    is_verified=True
)
db.add(buyer)

# Create breeder account
breeder = User(
    email="breeder@example.com",
    name="Test Breeder",
    hashed_password=get_password_hash("Breeder@123456"),
    role=UserRole.BREEDER,
    is_verified=True
)
db.add(breeder)

# Create admin account
admin = User(
    email="admin@example.com",
    name="Test Admin",
    hashed_password=get_password_hash("Admin@123456"),
    role=UserRole.ADMIN,
    is_verified=True
)
db.add(admin)

db.commit()
```

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
```bash
# Find process using port
lsof -i :8000  # or :3000, :5432, etc.

# Kill process
kill -9 <PID>
```

2. **Database connection issues**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify credentials

3. **Redis connection issues**
- Ensure Redis is running
- Check REDIS_URL in .env

4. **CORS errors**
- Update BACKEND_CORS_ORIGINS in backend .env
- Ensure frontend URL is correct

## 🚀 Production Deployment

### Using Docker Compose (Production)

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Manual Deployment

1. **Backend**
- Use Gunicorn instead of Uvicorn
- Set up Nginx as reverse proxy
- Use environment variables for secrets
- Enable HTTPS

2. **Frontend**
- Build production bundle: `npm run build`
- Serve with Nginx or deploy to Vercel/Netlify

3. **Database**
- Use managed PostgreSQL (AWS RDS, DigitalOcean, etc.)
- Enable backups
- Set up replicas

## 📚 API Documentation

Once the backend is running, access comprehensive API documentation at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🤝 Support

For issues or questions:
- Email: support@petpals.com
- GitHub Issues: https://github.com/your-username/petpals-marketplace/issues