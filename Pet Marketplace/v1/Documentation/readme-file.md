# PetPals Marketplace 🐾

A comprehensive pet marketplace platform connecting ethical breeders with pet lovers, built with modern technologies focusing on security, scalability, and user experience.

## 🚀 Features

### For Breeders
- **Secure Dashboard** - Manage listings, view analytics, track orders
- **AWBI License Verification** - Automated verification system
- **Advanced Analytics** - Sales insights, popular breeds, conversion metrics
- **Pet Management** - Create, edit, and manage pet listings with health records
- **Order Tracking** - Real-time order management and delivery tracking
- **Multi-Factor Authentication** - Enhanced security with 2FA

### For Pet Lovers
- **Advanced Search** - Filter by breed, price, location, and more
- **Health Records** - Access complete vaccination and health history
- **Wishlist** - Save favorite pets for later
- **Secure Payments** - Razorpay integration with EMI options
- **Reviews & Ratings** - Community-driven breeder ratings

### Technical Features
- **JWT Authentication** with refresh tokens
- **Rate Limiting** to prevent abuse
- **Redis Caching** for improved performance
- **S3 Integration** for image storage
- **Email/SMS Notifications**
- **Responsive Design** with Tailwind CSS

## 🛠️ Tech Stack

### Backend
- **Python 3.11** with **FastAPI**
- **PostgreSQL** for data persistence
- **Redis** for caching and sessions
- **SQLAlchemy** ORM
- **Alembic** for database migrations
- **JWT** for authentication

### Frontend
- **Next.js 14** with TypeScript
- **React Query** for data fetching
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Hook Form** with Zod validation
- **Recharts** for analytics visualization

## 📋 Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local frontend development)
- Python 3.11+ (for local backend development)
- PostgreSQL 15+
- Redis 7+

## 🚀 Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/petpals-marketplace.git
   cd petpals-marketplace
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration

   # Frontend
   cp frontend/.env.example frontend/.env
   # Edit frontend/.env with your configuration
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs
   - Database GUI (Adminer): http://localhost:8080

## 💻 Local Development Setup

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

3. **Set up database**
   ```bash
   # Make sure PostgreSQL is running
   createdb petpals_db
   
   # Run migrations
   alembic upgrade head
   ```

4. **Start the backend server**
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
pet-marketplace/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── core/          # Core configurations
│   │   ├── models/        # Database models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── crud/          # CRUD operations
│   │   └── utils/         # Utility functions
│   ├── alembic/           # Database migrations
│   ├── tests/             # Unit tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js app directory
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Utilities and API client
│   │   └── types/         # TypeScript types
│   ├── public/            # Static assets
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables

```env
# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256

# Database
DATABASE_URL=postgresql://user:password@localhost/petpals_db

# Redis
REDIS_URL=redis://localhost:6379/0

# Email (example with Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Twilio (for SMS)
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890

# Razorpay
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-key-secret

# AWS S3
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=petpals-marketplace
```

### Frontend Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_RAZORPAY_KEY=your-razorpay-key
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
npm run test
```

## 📱 API Documentation

Once the backend is running, you can access:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🚀 Deployment

### Backend Deployment (AWS ECS Example)
1. Build Docker image
2. Push to ECR
3. Update ECS task definition
4. Deploy service

### Frontend Deployment (Vercel)
```bash
vercel --prod
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Thanks to all contributors
- Inspired by modern marketplace platforms
- Built with love for pet lovers and ethical breeders

## 📞 Support

For support, email support@petpals.com or join our Slack channel.

---

**Happy Coding! 🐾**