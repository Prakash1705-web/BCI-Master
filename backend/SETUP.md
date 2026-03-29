# ⚡ Quick Start Guide

## 📦 1. Install Dependencies

```bash
cd backend
npm install
```

Expected output:
```
added 150 packages in 2.5s
```

---

## 🔧 2. Configure Environment

Copy the example file:
```bash
cp .env.example .env
```

Edit `.env` and set your values:

```env
# REQUIRED: Change these values
MONGO_URI=mongodb://localhost:27017/bci-auth
JWT_SECRET=your_very_secure_secret_key_at_least_32_characters_long
RP_ID=localhost          # Change to your domain in production
ORIGIN=http://localhost:3000
```

---

## 🗄️ 3. Setup MongoDB

### Option A: Local MongoDB (Recommended for Development)

**macOS** (using Homebrew):
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Windows:**
- Download from [mongodb.com/download/community](https://www.mongodb.com/try/download/community)
- Follow installer
- MongoDB runs as Windows Service

**Linux** (Ubuntu/Debian):
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster
4. Get connection string
5. Update `MONGO_URI` in `.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/bci-auth
   ```

---

## ✅ 4. Verify Setup

Check MongoDB connection:
```bash
mongo  # or: mongosh
> show dbs
> exit
```

---

## 🚀 5. Start Server

**Development** (with auto-reload):
```bash
npm run dev
```

**Production**:
```bash
npm start
```

Expected output:
```
╔══════════════════════════════════════════════════════╗
║   🔐 BCI WebAuthn Authentication Server             ║
╚══════════════════════════════════════════════════════╝

✅ Server running on http://localhost:5000
📝 Environment: development
🗄️  Database: mongodb://localhost:27017/bci-auth
🌐 WebAuthn RP ID: localhost
🌍 Origins Allowed: http://localhost:3000
```

---

## 🧪 6. Test the Backend

### Health Check
```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-20T14:00:00.000Z"
}
```

### Get Your Current IP
```bash
curl -X POST http://localhost:5000/api/auth/login-options \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}' 2>/dev/null | jq '.data.clientIP'
```

---

## 🎯 7. Complete Registration Flow (with cURL)

### Step 1: Get Registration Options
```bash
curl -X POST http://localhost:5000/api/auth/register-options \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "name": "Test User"
  }' | jq
```

Save the `userID` from response.

**Note:** After this step, user uses their device/biometric to create credentials. This requires a frontend with WebAuthn support.

### Step 2: Verify Registration
(Requires WebAuthn response from device - manual step needed)

---

## 🐛 Troubleshooting

### Problem: "Cannot find module 'mongoose'"
**Solution:**
```bash
npm install mongoose
npm install @simplewebauthn/server
npm install
```

### Problem: "EADDRINUSE: address already in use :::5000"
**Solution:**
```bash
# macOS/Linux: Kill process
lsof -ti:5000 | xargs kill -9

# Windows: Find and kill
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env
PORT=5001
```

### Problem: "MongooseError: Cannot connect to MongoDB"
**Solution:**
```bash
# Check MongoDB is running
ps aux | grep mongod  # macOS/Linux

# Start MongoDB
mongod  # macOS/Linux
# Windows: Check Services or MongoDB Community Server

# Check connection string in .env
MONGO_URI=mongodb://localhost:27017/bci-auth
```

### Problem: "JWT token invalid"
**Solution:**
- Generate new token by logging in again
- Check JWT_SECRET is the same between server restarts
- Ensure token hasn't expired (check JWT_EXPIRY)

### Problem: "IP whitelisting not working"
**Solution:**
```bash
# Get your actual IP
curl http://localhost:5000/api/user/current-ip \
  -H "Authorization: Bearer YOUR_TOKEN"

# Add that IP to your profile
curl -X POST http://localhost:5000/api/user/add-ip \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ip":"YOUR_IP","label":"Workstation"}'
```

---

## 📚 Next Steps

1. **Setup Frontend** - Create React/Vue client with WebAuthn
2. **Production Deployment**
   - Generate secure JWT_SECRET
   - Use MongoDB Atlas
   - Deploy to Heroku, AWS, DigitalOcean, etc.
   - Enable HTTPS/TLS
   - Configure proper RP_ID and CORS
3. **Testing** - Write unit tests
4. **Monitoring** - Setup logging and alerts
5. **Security Audit** - Review security checklist

---

## 📖 Key Files

| File | Purpose |
|------|---------|
| `.env` | Configuration (don't commit!) |
| `server.js` | Application entry point |
| `app.js` | Express app setup |
| `models/User.js` | MongoDB User schema |
| `controllers/authController.js` | Authentication logic |
| `services/webauthnService.js` | WebAuthn cryptography |
| `routes/authRoutes.js` | Auth endpoints |
| `routes/userRoutes.js` | User endpoints |

---

## 🔐 Security Notes

✅ **Do:**
- Change `JWT_SECRET` to 32+ character random string
- Use HTTPS in production
- Keep `.env` out of git (use `.gitignore`)
- Update dependencies regularly
- Monitor failed login attempts
- Backup database regularly

❌ **Don't:**
- Commit `.env` file
- Use weak JWT_SECRET
- Run in development mode in production
- Expose error details in production
- Skip IP validation checks

---

## 📞 Support

Check logs for detailed errors:
```bash
# View recent logs
npm run dev  # Shows console output

# Check MongoDB
mongosh
> use bci-auth
> db.users.find()
```

---

**You're all set! 🎉**
