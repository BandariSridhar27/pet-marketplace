# 🔐 Authentication Flow Documentation

## Overview

PetPals implements a comprehensive authentication system with the following features:
- **Password Entropy Validation** - Real-time password strength analysis
- **Multi-Factor Authentication (MFA)** - Support for TOTP authenticator apps
- **JWT-based Authentication** - Access and refresh tokens
- **Role-based Access Control** - Different permissions for buyers, breeders, sellers
- **Rate Limiting** - Protection against brute force attacks
- **Secure Password Reset** - Token-based password recovery

## 🚀 Authentication Flow

### 1. Sign Up Flow

```mermaid
graph TD
    A[User enters details] --> B{Password Entropy Check}
    B -->|< 50 bits| C[Show weak password error]
    B -->|>= 50 bits| D[Create account]
    D --> E[Send verification email]
    E --> F[Redirect to sign in]
    F --> G[User signs in]
    G --> H[Prompt MFA setup]
```

**Implementation:**
- **Frontend**: `/app/auth/signup/page.tsx`
- **Backend**: `/app/api/v1/auth.py` - `signup` endpoint
- **Password Validation**: Real-time entropy calculation with visual feedback

### 2. Sign In Flow

```mermaid
graph TD
    A[User enters credentials] --> B[Validate credentials]
    B -->|Invalid| C[Show error]
    B -->|Valid| D{MFA Enabled?}
    D -->|No| E[Issue tokens]
    D -->|Yes| F[Request MFA code]
    F --> G[Verify OTP]
    G -->|Invalid| H[Show error]
    G -->|Valid| E[Issue tokens]
    E --> I[Redirect to dashboard]
```

**Implementation:**
- **Frontend**: `/app/auth/signin/page.tsx`
- **Backend**: `/app/api/v1/auth.py` - `login` and `verify_mfa` endpoints
- **Rate Limiting**: Max 5 login attempts per 15 minutes

### 3. MFA Setup Flow

```mermaid
graph TD
    A[First login after signup] --> B[Show MFA setup]
    B --> C[Generate QR code & backup codes]
    C --> D[User scans QR with authenticator]
    D --> E[User enters verification code]
    E --> F{Code valid?}
    F -->|No| G[Show error]
    F -->|Yes| H[Enable MFA]
    H --> I[Save backup codes]
```

**Implementation:**
- **Frontend**: `/app/auth/mfa-setup/page.tsx`
- **Backend**: `/app/api/v1/auth.py` - `enable_mfa` and `confirm_mfa` endpoints
- **Security**: 10 backup codes generated, TOTP with 30-second window

### 4. Password Reset Flow

```mermaid
graph TD
    A[User requests reset] --> B[Send reset email]
    B --> C[User clicks reset link]
    C --> D[Show reset form]
    D --> E{Password Entropy Check}
    E -->|< 50 bits| F[Show weak password error]
    E -->|>= 50 bits| G[Update password]
    G --> H[Redirect to sign in]
```

**Implementation:**
- **Frontend**: `/app/auth/reset-password/[token]/page.tsx`
- **Backend**: `/app/api/v1/auth.py` - `request_password_reset` and `reset_password` endpoints
- **Security**: 1-hour token expiry, entropy validation

## 🛡️ Password Entropy Calculation

The system calculates password entropy using the formula:
```
Entropy = log2(charset^length) * length_bonus
```

### Character Set Values:
- Lowercase letters: +26
- Uppercase letters: +26
- Numbers: +10
- Special characters: +32

### Strength Levels:
- **Very Weak**: < 25 bits (❌ Rejected)
- **Weak**: 25-50 bits (❌ Rejected)
- **Fair**: 50-75 bits (✅ Accepted)
- **Good**: 75-100 bits (✅ Accepted)
- **Excellent**: > 100 bits (✅ Accepted)

### Real-time Feedback:
- Visual progress bar
- Color-coded strength indicator
- Specific improvement suggestions
- Character requirement checklist

## 🔑 JWT Token Management

### Access Token:
- **Expiry**: 30 minutes
- **Contains**: user_id, email, role
- **Usage**: API authentication

### Refresh Token:
- **Expiry**: 7 days
- **Contains**: user_id
- **Usage**: Obtain new access token

### Token Storage:
- **Frontend**: HTTP-only cookies via js-cookie
- **Auto-refresh**: Interceptor handles token refresh

## 🚪 Protected Routes

### Frontend Protection:
```typescript
// Using AuthGuard component
<AuthGuard requireAuth={true} requireRole={['breeder']}>
  <BreederDashboard />
</AuthGuard>
```

### Backend Protection:
```python
# Using dependency injection
@router.get("/protected")
async def protected_route(
    current_user: User = Depends(get_current_user)
):
    return {"user": current_user}
```

## 📧 Email Templates

### Available Templates:
1. **Account Verification** - Sent after signup
2. **Password Reset** - Contains reset link
3. **MFA Enabled** - Confirmation of 2FA activation
4. **Order Confirmation** - After successful purchase

## 📱 SMS Integration

### OTP Delivery:
- 6-digit codes via Twilio
- 5-minute expiry
- Resend after 30 seconds

### Notifications:
- Order confirmations
- Delivery updates
- Payment reminders

## 🔒 Security Best Practices

### Implemented:
1. **HTTPS Only** - Enforced in production
2. **CSRF Protection** - Token validation
3. **Rate Limiting** - Prevent brute force
4. **Input Validation** - Pydantic schemas
5. **SQL Injection Prevention** - ORM usage
6. **XSS Protection** - React's built-in escaping
7. **Password Hashing** - Bcrypt with salt
8. **Token Blacklisting** - Logout invalidation

### Password Requirements:
- Minimum 8 characters
- Must include uppercase, lowercase, numbers
- Special characters recommended
- No common patterns (123, abc, password)
- Minimum 50 bits entropy

## 🧪 Testing Authentication

### Test Credentials:
```javascript
// Buyer account
email: "buyer@example.com"
password: "Test@123456"

// Breeder account
email: "breeder@example.com"
password: "Breeder@123456"
```

### Test MFA:
```javascript
// Use Google Authenticator or Authy
// Manual entry code: JBSWY3DPEHPK3PXP
```

## 🚦 API Endpoints

### Authentication:
- `POST /api/v1/auth/signup` - Create account
- `POST /api/v1/auth/login` - Sign in
- `POST /api/v1/auth/mfa/verify` - Verify MFA code
- `POST /api/v1/auth/mfa/enable` - Enable MFA
- `POST /api/v1/auth/mfa/confirm` - Confirm MFA setup
- `POST /api/v1/auth/refresh` - Refresh tokens
- `POST /api/v1/auth/logout` - Sign out
- `POST /api/v1/auth/password/reset-request` - Request reset
- `POST /api/v1/auth/password/reset/{token}` - Reset password

### User Management:
- `GET /api/v1/users/me` - Get current user
- `PUT /api/v1/users/me` - Update profile
- `POST /api/v1/users/avatar` - Upload avatar

## 🎯 Next Steps

1. **Implement OAuth** - Google, Facebook login
2. **Add Biometric Auth** - Fingerprint/Face ID for mobile
3. **Session Management** - View active sessions
4. **Security Keys** - WebAuthn support
5. **Password History** - Prevent reuse
6. **Account Recovery** - Alternative methods

---

**Note**: Always use HTTPS in production and keep dependencies updated for security patches.