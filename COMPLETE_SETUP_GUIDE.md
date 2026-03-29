# 🚀 Full Stack Project Setup & Run Guide

## ✅ Project Architecture

```
Backend (Express + MongoDB)
    ↓ API: http://localhost:5000
    ↑ Proxy: /api
Frontend (React + Vite)
    ↓ Runs: http://localhost:5173
```

---

## 📋 PREREQUISITES

- **Node.js**: v18+ (LTS recommended)
- **MongoDB**: Running locally on port 27017
- **npm**: v9+

---

## 🛠️ BACKEND SETUP (Express + Node.js)

### Step 1: Navigate to Backend

```powershell
cd backend
```

### Step 2: Install Dependencies

```powershell
npm install
```

**Expected Output:**
```
added X packages, audited X packages in Xs
```

### Step 3: Verify .env Configuration

Check `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bci-auth
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-app-specific-password
```

⚠️ **Important:**
- `EMAIL_PASS` must be a **Gmail App Password** (not regular password)
- Get it from: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)

### Step 4: Ensure MongoDB is Running

In a **new terminal/PowerShell** (NOT the backend terminal):

```powershell
mongod
```

**Expected Output:**
```
[initandlisten] waiting for connections on port 27017
```

Keep this running!

### Step 5: Start Backend Server

In your backend terminal:

```powershell
npm run dev
```

**Expected Output:**
```
🚀 BioCheckIn Authentication Backend
============================================================

📦 Connecting to MongoDB...
   URI: mongodb://127.0.0.1:27017/bci-auth
✅ MongoDB Connected Successfully
   Database: bci-auth
   Host: 127.0.0.1
   Port: 27017

✅ Server Started Successfully
   URL: http://localhost:5000
   Environment: development

📋 Available Routes:
   ✓ Health Check: GET http://localhost:5000/health
   ✓ Auth Routes: POST http://localhost:5000/api/auth/*
   ✓ User Routes: GET/POST http://localhost:5000/api/user/*

🔐 Features Enabled:
   ✓ CORS Origin: http://localhost:3000,http://localhost:5173
   ✓ JWT Secret: ✅ Configured
   ✓ Email Service: ✅ Configured
   ✓ WebAuthn: ✅ Enabled

📚 Frontend Proxy:
   All /api requests will be proxied to http://localhost:5000

============================================================
✨ Backend Ready!
============================================================
```

✅ **Backend is running on `http://localhost:5000`**

---

## 🎨 FRONTEND SETUP (React + Vite)

### Step 1: Open New Terminal

Keep backend running! Open a **new PowerShell terminal**.

### Step 2: Navigate to Frontend

```powershell
cd BCI-master
```

### Step 3: Install Dependencies

```powershell
npm install
```

**Expected Output:**
```
added X packages, audited X packages in Ys
```

### Step 4: Verify vite.config.js

Check proxy configuration is correct:
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      rewrite: (path) => path,
    },
  },
}
```

✅ Already configured correctly!

### Step 5: Start Frontend Server

```powershell
npm run dev
```

**Expected Output:**
```
  VITE v7.3.1  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

✅ **Frontend is running on `http://localhost:5173`**

---

## 🧪 VERIFY EVERYTHING WORKS

### Test 1: Backend Health Check

Open browser or terminal and run:

```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-03-27T..."
}
```

### Test 2: Frontend Loads

Open browser:
```
http://localhost:5173
```

**Expected:** React app loads without errors in browser console.

### Test 3: API Communication

In browser DevTools console (F12 → Console):

```javascript
fetch('/api/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
}).then(r => r.json()).then(d => console.log(d))
```

**Expected:** Response from backend (OTP sent or user created).

### Test 4: MongoDB Connection

In browser console:

```javascript
fetch('/api/user/profile').then(r => r.json()).then(d => console.log(d))
```

Will fail if not authenticated, but **verifies DB connection works**.

---

## 🗄️ VIEW DATABASE

### Option 1: MongoDB Compass (GUI - Recommended)

