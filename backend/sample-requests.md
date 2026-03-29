# 📝 Sample API Requests

Complete examples of all API endpoints with request/response payloads.

## 🔑 Authentication Flow

### 1️⃣ Registration: Get Options

**Request:**
```http
POST http://localhost:5000/api/auth/register-options
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration options generated",
  "data": {
    "options": {
      "challenge": "SomeBase64URL_GeneratedChallenge",
      "rp": {
        "name": "BCI Authentication System",
        "id": "localhost"
      },
      "user": {
        "id": "NjU1NmYxMjM0NTY3ODkwYWJjZGVmMTIz",
        "name": "john.doe@example.com",
        "displayName": "John Doe"
      },
      "pubKeyCredParams": [
        { "alg": -7, "type": "public-key" },
        { "alg": -257, "type": "public-key" }
      ],
      "timeout": 60000,
      "attestation": "direct",
      "authenticatorSelection": {
        "authenticatorAttachment": "cross-platform",
        "residentKey": "preferred",
        "userVerification": "preferred"
      },
      "extensions": {
        "credProps": true
      },
      "hints": ["security-key", "client-device", "hybrid"]
    },
    "userID": "6556f1234567890abcdef123"
  }
}
```

### 2️⃣ Registration: Verify Response

**Request:**
```http
POST http://localhost:5000/api/auth/register-verify
Content-Type: application/json

{
  "userID": "6556f1234567890abcdef123",
  "deviceName": "iPhone 15 Pro",
  "registrationResponse": {
    "id": "AEHwp65..." ,
    "rawId": "AEHwp65...",
    "response": {
      "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwgImNoYWxsZW5nZSI6IlNvbWVCYXNlNjRVUkw...",
      "attestationObject": "o2NmbXRmcGFja2VkZ2F0dFN0bXSjY2FsZyZjc2lnWDhNRVFDSUZMTXZudVBsNU9Za..."
    },
    "type": "public-key",
    "transports": ["internal"]
  }
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "6556f1234567890abcdef123",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "isEmailVerified": true,
      "devicesCount": 1,
      "allowedIPsCount": 0,
      "lastLoginIP": null,
      "lastLoginAt": null,
      "requireOnsiteAccess": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOiI2NTU2ZjEyMzQ1Njc4OTBhYmNkZWYxMjMiLCJlbWFpbCI6ImpvaG4uZG9lQGV4YW1wbGUuY29tIiwicm9sZSI6InVzZXIiLCJpYXQiOjE2OTcwNDI2MzN9.A_valid_jwt_signature_here"
  }
}
```

---

## 🔑 Login Flow

### 1️⃣ Login: Get Options

**Request:**
```http
POST http://localhost:5000/api/auth/login-options
Content-Type: application/json

{
  "email": "john.doe@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login options generated",
  "data": {
    "options": {
      "challenge": "NewBase64URL_GeneratedChallenge",
      "timeout": 60000,
      "rpId": "localhost",
      "allowCredentials": [
        {
          "id": "AEHwp65...",
          "type": "public-key",
          "transports": ["internal"]
        }
      ],
      "userVerification": "preferred"
    },
    "clientIP": "192.168.1.100"
  }
}
```

### 2️⃣ Login: Verify Response

**Request:**
```http
POST http://localhost:5000/api/auth/login-verify
Content-Type: application/json

{
  "email": "john.doe@example.com",
  "authenticationResponse": {
    "id": "AEHwp65...",
    "rawId": "AEHwp65...",
    "response": {
      "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uZ2V0IiwiY2hhbGxlbmdlIjoiTmV3QmFzZTY0VVJ...",
      "authenticatorData": "SZYNOtPujUQp0CCAFbAvs...",
      "signature": "MEUCIQDZgVL5p...",
      "userHandle": null
    },
    "type": "public-key",
    "transports": ["internal"]
  }
}
```

