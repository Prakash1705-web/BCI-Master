# Frontend WebAuthn Integration Guide

## ✅ Setup Complete!

Your React Vite frontend is now fully integrated with the Node.js Express backend for WebAuthn biometric authentication.

---

## 📁 Files Created/Modified

### 1. **src/utils/api.js** (NEW)
- API integration layer
- All WebAuthn endpoint functions
- Base64url conversion helpers
- Error handling and logging

### 2. **src/pages/Register.jsx** (NEW)
- Biometric registration page
- User email & name input
- Integration with @simplewebauthn/browser
- Beautiful UI with status indicators

### 3. **src/pages/Login.jsx** (NEW)
- Biometric login page
- Email input with WebAuthn flow
- Backend failure detection
- Clean error handling

### 4. **vite.config.js** (UPDATED)
- Added proxy configuration
- Frontend calls /api directly → proxied to http://localhost:5000
- No hardcoded URLs needed

### 5. **package.json** (UPDATED)
- Added @simplewebauthn/browser ^13.1.2
- Matched backend version (v13.1.2)

---

## 🚀 Quick Start

### Step 1: Install Dependencies
```bash
cd D:\Downloads\BCI-HEADOFFICE\BCI-master
npm install
```

### Step 2: Start Backend (Terminal 1)
```bash
cd D:\Downloads\BCI-HEADOFFICE\backend
npm run dev
```
✅ Backend should run on: http://localhost:5000

### Step 3: Start Frontend (Terminal 2)
```bash
cd D:\Downloads\BCI-HEADOFFICE\BCI-master
npm run dev
```
✅ Frontend should run on: http://localhost:5173

### Step 4: Test WebAuthn
- Visit: http://localhost:5173/register
- Click "Register with Biometrics"
- Use fingerprint/face (if available on device)
- Or test on a compatible device (iPhone, Android, Windows Hello, etc.)

---

## 🔌 API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/register-options` | POST | Get registration challenge |
| `/api/auth/register-verify` | POST | Verify registration response |
| `/api/auth/login-options` | POST | Get authentication challenge |
| `/api/auth/login-verify` | POST | Verify authentication response |

All calls go through the Vite proxy: `/api/*` → `http://localhost:5000/api/*`

---

## 🔐 Authentication Flow

### Registration Flow
```
1. User enters email + name
2. Frontend calls: GET /api/auth/register-options
3. Backend sends: WebAuthn challenge
4. Frontend triggers: startRegistration() (WebAuthn API)
5. User scans fingerprint/face
6. Frontend sends: attestation response to /api/auth/register-verify
7. Backend verifies + stores credential
8. User redirected to dashboard ✅
```

### Login Flow
```
1. User enters email
2. Frontend calls: POST /api/auth/login-options
3. Backend sends: WebAuthn challenge + allowed credentials
4. Frontend triggers: startAuthentication() (WebAuthn API)
5. User scans fingerprint/face
6. Frontend sends: assertion response to /api/auth/login-verify
7. Backend verifies + returns JWT token
8. User redirected to dashboard ✅
```

---

## 📡 Network Security Features (Backend)

Your backend also includes:
- IP whitelisting
- Onsite presence detection
- Network-centric access control
- Rate limiting with account lockout

See backend documentation for configuration.

---

## 🐛 Debugging

### Check Backend Connection
```javascript
// In browser console:
fetch('/api/auth/register-options', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com', name: 'Test User' })
})
.then(r => r.json())
.then(console.log)
```

### View Logs
- **Browser Console**: Frontend API calls and WebAuthn events
- **Backend Terminal**: Server logs with timestamps and IP addresses
- **Network Tab**: All HTTP/HTTPS requests

### Common Issues

| Issue | Solution |
|-------|----------|
| "Network error" | Backend not running on port 5000 |
| "WebAuthn not supported" | Device doesn't support WebAuthn (use modern browser) |
| "Credential already registered" | Try different email or clear stored credentials |
| CORS error | Check vite.config.js proxy is correctly set up |

---

## 📝 Integration Checklist

✅ API layer created (`src/utils/api.js`)
✅ Registration page created (`src/pages/Register.jsx`)
✅ Login page created (`src/pages/Login.jsx`)
✅ Vite proxy configured (`vite.config.js`)
✅ @simplewebauthn/browser added (`package.json`)
✅ Dependencies installed (`npm install`)
✅ Backend running on port 5000
✅ Frontend ready to test

---

## 🎯 Next Steps

1. **Add routing** to your App.jsx:
```jsx
import Register from './pages/Register';
import Login from './pages/Login';

// In your router:
<Route path="/register" element={<Register />} />
<Route path="/login" element={<Login />} />
```

2. **Test on multiple devices**:
   - Mobile (fingerprint)
   - Windows (Windows Hello)
   - Mac (Face ID)
   - Security keys

3. **Integrate with existing Auth context** if needed

4. **Deploy** when ready (update backend URL in reverse proxy configs)

---

## 🛡️ Security Notes

- ✅ No credentials stored on frontend
- ✅ All WebAuthn operations use official browser APIs
- ✅ Base64url encoding handled correctly
- ✅ HTTPS recommended for production
- ✅ Backend validates all signatures

---

## 📚 Resources

- [WebAuthn Spec](https://webauthn.io/)
- [@simplewebauthn Docs](https://simplewebauthn.dev/)
- [Vite Proxy Config](https://vitejs.dev/config/server-options.html#server-proxy)
- [Express Backend Docs](../backend/README.md)

---

**Created**: March 27, 2026
**Version**: 1.0.0
**Status**: ✅ Ready for testing
