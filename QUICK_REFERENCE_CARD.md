# ⚡ QUICK REFERENCE CARD

## 🎯 The 3-Terminal Setup

```
┌─────────────────────────────────────────────────────────────┐
│ TERMINAL 1          │ TERMINAL 2        │ TERMINAL 3        │
│ MongoDB             │ Backend           │ Frontend          │
├─────────────────────┼───────────────────┼───────────────────┤
│ $ mongod            │ $ cd backend      │ $ cd BCI-master   │
│                     │ $ npm install     │ $ npm install     │
│ [waiting...]        │ $ npm run dev     │ $ npm run dev     │
│ ✓ Port 27017        │ ✓ Port 5000       │ ✓ Port 5173       │
│                     │                   │                   │
│ 🔷 Running          │ 🟢 Running        │ 🟡 Running        │
└─────────────────────┴───────────────────┴───────────────────┘
                            ↓↓↓
                  Browser: http://localhost:5173
```

---

## 🚀 Quick Commands

| Action | Command |
|--------|---------|
| **Start MongoDB** | `mongod` |
| **Install Backend** | `cd backend && npm install` |
| **Run Backend** | `npm run dev` |
| **Install Frontend** | `cd BCI-master && npm install` |
| **Run Frontend** | `npm run dev` |
| **Test Backend Health** | `curl http://localhost:5000/health` |
| **View Database** | `mongosh` or MongoDB Compass |
| **Stop Any Server** | `Ctrl+C` in terminal |
| **Kill Port 5000** | `Get-NetTCPConnection -LocalPort 5000 \| Stop-Process -Force` |

---

## 📍 URLs Reference

| Service | URL | Status |
|---------|-----|--------|
| **Frontend** | http://localhost:5173 | Dev server |
| **Backend API** | http://localhost:5000 | Express |
| **Backend Health** | http://localhost:5000/health | Verify running |
| **MongoDB** | mongodb://127.0.0.1:27017 | Local database |
| **OTP Endpoint** | `/api/auth/send-otp` | Via proxy |
| **Verify OTP** | `/api/auth/verify-otp` | Via proxy |

---

## 🧪 Quick Tests (Browser Console)

### Test API Connection
```javascript
fetch('/api/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
}).then(r => r.json()).then(d => console.log(d))
```

### Test Backend Health
```javascript
fetch('/health')
  .then(r => r.json())
  .then(d => console.log('Backend OK:', d))
```

---

## 🗂️ Project Structure

```
BCI-HEADOFFICE/
├── backend/
│   ├── server.js ..................... ✅ MAIN ENTRY POINT
│   ├── app.js ........................ Express app
│   ├── .env .......................... Configuration
│   ├── controllers/ .................. API logic
│   ├── routes/ ....................... API routes
│   ├── models/ ....................... Database schemas
│   ├── services/ ..................... Email, OTP, etc
│   └── package.json .................. npm scripts
│
├── BCI-master/ (Frontend)
│   ├── src/
│   │   ├── pages/ .................... Page components
│   │   ├── components/ ............... React components
│   │   ├── utils/
│   │   │   └── api.js ................ API layer ✅
│   │   └── main.jsx
│   ├── vite.config.js ................ ✅ Proxy configured
│   ├── package.json .................. npm scripts
│   └── index.html
│
├── COMPLETE_SETUP_GUIDE.md ........... 📖 Detailed guide
├── QUICK_START.md .................... 🚀 Quick reference
└── PROJECT_SETUP_COMPLETE.md ......... ✅ Setup summary
```

---

## ✅ Setup Verification

**Backend Ready:**
```
✨ Backend Ready!
   URL: http://localhost:5000
✅ MongoDB Connected Successfully
```

**Frontend Ready:**
```
➜  Local:   http://localhost:5173/
➜  press h to show help
```

**Database Ready:**
```
MongoDB Compass connected
or
mongosh> use bci-auth
```

---

## 🔧 .env Key Variables

```env
# 🎯 REQUIRED
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bci-auth
JWT_SECRET=your_secret_key

# 📧 FOR EMAIL OTP
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=16-char-app-password

# 🌐 FOR CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

---

## 🆘 Quick Fixes

| Problem | Fix |
|---------|-----|
| Port 5000 in use | `Stop-Process -Id <PID> -Force` |
| Can't connect to DB | Run `mongod` in Terminal 1 |
| API returns 404 | Check backend is running `:5000` |
| Frontend shows blank | Check browser console for errors |
| CORS errors | Verify `CORS_ORIGIN` in .env |
| Module not found | `npm install` in that directory |
| Email not sending | Check `EMAIL_USER` and `EMAIL_PASS` |

---

## 📱 API Endpoints

### Auth Endpoints
```
POST /api/auth/send-otp
  Body: { email: "test@example.com" }
  Response: { success: true, message: "OTP sent" }

POST /api/auth/verify-otp
  Body: { email: "test@example.com", otp: "123456" }
  Response: { success: true, token: "jwt..." }

POST /api/auth/register-options
  Body: { email: "...", name: "..." }
  Response: { options: {...} }

POST /api/auth/verify-registration
  Body: { email: "...", registrationResponse: {...} }
  Response: { success: true, token: "jwt..." }
```

### User Endpoints
```
GET /api/user/profile
  Headers: { Authorization: "Bearer <token>" }
  Response: { user: {...} }
```

---

## 📊 Database Quick Reference

### ViewUsers
```javascript
mongosh
use bci-auth
db.users.find().pretty()
```

### Check OTP
```javascript
db.users.findOne({ email: "test@example.com" }, { otp: 1, otpExpiry: 1 })
```

### Clear Testing Data
```javascript
db.users.deleteMany({})  // ⚠️ DELETE ALL
```

---

## ⏱️ Expected Startup Times

| Component | Time |
|-----------|------|
| MongoDB startup | ~1 sec |
| Backend npm install | ~30 sec (1st time) |
| Backend startup | ~5 sec |
| Frontend npm install | ~30 sec (1st time) |
| Frontend startup | ~3 sec |
| App loads in browser | ~2 sec |
| **TOTAL (first time)** | **~2 minutes** |

---

## 🎯 Success Indicators

✅ **All of these should be true:**

- [ ] 3 terminals running (MongoDB, Backend, Frontend)
- [ ] Backend console shows "✨ Backend Ready!"
- [ ] Frontend shows "Local: http://localhost:5173"
- [ ] Browser loads without errors at http://localhost:5173
- [ ] API test returns data (not 404/CORS error)
- [ ] Database accessible (MongoDB Compass or mongosh)
- [ ] Email configured in .env

---

## 📞 Getting Help

1. **Backend errors?** → Check `backend/` console output
2. **Frontend errors?** → Check browser console (F12)
3. **Database errors?** → Run `mongod` or check MongoDB
4. **API errors?** → Use `curl http://localhost:5000/health`
5. **Setup detailed guide?** → Read `COMPLETE_SETUP_GUIDE.md`
6. **Email issues?** → Check `backend/EMAIL_OTP_TESTING_GUIDE.md`

---

## 🎉 YOU'RE ALL SET!

### To Start Development:
1. Open 3 terminals
2. Run commands from sections above
3. Open http://localhost:5173
4. Start coding!

**All systems go! 🚀**