**Success Response (All IP checks passed):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "6556f1234567890abcdef123",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "isEmailVerified": true,
      "devicesCount": 1,
      "allowedIPsCount": 2,
      "lastLoginIP": "192.168.1.100",
      "lastLoginAt": "2024-01-20T14:22:15.000Z",
      "requireOnsiteAccess": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "clientIP": "192.168.1.100"
  }
}
```

**Error Response - IP Not Whitelisted:**
```json
{
  "success": false,
  "error": {
    "message": "Your IP (125.45.67.89) is not whitelisted. Please contact administrator.",
    "code": "IP_NOT_WHITELISTED",
    "statusCode": 403,
    "timestamp": "2024-01-20T14:25:30.123Z"
  }
}
```

**Error Response - Onsite Access Required:**
```json
{
  "success": false,
  "error": {
    "message": "This account requires access from the office network only",
    "code": "REMOTE_ACCESS_DENIED",
    "statusCode": 403,
    "timestamp": "2024-01-20T14:26:45.567Z"
  }
}
```

**Error Response - Account Locked:**
```json
{
  "success": false,
  "error": {
    "message": "Account temporarily locked due to too many failed attempts",
    "code": "UNAUTHORIZED",
    "statusCode": 403,
    "timestamp": "2024-01-20T14:27:00.890Z"
  }
}
```

---

## 👤 User Profile & Management

### Get User Profile

**Request:**
```http
GET http://localhost:5000/api/user/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "6556f1234567890abcdef123",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "isEmailVerified": true,
      "devicesCount": 2,
      "allowedIPsCount": 3,
      "lastLoginIP": "192.168.1.100",
      "lastLoginAt": "2024-01-20T14:22:15.000Z",
      "requireOnsiteAccess": false
    },
    "devices": [
      {
        "id": "device_id_1",
        "deviceName": "iPhone 15 Pro",
        "registeredAt": "2024-01-15T10:30:00.000Z",
        "lastUsed": "2024-01-20T14:22:00.000Z",
        "transports": ["internal"],
        "isBackupEligible": true,
        "isBackupAuthenticated": false
      },
      {
        "id": "device_id_2",
        "deviceName": "YubiKey 5 NFC",
        "registeredAt": "2024-01-18T11:00:00.000Z",
        "lastUsed": "2024-01-19T09:15:00.000Z",
        "transports": ["usb", "nfc"],
        "isBackupEligible": false,
        "isBackupAuthenticated": false
      }
    ],
    "allowedIPs": [
      {
        "ip": "192.168.1.100",
        "label": "Office - Main",
        "addedAt": "2024-01-10T09:00:00.000Z"
      },
      {
        "ip": "192.168.1.150",
        "label": "Office - Meeting Room",
        "addedAt": "2024-01-12T14:30:00.000Z"
      },
      {
        "ip": "205.67.89.123",
        "label": "Home WiFi",
        "addedAt": "2024-01-14T18:45:00.000Z"
      }
    ]
  }
}
```

---

## 🌐 IP Management

### Get Current Client IP

**Request:**
```http
GET http://localhost:5000/api/user/current-ip
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Current IP retrieved",
  "data": {
    "currentIP": "192.168.1.100"
  }
}
```

### Add Whitelisted IP

**Request:**
```http
POST http://localhost:5000/api/user/add-ip
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "ip": "203.45.67.89",
  "label": "Home VPN"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "IP whitelisted successfully",
  "data": {
    "allowedIPs": [
      {
        "ip": "192.168.1.100",
        "label": "Office - Main",
        "addedAt": "2024-01-10T09:00:00.000Z"
      },
      {
        "ip": "192.168.1.150",
        "label": "Office - Meeting Room",
        "addedAt": "2024-01-12T14:30:00.000Z"
      },
      {
        "ip": "205.67.89.123",
        "label": "Home WiFi",
        "addedAt": "2024-01-14T18:45:00.000Z"
      },
      {
        "ip": "203.45.67.89",
        "label": "Home VPN",
        "addedAt": "2024-01-20T14:30:00.000Z"
      }
    ]
  }
}
```

**Error Response - IP Already Whitelisted:**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": "INVALID_INPUT",
    "statusCode": 400,
    "timestamp": "2024-01-20T14:31:15.234Z"
  }
}
```

### Get All Whitelisted IPs

**Request:**
```http
GET http://localhost:5000/api/user/allowed-ips
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Allowed IPs retrieved",
  "data": {
    "allowedIPs": [
      {
        "ip": "192.168.1.100",
        "label": "Office - Main",
        "addedAt": "2024-01-10T09:00:00.000Z"
      },
      {
        "ip": "192.168.1.150",
        "label": "Office - Meeting Room",
        "addedAt": "2024-01-12T14:30:00.000Z"
      },
      {
        "ip": "205.67.89.123",
        "label": "Home WiFi",
        "addedAt": "2024-01-14T18:45:00.000Z"
      }
    ],
    "totalIPs": 3
  }
}
```

### Remove Whitelisted IP

**Request:**
```http
DELETE http://localhost:5000/api/user/remove-ip
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "ip": "205.67.89.123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "IP removed successfully",
  "data": {
    "allowedIPs": [
      {
        "ip": "192.168.1.100",
        "label": "Office - Main",
        "addedAt": "2024-01-10T09:00:00.000Z"
      },
      {
        "ip": "192.168.1.150",
        "label": "Office - Meeting Room",
        "addedAt": "2024-01-12T14:30:00.000Z"
      }
    ]
  }
}
```

---

## 🏢 Access Control

### Enable Onsite-Only Access

**Request:**
```http
POST http://localhost:5000/api/user/enable-onsite-access
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Onsite-only access enabled",
  "data": {
    "requireOnsiteAccess": true
  }
}
```

