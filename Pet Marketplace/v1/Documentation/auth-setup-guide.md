# 🚀 Authentication System Setup Guide

## Quick Start

### 1. Environment Setup

Create `.env` file in the backend directory:

```bash
# Security
SECRET_KEY="your-super-secret-key-change-this-in-production"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Database
DATABASE_URL="postgresql://petpals_user:petpals_password@localhost:5432/petpals_db"

# Redis
REDIS_URL="redis://localhost:6379/0"

# Email (using Gmail as example)
SMTP_TLS=true
SMTP_PORT=587
SMTP_HOST="smtp.gmail.com"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-specific-password"
EMAILS_FROM_EMAIL="noreply@petpals.com"
EMAILS_FROM_NAME="PetPals Marketplace"

# Twilio (for SMS OTP)
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Frontend URL
FRONTEND_URL="http://localhost:3000"
```

### 2. Database Setup

Run these commands to set up the database:

```bash
# Create database
createdb petpals_db

# Run migrations (if using Alembic)
cd backend
alembic init alembic
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

### 3. Start Services

Using Docker Compose (recommended):
```bash
docker-compose up -d
```

Or manually:
```bash
# Terminal 1: Start PostgreSQL
postgres

# Terminal 2: Start Redis
redis-server

# Terminal 3: Start Backend
cd backend
uvicorn app.main:app --reload

# Terminal 4: Start Frontend
cd frontend
npm install
npm run dev
```

### 4. Test Authentication Flow

1. **Sign Up**: Visit http://localhost:3000/auth/signup
   - Try weak passwords to see entropy validation
   - Use a strong password (e.g., `MyStr0ng!P@ssw0rd123`)

2. **Sign In**: Visit http://localhost:3000/auth/signin
   - Test rate limiting by failing 5+ times
   - Successfully sign in

3. **MFA Setup**: After first login
   - Install Google Authenticator on your phone
   - Scan QR code or enter manual key
   - Save backup codes securely

4. **Password Reset**: Click "Forgot Password"
   - Check email for reset link
   - Test password entropy on reset page

## 🔧 Troubleshooting

### Common Issues:

1. **"Cannot connect to database"**
   ```bash
   # Check PostgreSQL is running
   sudo service postgresql status
   
   # Check connection
   psql -U petpals_user -d petpals_db
   ```

2. **"Redis connection failed"**
   ```bash
   # Check Redis is running
   redis-cli ping
   # Should return: PONG
   ```

3. **"Email not sending"**
   - Enable 2-factor authentication on Gmail
   - Generate app-specific password
   - Use that password in SMTP_PASSWORD

4. **"SMS not sending"**
   - Verify Twilio credentials
   - Check phone number format (+country_code)
   - Ensure Twilio account has credits

### Debug Mode

Enable detailed logging:
```python
# In backend/main.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

Check frontend console:
```javascript
// In frontend, open browser console
localStorage.setItem('debug', 'true');
```

## 🧪 Testing with Postman

### 1. Sign Up
```http
POST http://localhost:8000/api/v1/auth/signup
Content-Type: application/json

{
  "email": "test@example.com",
  "name": "Test User",
  "password": "MyStr0ng!P@ssw0rd123",
  "role": "buyer"
}
```

### 2. Sign In
```http
POST http://localhost:8000/api/v1/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "MyStr0ng!P@ssw0rd123"
}
```

### 3. Get Current User
```http
GET http://localhost:8000/api/v1/users/me
Authorization: Bearer {access_token}
```

## 📝 Configuration Options

### Password Entropy Requirements

Modify in `backend/app/core/security.py`:
```python
# Change minimum entropy (default: 50 bits)
MIN_PASSWORD_ENTROPY = 50

# Adjust character requirements
PASSWORD_MIN_LENGTH = 8
REQUIRE_UPPERCASE = True
REQUIRE_LOWERCASE = True
REQUIRE_NUMBERS = True
REQUIRE_SPECIAL = False  # Make optional
```

### Token Expiration

Modify in `.env`:
```bash
# Shorter for development
ACCESS_TOKEN_EXPIRE_MINUTES=5

# Longer for production
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

### MFA Settings

Modify in `backend/app/core/security.py`:
```python
# OTP validity window (default: 1 = ±30 seconds)
OTP_VALID_WINDOW = 2  # ±60 seconds

# Backup codes count
BACKUP_CODES_COUNT = 10
```

## 🚀 Production Checklist

- [ ] Change SECRET_KEY to strong random value
- [ ] Enable HTTPS (required for secure cookies)
- [ ] Set secure database password
- [ ] Configure production email service
- [ ] Set up SMS credits in Twilio
- [ ] Enable rate limiting on nginx/cloudflare
- [ ] Set up monitoring (Sentry, DataDog)
- [ ] Configure backup strategy
- [ ] Test password reset flow
- [ ] Verify MFA works correctly
- [ ] Load test authentication endpoints

## 📚 Additional Resources

- [FastAPI Security Guide](https://fastapi.tiangolo.com/tutorial/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [Password Entropy Calculator](https://www.omnicalculator.com/other/password-entropy)

---

**Need Help?** Check the logs first:
- Backend: `docker-compose logs backend`
- Frontend: Browser console (F12)
- Database: `docker-compose logs postgres`