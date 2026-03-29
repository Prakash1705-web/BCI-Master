# 🔐 BCI WebAuthn Authentication Backend

A production-ready Node.js + Express.js + MongoDB backend system implementing secure WebAuthn (biometric authentication) with network-centric access control.

## 📋 Features

### 🔑 WebAuthn Authentication
- **Passwordless Authentication**: Using biometric (fingerprint/face) or security keys
- **Registration Flow**: Secure device registration with credential storage
- **Authentication Flow**: Biometric/key-based login with signature verification
- **Multi-Device Support**: Users can register multiple authenticators
- **Replay Attack Prevention**: Challenge-response mechanism with counter validation

### 🌐 Network-Centric Security
- **IP Whitelisting**: Users can whitelist specific IPs for access
- **Onsite Access Control**: Restrict access to office network IP ranges only
- **Client IP Detection**: Extract real IP from proxies (X-Forwarded-For, etc.)
- **Login IP Tracking**: Record and monitor login IPs
- **Account Lockout**: Automatic lockout after 5 failed attempts (30 min)

### 🛡️ Security Features
- **JWT Tokens**: Session management with JWT
- **CORS Protection**: Configurable cross-origin requests
- **Input Validation**: Express-validator for all inputs
- **Error Handling**: Structured error responses with codes
- **Environment Config**: Sensitive data in .env files
- **Password-less**: No passwords to store/leak

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud - MongoDB Atlas)
- npm or yarn

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Create `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Update `.env` with your configuration:

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017/bci-auth

# JWT
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRY=7d

# Server
PORT=5000
NODE_ENV=development

# WebAuthn
RP_ID=localhost          # Relying Party ID (your domain)
RP_NAME=BCI Auth        # Display name
ORIGIN=http://localhost:3000

# Network Configuration (Office IP Range)
OFFICE_IP_RANGE_START=192.168.1.0
OFFICE_IP_RANGE_END=192.168.1.255

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

### 3. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Make sure MongoDB is running
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Create free account at [mongodb.com](https://www.mongodb.com)
2. Create cluster
3. Get connection string
4. Update MONGO_URI in .env

### 4. Start Server

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

Server runs at `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### 1. Get Registration Options
**Step 1 of Registration**

```http
POST /auth/register-options
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Registration options generated",
  "data": {
    "options": {
      "challenge": "base64url_encoded_challenge",
      "rp": { "name": "BCI Auth", "id": "localhost" },
      "user": { "id": "base64_user_id", "name": "user@example.com", "displayName": "John Doe" },
      "pubKeyCredParams": [...],
      "timeout": 60000,
      "attestation": "direct",
      "authenticatorSelection": {...}
    },
    "userID": "6556f1234567890abcdef123"
  }
}
```

#### 2. Verify Registration
**Step 2 of Registration - After user completes biometric**

```http
POST /auth/register-verify
Content-Type: application/json

{
  "userID": "6556f1234567890abcdef123",
  "deviceName": "My iPhone",
  "registrationResponse": {
    "id": "base64url_credential_id",
    "rawId": "AEHwp65...",
    "response": {
      "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRl...",
      "attestationObject": "o2NmbXRmcGFja2VkZ2F0dFN0bXSjY2FsZy..."
    },
    "type": "public-key"
  }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "6556f1234567890abcdef123",
      "name": "John Doe",
      "email": "user@example.com",
      "role": "user",
      "devicesCount": 1,
      "allowedIPsCount": 0
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 3. Get Login Options
**Step 1 of Login**

```http
POST /auth/login-options
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login options generated",
  "data": {
    "options": {
      "challenge": "base64url_challenge",
      "timeout": 60000,
      "rpId": "localhost",
      "allowCredentials": [
        {
          "id": "base64url_credential_id",
          "type": "public-key",
          "transports": ["internal", "usb"]
        }
      ],
      "userVerification": "preferred"
    },
    "clientIP": "192.168.1.100"
  }
}
```

#### 4. Verify Login
**Step 2 of Login - After user completes biometric**

```http
POST /auth/login-verify
Content-Type: application/json

{
  "email": "user@example.com",
  "authenticationResponse": {
    "id": "base64url_credential_id",
    "rawId": "AEHwp65...",
    "response": {
      "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uZ2V0I...",
      "authenticatorData": "SZYN5OtPijVXUETgTvxQAAA...",
      "signature": "MEUCIQDZgVL5..."
    },
    "type": "public-key"
  }
}
```

**Response** (Network Security Check):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "6556f1234567890abcdef123",
      "name": "John Doe",
      "email": "user@example.com",
      "lastLoginIP": "192.168.1.100"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "clientIP": "192.168.1.100"
  }
}
```

**Error - IP Not Whitelisted**:
```json
{
  "success": false,
  "error": {
    "message": "Your IP (125.45.67.89) is not whitelisted",
    "code": "IP_NOT_WHITELISTED",
    "statusCode": 403
  }
}
```

**Error - Remote Access Denied**:
```json
{
  "success": false,
  "error": {
    "message": "This account requires access from the office network only",
    "code": "REMOTE_ACCESS_DENIED",
    "statusCode": 403
  }
}
```

### User Endpoints

