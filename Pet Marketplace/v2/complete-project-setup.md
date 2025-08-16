# PetPals Marketplace - Complete Project Setup

## 🏗️ Project Structure

```
petpals-marketplace/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI application entry
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── auth.py         # Authentication endpoints
│   │   │       ├── breeders.py     # Breeder management
│   │   │       ├── sellers.py      # Seller management
│   │   │       ├── licenses.py     # License verification
│   │   │       ├── payments.py     # Razorpay & Escrow
│   │   │       ├── websocket.py    # Real-time WebSocket
│   │   │       ├── pets.py         # Pet listings
│   │   │       ├── orders.py       # Order management
│   │   │       └── users.py        # User profiles
│   │   ├── core/
│   │   │   ├── config.py           # Settings configuration
│   │   │   ├── database.py         # Database connection
│   │   │   ├── security.py         # JWT & password hashing
│   │   │   └── websocket.py        # WebSocket manager
│   │   ├── models/
│   │   │   ├── breeder.py          # Breeder & Pet models
│   │   │   ├── seller.py           # Seller & Product models
│   │   │   ├── payment.py          # Payment & Escrow models
│   │   │   └── user.py             # User model
│   │   ├── schemas/
│   │   │   ├── breeder.py          # Breeder schemas
│   │   │   ├── seller.py           # Seller schemas
│   │   │   ├── payment.py          # Payment schemas
│   │   │   └── license.py          # License schemas
│   │   ├── services/
│   │   │   ├── analytics.py        # Real-time analytics
│   │   │   ├── email.py            # Email service
│   │   │   └── sms.py              # SMS service
│   │   └── utils/
│   │       └── s3.py               # AWS S3 utilities
│   ├── alembic/                    # Database migrations
│   │   └── versions/
│   ├── tests/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── auth/
│   │   │   │   ├── signin/
│   │   │   │   └── signup/
│   │   │   ├── buyer/
│   │   │   │   └── dashboard/
│   │   │   ├── breeder/
│   │   │   │   └── dashboard/
│   │   │   ├── seller/
│   │   │   │   └── dashboard/
│   │   │   └── admin/
│   │   │       └── licenses/
│   │   ├── components/
│   │   │   ├── dashboards/
│   │   │   │   ├── BreederDashboard.tsx
│   │   │   │   ├── SellerDashboard.tsx
│   │   │   │   └── BuyerDashboard.tsx
│   │   │   ├── payments/
│   │   │   │   ├── RazorpayPayment.tsx
│   │   │   │   └── EscrowDashboard.tsx
│   │   │   ├── licenses/
│   │   │   │   ├── LicenseUpload.tsx
│   │   │   │   └── AdminVerification.tsx
│   │   │   └── analytics/
│   │   │       └── RealtimeAnalytics.tsx
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts
│   │   │   ├── useAuth.ts
│   │   │   └── usePayment.ts
│   │   ├── lib/
│   │   │   ├── api.ts
│   │   │   └── utils.ts
│   │   └── types/
│   ├── public/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── .env.local.example
│
├── docker-compose.yml
├── nginx/
│   └── nginx.conf
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)
- PostgreSQL 15+
- Redis 7+

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/petpals-marketplace.git
cd petpals-marketplace
```

### 2. Environment Setup

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Application
PROJECT_NAME="PetPals Marketplace"
VERSION="1.0.0"
API_V1_STR="/api/v1"

# Security
SECRET_KEY="your-secret-key-change-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL="postgresql://petpals:password@postgres:5432/petpals_db"

# Redis
REDIS_URL="redis://redis:6379/0"

# CORS
BACKEND_CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"

# Twilio (SMS)
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Razorpay
RAZORPAY_KEY_ID="rzp_test_xxxxx"
RAZORPAY_KEY_SECRET="your-razorpay-secret"

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
AWS_S3_BUCKET="petpals-marketplace"
AWS_REGION="ap-south-1"
```

#### Frontend (.env.local)
```bash
cd ../frontend
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxx
```

### 3. Docker Compose Setup

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: petpals
      POSTGRES_PASSWORD: password
      POSTGRES_DB: petpals_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    volumes:
      - ./backend:/app
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://petpals:password@postgres:5432/petpals_db
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
      - NEXT_PUBLIC_WS_URL=ws://localhost:8000
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
```

### 4. Backend Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Run migrations and start server
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
```

### 5. Frontend Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy application
COPY . .

# Build application
RUN npm run build

# Start server
CMD ["npm", "start"]
```

### 6. Start the Application
```bash
docker-compose up --build
```

## 📚 API Documentation

Once running, access:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **WebSocket**: ws://localhost:8000/api/v1/ws/{user_type}

### Key API Endpoints

#### Authentication
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/mfa/verify` - MFA verification
- `POST /api/v1/auth/refresh` - Refresh access token

#### Breeder Management
- `GET /api/v1/breeders/dashboard` - Breeder dashboard data
- `POST /api/v1/breeders/pets` - Create pet listing
- `PUT /api/v1/breeders/pets/{id}` - Update pet listing
- `GET /api/v1/breeders/analytics` - Get analytics

#### Seller Management
- `GET /api/v1/sellers/dashboard` - Seller dashboard data
- `POST /api/v1/sellers/products` - Create product listing
- `PUT /api/v1/sellers/products/{id}` - Update product
- `GET /api/v1/sellers/analytics` - Get analytics

#### License Verification
- `POST /api/v1/licenses/submit` - Submit license for verification
- `GET /api/v1/licenses/status` - Check verification status
- `GET /api/v1/licenses/admin/pending` - Admin: Get pending verifications
- `POST /api/v1/licenses/admin/{id}/review` - Admin: Review license

#### Payments & Escrow
- `POST /api/v1/payments/create-order` - Create Razorpay order
- `POST /api/v1/payments/verify` - Verify payment
- `GET /api/v1/payments/escrow/{order_id}` - Get escrow status
- `POST /api/v1/payments/escrow/{id}/release` - Release escrow payment

## 🔧 Development Setup

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:e2e
```

## 🚀 Deployment

### AWS ECS Deployment

1. **Build and push Docker images**
```bash
# Backend
docker build -t petpals-backend ./backend
docker tag petpals-backend:latest your-ecr-repo/petpals-backend:latest
docker push your-ecr-repo/petpals-backend:latest

# Frontend
docker build -t petpals-frontend ./frontend
docker tag petpals-frontend:latest your-ecr-repo/petpals-frontend:latest
docker push your-ecr-repo/petpals-frontend:latest
```

2. **Create ECS Task Definitions**
3. **Setup Application Load Balancer**
4. **Configure Auto Scaling**
5. **Setup CloudFront for static assets**

### Environment Variables for Production
- Use AWS Secrets Manager for sensitive data
- Use AWS Parameter Store for configuration
- Enable SSL/TLS certificates
- Configure proper CORS origins

## 📈 Monitoring & Analytics

- **Application Monitoring**: AWS CloudWatch
- **Error Tracking**: Sentry
- **Analytics**: Google Analytics / Mixpanel
- **Uptime Monitoring**: Pingdom / UptimeRobot

## 🔒 Security Checklist

- [ ] Change all default passwords
- [ ] Enable HTTPS in production
- [ ] Configure proper CORS
- [ ] Enable rate limiting
- [ ] Implement request validation
- [ ] Set up WAF rules
- [ ] Enable database backups
- [ ] Configure security headers
- [ ] Implement API versioning
- [ ] Set up audit logging

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Email: support@petpals.com
- Documentation: https://docs.petpals.com