1. **Download & Install**: [MongoDB Compass](https://www.mongodb.com/products/tools/compass)
2. **Open Compass**
3. **Connection String**: `mongodb://127.0.0.1:27017`
4. **Browse database**: `bci-auth` → `users` → View documents

### Option 2: MongoDB Shell

In a terminal:

```powershell
mongosh
```

Then:

```javascript
use bci-auth
show collections
db.users.find().pretty()
db.users.count()
```

**Common Commands:**
```javascript
// View all users
db.users.find().pretty()

// View user by email
db.users.findOne({ email: "test@example.com" })

// Count users
db.users.countDocuments()

// Delete all users (testing)
db.users.deleteMany({})

// View OTPs
db.users.find({ otp: { $exists: true } }, { email: 1, otp: 1, otpExpiry: 1 }).pretty()
```

---

## 📊 COMPLETE TERMINAL SETUP

### Terminal 1: MongoDB (Keep Running)
```powershell
mongod
# Expected: [initandlisten] waiting for connections on port 27017
```

### Terminal 2: Backend
```powershell
cd backend
npm run dev
# Expected: ✨ Backend Ready! on http://localhost:5000
```

### Terminal 3: Frontend
```powershell
cd BCI-master
npm run dev
# Expected: ➜  Local:   http://localhost:5173/
```

---

## 🧩 TEST COMPLETE FLOW (OTP + Email)

### 1. Send OTP

**Method 1: Browser Console**
```javascript
fetch('/api/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
}).then(r => r.json()).then(d => console.log(d))
```

**Method 2: PowerShell with curl**
```powershell
curl.exe -X POST http://localhost:5000/api/auth/send-otp `
  -H "Content-Type: application/json" `
  -d '{"email":"test@example.com"}'
```

**Expected Backend Logs:**
```
📧 === OTP REQUEST RECEIVED ===
✅ Email validation passed
🔐 Generating OTP...
💾 OTP stored in database
✅ EMAIL SENT SUCCESSFULLY!
📋 Message ID: <message-id>
```

### 2. Check Database

**MongoDB Compass:**
1. Browse → `bci-auth` → `users`
2. Find document with your email
3. See `otp`, `otpExpiry`, `otpAttempts` fields

**Or mongosh:**
```javascript
db.users.findOne({ email: "test@example.com" }, { email: 1, otp: 1, otpExpiry: 1 })
```

### 3. Verify OTP

Get the OTP from database, then verify:

**Browser Console:**
```javascript
fetch('/api/auth/verify-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com', otp: '123456' })
}).then(r => r.json()).then(d => console.log(d))
```

**Expected Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "eyJhbGc...",
    "user": { "email": "test@example.com", ... }
  }
}
```

---

## 🚨 COMMON ISSUES & FIXES

### ❌ Backend won't start: "Port 5000 already in use"

**Solution:**
```powershell
# Find process using port 5000
Get-NetTCPConnection -LocalPort 5000

# Kill the process (replace PID with actual ID)
Stop-Process -Id <PID> -Force

# Try again
npm run dev
```

### ❌ MongoDB connection fails: "connect ECONNREFUSED"

**Solution:**
1. Ensure MongoDB is running: `mongod` in separate terminal
2. Check MongoDB is on port 27017
3. Verify `MONGO_URI` in .env: `mongodb://127.0.0.1:27017/bci-auth`

### ❌ Frontend can't reach backend: "Failed to fetch"

**Solution:**
1. Verify backend is running on port 5000 (check terminal output)
2. Test: `curl http://localhost:5000/health`
3. Verify `vite.config.js` has proxy to `http://localhost:5000`
4. Frontend should use `/api` paths, not full URLs

### ❌ CORS errors in browser console

**Solution:**
1. Ensure `CORS_ORIGIN` in `.env` includes `http://localhost:5173`
2. Check current value: `CORS_ORIGIN=http://localhost:3000,http://localhost:5173`
3. Restart backend after changing

### ❌ Emails not sending (OTP not received)

**Solution:**
1. Verify backend logs show "✅ EMAIL SENT SUCCESSFULLY!"
2. Check `EMAIL_USER` and `EMAIL_PASS` in .env
3. `EMAIL_PASS` must be Gmail App Password: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
4. Check email spam folder
5. See [EMAIL_OTP_TESTING_GUIDE.md](./EMAIL_OTP_TESTING_GUIDE.md) for full troubleshooting

### ❌ Frontend won't start: ENOENT or module not found

**Solution:**
```powershell
# Clear node_modules and reinstall
rm -r node_modules
rm package-lock.json
npm install
npm run dev
```

---

## ✅ FINAL CHECKLIST

- [ ] MongoDB running (`mongod` terminal)
- [ ] Backend running (`http://localhost:5000`)
  - [ ] Health check works: `curl http://localhost:5000/health`
  - [ ] Console shows "✨ Backend Ready!"
- [ ] Frontend running (`http://localhost:5173`)
  - [ ] Page loads in browser
  - [ ] No console errors
- [ ] API communication works
  - [ ] Browser console: `fetch('/api/auth/send-otp'...)` returns response
- [ ] Database accessible
  - [ ] MongoDB Compass can connect
  - [ ] Or `mongosh` commands work
- [ ] Emails configured
  - [ ] `EMAIL_USER` and `EMAIL_PASS` set in .env
  - [ ] Gmail App Password generated

---

## 🎬 QUICK START COMMANDS

**Copy & paste these in 3 separate terminals:**

### Terminal 1:
```powershell
mongod
```

### Terminal 2:
```powershell
cd backend
npm install
npm run dev
```

### Terminal 3:
```powershell
cd BCI-master
npm install
npm run dev
```

Then open: **http://localhost:5173**

---

## 📚 USEFUL LINKS

- **Project Structure**: See [backend/README.md](./README.md)
- **API Documentation**: See [backend/API_TYPES.ts](./API_TYPES.ts)
- **Email Setup**: See [backend/EMAIL_OTP_TESTING_GUIDE.md](./EMAIL_OTP_TESTING_GUIDE.md)
- **Frontend Integration**: See [backend/FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)

---

## 🎉 SUCCESS INDICATORS

✅ **Backend Console shows:**
```
✨ Backend Ready!
```

✅ **Frontend Console shows:**
```
no errors, app loads
```

✅ **Browser shows:**
```
React app with login/signup screens
```

✅ **Database shows:**
```
users collection with test data
```

🎊 **You're all set!** 🎊