#### Get User Profile
```http
GET /user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response:
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {...},
    "devices": [
      {
        "id": "device_id",
        "deviceName": "My iPhone",
        "registeredAt": "2024-01-15T10:30:00Z",
        "lastUsed": "2024-01-20T14:22:00Z",
        "transports": ["internal"]
      }
    ],
    "allowedIPs": [
      {
        "ip": "192.168.1.100",
        "label": "Office",
        "addedAt": "2024-01-10T09:00:00Z"
      }
    ]
  }
}
```

#### Add Whitelisted IP
```http
POST /user/add-ip
Authorization: Bearer <token>
Content-Type: application/json

{
  "ip": "205.67.89.123",
  "label": "Home Office"
}

Response:
{
  "success": true,
  "message": "IP whitelisted successfully",
  "data": {
    "allowedIPs": [
      { "ip": "192.168.1.100", "label": "Office" },
      { "ip": "205.67.89.123", "label": "Home Office" }
    ]
  }
}
```

#### Remove Whitelisted IP
```http
DELETE /user/remove-ip
Authorization: Bearer <token>
Content-Type: application/json

{
  "ip": "205.67.89.123"
}
```

#### Get Allowed IPs
```http
GET /user/allowed-ips
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "allowedIPs": [...],
    "totalIPs": 2
  }
}
```

#### Get Current IP
```http
GET /user/current-ip
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "currentIP": "192.168.1.100"
  }
}
```

#### Enable Onsite-Only Access
```http
POST /user/enable-onsite-access
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Onsite-only access enabled",
  "data": {
    "requireOnsiteAccess": true
  }
}
```

#### Get Registered Devices
```http
GET /user/devices
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "devices": [...],
    "totalDevices": 2
  }
}
```

## 🔐 Network Security Logic

### IP Whitelisting Flow
```
1. User logs in with biometric
2. System extracts client IP from request headers
   - Checks X-Forwarded-For (proxy)
   - Checks X-Real-IP
   - Falls back to connection.remoteAddress
3. System fetches user's allowedIPs list from database
4. If allowedIPs is NOT empty:
   - IP must be in the list
   - If not → Access Denied (403)
5. If allowedIPs is empty:
   - All IPs allowed (no restriction)
```

### Onsite Access Control Flow
```
1. During login, check if user.requireOnsiteAccess = true
2. If true:
   - Extract client IP
   - Check if IP is in office range (OFFICE_IP_RANGE_START - OFFICE_IP_RANGE_END)
   - If NOT → Access Denied (403)
3. If false:
   - Access allowed from anywhere
```

### Account Lockout Logic
```
1. Failed login attempt → loginAttempts++
2. After 5 failed attempts:
   - Set lockoutUntil = now + 30 minutes
   - Reject all login attempts
3. After 30 minutes:
   - Lockout expires automatically
   - loginAttempts reset to 0
```

## 📊 Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  role: String (admin/user/manager),
  devices: [
    {
      id: ObjectId,
      credentialID: Buffer,
      credentialPublicKey: Buffer,
      counter: Number,
      transports: [String],
      deviceName: String,
      registeredAt: Date,
      lastUsed: Date
    }
  ],
  allowedIPs: [
    {
      ip: String,
      label: String,
      addedAt: Date
    }
  ],
  lastLoginIP: String,
  lastLoginAt: Date,
  loginAttempts: Number,
  lockoutUntil: Date,
  requireOnsiteAccess: Boolean,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

### Using cURL

```bash
# Health check
curl http://localhost:5000/health

# Get registration options
curl -X POST http://localhost:5000/api/auth/register-options \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'

# Get your current IP
curl -X GET http://localhost:5000/api/user/current-ip \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

1. Import requests from [sample-requests.md](./sample-requests.md)
2. Set environment variables
3. Run the request flow

## 🐛 Troubleshooting

### "Cannot find module 'mongoose'"
```bash
npm install mongoose
```

### "EADDRINUSE: address already in use :::5000"
- Change PORT in .env or kill process on port 5000
```bash
lsof -ti:5000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5000   # Windows
```

### "MongooseError: Cannot connect to MongoDB"
- Ensure MongoDB is running
- Check MONGO_URI in .env
- For MongoDB Atlas, ensure IP is whitelisted

### "JWT token expired"
- Request a new token by logging in again
- Adjust JWT_EXPIRY in .env if needed

### "IP Whitelisting not working"
- Check user.allowedIPs is not empty
- Verify IP format: X.X.X.X
- Get current IP from `/api/user/current-ip` endpoint

## 📝 Production Checklist

- [ ] Generate secure JWT_SECRET (32+ chars)
- [ ] Update RP_ID to your actual domain
- [ ] Update CORS_ORIGIN to production URL
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas or secure MongoDB instance
- [ ] Configure office IP range correctly
- [ ] Enable HTTPS/TLS
- [ ] Setup logging and monitoring
- [ ] Setup database backups
- [ ] Review error handling
- [ ] Test all security scenarios

## 📖 References

- [WebAuthn Spec](https://www.w3.org/TR/webauthn-2/)
- [@simplewebauthn/server](https://simplewebauthn.dev/)
- [Express Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)

## 📄 License

MIT License

---

**Built with ❤️ for secure authentication**
