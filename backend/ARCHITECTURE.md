# 🏗️ Backend Architecture

## Project Structure

```
backend/
├── config/
│   └── database.js                    # MongoDB connection
│
├── models/
│   └── User.js                        # User schema and methods
│
├── controllers/
│   ├── authController.js              # WebAuthn registration/login
│   └── userController.js              # User profile and IP management
│
├── routes/
│   ├── authRoutes.js                  # Auth endpoints
│   └── userRoutes.js                  # User endpoints
│
├── middlewares/
│   ├── authMiddleware.js              # JWT verification
│   ├── ipWhitelistMiddleware.js       # IP validation
│   └── validationMiddleware.js        # Input validation
│
├── services/
│   └── webauthnService.js             # WebAuthn operations
│
├── utils/
│   ├── errorHandler.js                # Error classes
│   ├── ipValidator.js                 # IP utilities
│   └── constants.js                   # Constants
│
├── .env                               # Configuration (git ignored)
├── .env.example                       # Configuration template
├── .gitignore                         # Git ignore rules
├── package.json                       # Dependencies
├── app.js                             # Express app setup
├── server.js                          # Server entry point
├── README.md                          # Full documentation
├── SETUP.md                           # Quick setup guide
├── ARCHITECTURE.md                    # This file
└── sample-requests.md                 # API request examples
```

---

## Request/Response Flow

### Authentication Flow (WebAuthn Registration)

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT (Browser with WebAuthn)                          │
└─────────────────────────────────────────────────────────┘
              │
              │ 1. POST /auth/register-options
              │    { email, name }
              ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER: authController.getRegistrationOptions()         │
│  • Create user in DB                                    │
│  • Generate WebAuthn challenge                          │
│  • Store challenge with user                            │
│  • Return registration options                          │
└─────────────────────────────────────────────────────────┘
              │
              │ 2. Returns: options + userID
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ CLIENT: WebAuthn API                                    │
│  navigator.credentials.create(options)                  │
│  • User performs biometric (fingerprint/face)           │
│  • Device generates keypair                             │
│  • Returns credentialID + signature                     │
└─────────────────────────────────────────────────────────┘
              │
              │ 3. POST /auth/register-verify
              │    { userID, registrationResponse }
              ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER: authController.verifyRegistration()             │
│  • Call webauthnService.verifyRegistration()            │
│  • Verify signature using challenge                     │
│  • Store credential public key on user                  │
│  • Return JWT token                                     │
└─────────────────────────────────────────────────────────┘
              │
              │ 4. Returns: token + user profile
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ CLIENT: Stores JWT in localStorage                      │
└─────────────────────────────────────────────────────────┘
```

### Authentication Flow (WebAuthn Login)

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT: WebAuthn Login                                  │
└─────────────────────────────────────────────────────────┘
              │
              │ 1. POST /auth/login-options
              │    { email }
              ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER: authController.getLoginOptions()                │
│  • Find user by email                                   │
│  • Generate new challenge                               │
│  • Get user's registered devices                        │
│  • Return options + challenge                           │
└─────────────────────────────────────────────────────────┘
              │
              │ 2. Returns: options + device list
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ CLIENT: WebAuthn API                                    │
│  navigator.credentials.get(options)                     │
│  • User performs biometric                              │
│  • Device signs challenge with private key              │
│  • Returns signature + authenticatorData                │
└─────────────────────────────────────────────────────────┘
              │
              │ 3. POST /auth/login-verify
              │    { email, authenticationResponse }
              ▼
┌─────────────────────────────────────────────────────────┐
│ SERVER: authController.verifyLogin()                    │
│  • Find user + device                                   │
│  • webauthnService.verifyAuthentication()               │
│  • Verify signature using stored public key             │
│  • Check credential counter (anti-cloning)              │
├─────────────────────────────────────────────────────────┤
│ NETWORK SECURITY CHECKS:                                │
│  ✓ Extract client IP (with proxy support)               │
│  ✓ If user.allowedIPs not empty:                        │
│    → Check if client IP is whitelisted                  │
│    → Deny if not in allowedIPs                          │
│  ✓ If user.requireOnsiteAccess:                         │
│    → Check if IP in office range                        │
│    → Deny remote access                                 │
│  ✓ Check account lockout (5 attempts = 30 min lock)     │
├─────────────────────────────────────────────────────────┤
│  • Record successful login (lastLoginIP, lastLoginAt)   │
│  • Update device counter                                │
│  • Generate JWT token                                   │
│  • Return token + user profile                          │
└─────────────────────────────────────────────────────────┘
              │
              │ 4. Returns: token + clientIP
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ CLIENT: Authenticated User                              │
│  • Stores JWT in localStorage                           │
│  • Use JWT in Authorization header for requests         │
└─────────────────────────────────────────────────────────┘
```

### Protected Route Flow

```
┌─────────────────────────────────────────────────────────┐
│ CLIENT: GET /api/user/profile                           │
│  Authorization: Bearer eyJhbGc...                       │
└─────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ MIDDLEWARE: protect (authMiddleware.js)                 │
│  • Extract JWT from Authorization header                │
│  • Verify JWT signature using JWT_SECRET                │
│  • Attach user data to req.user                         │
│  • If invalid → Return 401                              │
└─────────────────────────────────────────────────────────┘
              │
              ▼ (if middleware passes)
┌─────────────────────────────────────────────────────────┐
│ CONTROLLER: userController.getProfile()                 │
│  • Fetch user from DB using req.userID                  │
│  • Return user public profile                           │
└─────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────┐
│ CLIENT: Receives user profile data                      │
└─────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### IP Whitelist Validation

```
┌─────────────────────────────────────┐
│ User Login Attempt                  │
│ IP: 125.45.67.89                    │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ Extract Client IP                   │
│ (Check X-Forwarded-For, headers)    │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ Fetch User from DB                  │
│ allowedIPs: [192.168.1.100, ...]    │
└──────┬──────────────────────────────┘
       │
       ▼
    ┌──────────────────────┐
    │ Is allowedIPs empty? │
    └──┬──────────────────┬┘
       │                  │
      YES                 NO
       │                  │
       ▼                  ▼
  ✅ ALLOW          ┌──────────────────────┐
                    │ Is IP whitelisted?   │
                    └──┬──────────────────┬┘
                       │                  │
                      YES                 NO
                       │                  │
                       ▼                  ▼
                    ✅ ALLOW         ❌ DENY (403)
                                    Error: IP_NOT_WHITELISTED