### Disable Onsite-Only Access

**Request:**
```http
POST http://localhost:5000/api/user/disable-onsite-access
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Onsite-only access disabled",
  "data": {
    "requireOnsiteAccess": false
  }
}
```

---

## 🔐 Device Management

### Get Registered Devices

**Request:**
```http
GET http://localhost:5000/api/user/devices
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Devices retrieved",
  "data": {
    "devices": [
      {
        "id": "device_id_1",
        "deviceName": "iPhone 15 Pro",
        "registeredAt": "2024-01-15T10:30:00.000Z",
        "lastUsed": "2024-01-20T14:22:00.000Z",
        "transports": ["internal"],
        "isBackupEligible": true,
        "isBackupAuthenticated": false
      },
      {
        "id": "device_id_2",
        "deviceName": "YubiKey 5 NFC",
        "registeredAt": "2024-01-18T11:00:00.000Z",
        "lastUsed": "2024-01-19T09:15:00.000Z",
        "transports": ["usb", "nfc"],
        "isBackupEligible": false,
        "isBackupAuthenticated": false
      },
      {
        "id": "device_id_3",
        "deviceName": "Windows Hello",
        "registeredAt": "2024-01-19T15:45:00.000Z",
        "lastUsed": "2024-01-20T08:30:00.000Z",
        "transports": ["internal"],
        "isBackupEligible": false,
        "isBackupAuthenticated": true
      }
    ],
    "totalDevices": 3
  }
}
```

### Logout

**Request:**
```http
POST http://localhost:5000/api/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {}
}
```

---

## ❌ Common Error Responses

### Unauthorized - Missing Token

**Request:**
```http
GET http://localhost:5000/api/user/profile
```

**Response:**
```json
{
  "success": false,
  "error": {
    "message": "Not authorized to access this route",
    "code": "UNAUTHORIZED",
    "statusCode": 401,
    "timestamp": "2024-01-20T14:35:00.567Z"
  }
}
```

### Invalid Token

**Request:**
```http
GET http://localhost:5000/api/user/profile
Authorization: Bearer invalid_token_here
```

**Response:**
```json
{
  "success": false,
  "error": {
    "message": "Not authorized to access this route",
    "code": "UNAUTHORIZED",
    "statusCode": 401,
    "timestamp": "2024-01-20T14:36:00.890Z"
  }
}
```

### Validation Error

**Request:**
```http
POST http://localhost:5000/api/user/add-ip
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "ip": "invalid-ip-format",
  "label": "Test"
}
```

**Response:**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "code": "INVALID_INPUT",
    "statusCode": 400,
    "timestamp": "2024-01-20T14:37:15.123Z"
  }
}
```

### User Not Found

**Request:**
```http
POST http://localhost:5000/api/auth/login-options
Content-Type: application/json

{
  "email": "nonexistent@example.com"
}
```

**Response:**
```json
{
  "success": false,
  "error": {
    "message": "Invalid email or no registered devices",
    "code": "INVALID_INPUT",
    "statusCode": 400,
    "timestamp": "2024-01-20T14:38:20.456Z"
  }
}
```

---

## 📚 cURL Command Examples

### Get Registration Options
```bash
curl -X POST http://localhost:5000/api/auth/register-options \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "name": "John Doe"
  }'
```

### Get Login Options
```bash
curl -X POST http://localhost:5000/api/auth/login-options \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com"
  }'
```

### Get User Profile
```bash
curl -X GET http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Add IP
```bash
curl -X POST http://localhost:5000/api/user/add-ip \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ip": "192.168.1.100",
    "label": "Office"
  }'
```

### Get Current IP
```bash
curl -X GET http://localhost:5000/api/user/current-ip \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📊 Network Security Scenarios

### Scenario 1: User with whitelisted IPs
```
✅ User has allowed_ips: [192.168.1.100, 192.168.1.150]
✅ Login from 192.168.1.100 → SUCCESS
❌ Login from 125.45.67.89 → DENIED (IP_NOT_WHITELISTED)
```

### Scenario 2: User with onsite-only access
```
✅ requireOnsiteAccess = true
✅ Office IP range: 192.168.1.0 - 192.168.1.255
✅ Login from 192.168.1.100 → SUCCESS
❌ Login from 125.45.67.89 → DENIED (REMOTE_ACCESS_DENIED)
```

### Scenario 3: Empty allowedIPs (no restriction)
```
✅ allowed_ips: []
✅ Login from any IP → SUCCESS
```

### Scenario 4: Account lockout
```
❌ 5 failed login attempts
🔒 Account locked for 30 minutes
❌ All login attempts rejected
✅ After 30 minutes → Can login again
```

---

**Last Updated:** January 2024