```

### Onsite Access Control

```
┌──────────────────────────────────┐
│ User Login Attempt               │
│ IP: 125.45.67.89                 │
└───────┬────────────────────────┬─┘
        │                        │
        ▼                        ▼
┌──────────────────┐    ┌──────────────────────┐
│ Extract Client IP│    │ Fetch User from DB   │
└───────┬──────────┘    │ requireOnsiteAccess: │
        │               │ true                 │
        │               └───────┬──────────────┘
        │                       │
        └───────┬───────────────┘
                ▼
    ┌────────────────────────────┐
    │ Is requireOnsiteAccess?    │
    └──┬────────────────────────┬┘
       │                        │
      NO                       YES
       │                        │
       ▼                        ▼
    ✅ ALLOW          ┌─────────────────────┐
                      │ Is IP in office     │
                      │ range?              │
                      │ (192.168.1.0 -      │
                      │  192.168.1.255)     │
                      └──┬─────────────────┬┘
                         │                 │
                        YES               NO
                         │                 │
                         ▼                 ▼
                      ✅ ALLOW       ❌ DENY (403)
                                    Error: REMOTE_ACCESS_DENIED
```

---

## Security Features

### WebAuthn Security

```
Challenge-Response Authentication:
┌──────────────┐
│              │  Challenge: Random 32 bytes
│   Server     │◄────────────────────────────
│              │
└──────────────┘
      ▲
      │ Signed(Challenge + ClientData)
      │
┌──────────────┐
│   Device     │  User performs biometric
│              │  Device signs with private key
└──────────────┘

Verification:
  • Verify(Signature, Public Key, Challenge)
  • Check counter increased (anti-cloning)
  • Re-registration of same challenge fails
```

### Account Lockout

```
Failed Attempt 1: loginAttempts = 1
Failed Attempt 2: loginAttempts = 2
Failed Attempt 3: loginAttempts = 3
Failed Attempt 4: loginAttempts = 4
Failed Attempt 5: loginAttempts = 5 → lockoutUntil = now + 30min

During Lockout (< 30 min):
  • All login attempts rejected
  • Account locked message returned

After 30 Minutes:
  • lockoutUntil expired
  • loginAttempts = 0
  • Account unlocked automatically
```

### IP Validation

```
Detection Priority:
1. X-Forwarded-For header (trusted proxy)
2. X-Real-IP header (nginx)
3. request.connection.remoteAddress

Storage:
  • lastLoginIP: Recorded in user.lastLoginAt
  • Audit trail of all login attempts

Validation:
  • IPv4 format check: X.X.X.X
  • Range check for office network
  • Whitelist check for allowed IPs
```

---

## Error Handling Strategy

```
┌────────────────────────────┐
│ Error Occurs               │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ Caught by try/catch        │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ Create AppError            │
│ • Message                  │
│ • Status Code              │
│ • Error Code               │
│ • Timestamp                │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ Pass to next(error)        │
│ → errorMiddleware          │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ Return JSON Response       │
│ • success: false           │
│ • error: {...}             │
└────────────────────────────┘
```

---

## Database Optimization

### Indexes

```javascript
// User schema indexes
- email (unique)           // Fast lookup by email
- allowedIPs.ip            // Fast IP whitelist check
- createdAt                // Sorted by creation
```

### Query Optimization

```javascript
// Find user by email
await User.findOne({ email })

// Get allowed IPs
user.allowedIPs.filter(ip => ...)

// Find device by credential ID
user.devices.find(d => d.credentialID.equals(...))
```

---

## Production Deployment Checklist

- [ ] Change `JWT_SECRET` to 32+ chars
- [ ] Generate new keypairs for signing
- [ ] Set `NODE_ENV=production`
- [ ] Update `RP_ID` to production domain
- [ ] Update `ORIGIN` to production URL
- [ ] Configure `CORS_ORIGIN` properly
- [ ] Use MongoDB Atlas or managed DB
- [ ] Enable HTTPS/TLS on all endpoints
- [ ] Setup environment-specific `.env` files
- [ ] Configure office IP range correctly
- [ ] Setup logging (Winston/Morgan)
- [ ] Enable monitoring and alerts
- [ ] Regular database backups
- [ ] Rate limiting on auth endpoints
- [ ] CORS headers validation

---

## Performance Considerations

### Caching
- User profile cached on client (minimize fetch)
- JWT valid for 7 days (adjust as needed)

### Database Queries
- Index often-queried fields
- Limit query results
- Use projection to exclude sensitive fields

### WebAuthn
- Challenge generation uses crypto.randomFillSync
- Fallback to Math.random() if crypto unavailable
- Counter validation prevents replay attacks

---

## References

- [WebAuthn Level 2 Spec](https://w3c.github.io/webauthn/)
- [SimpleWebAuthn Server Docs](https://simplewebauthn.dev/docs/reference/server)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

**Document Version:** 1.0  
**Last Updated:** January 2024
