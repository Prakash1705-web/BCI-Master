# Quick Start Script - Run in PowerShell
# This file shows exactly what commands to run

Write-Host "
╔════════════════════════════════════════════════════════════╗
║     BioCheckIn - Full Stack Project Quick Start           ║
║     Backend + Frontend + MongoDB Setup                    ║
╚════════════════════════════════════════════════════════════╝
" -ForegroundColor Green

Write-Host "
📋 STEP-BY-STEP INSTRUCTIONS
=" -ForegroundColor Cyan

Write-Host "
🔴 STEP 1: Start MongoDB
───────────────────────

Open PowerShell and run:
" -ForegroundColor Yellow

Write-Host "mongod" -ForegroundColor White -BackgroundColor Black

Write-Host "
⏳ Wait for: [initandlisten] waiting for connections on port 27017

Keep this terminal open!
"

Write-Host "
🟠 STEP 2: Start Backend (NEW Terminal #2)
──────────────────────────────────────────
" -ForegroundColor Yellow

Write-Host "cd backend
npm install
npm run dev" -ForegroundColor White -BackgroundColor Black

Write-Host "
✅ Expected output:
   ✨ Backend Ready!
   http://localhost:5000

Keep this terminal open!
"

Write-Host "
🟡 STEP 3: Start Frontend (NEW Terminal #3)
─────────────────────────────────────────
" -ForegroundColor Yellow

Write-Host "cd BCI-master
npm install
npm run dev" -ForegroundColor White -BackgroundColor Black

Write-Host "
✅ Expected output:
   ➜  Local:   http://localhost:5173/

Keep this terminal open!
"

Write-Host "
🟢 STEP 4: Open in Browser
──────────────────────────

Open your browser and go to:
" -ForegroundColor Yellow

Write-Host "http://localhost:5173" -ForegroundColor Cyan -BackgroundColor Black

Write-Host "
✅ Should see: Login/Signup screens
✅ No console errors
"

Write-Host "
═════════════════════════════════════════════════════════════
                    TERMINAL LAYOUT
═════════════════════════════════════════════════════════════

Terminal 1 (MongoDB):
  $ mongod
  [initandlisten] waiting for connections on port 27017
  ⏸️  DO NOT CLOSE

Terminal 2 (Backend):
  cd backend && npm run dev
  ✨ Backend Ready!
  http://localhost:5000
  ⏸️  DO NOT CLOSE

Terminal 3 (Frontend):
  cd BCI-master && npm run dev
  ➜  Local:   http://localhost:5173/
  ⏸️  DO NOT CLOSE

Browser:
  http://localhost:5173
  👀 Watch for errors!

═════════════════════════════════════════════════════════════
                    QUICK TESTS
═════════════════════════════════════════════════════════════

Test 1: Backend Health
  " -ForegroundColor Green

Write-Host "curl http://localhost:5000/health" -ForegroundColor White -BackgroundColor Black

Write-Host "
  Expected: {\"success\":true,\"message\":\"Server is running\"}

Test 2: Database
  Open MongoDB Compass or mongosh:
  " -ForegroundColor Green

Write-Host "mongosh" -ForegroundColor White -BackgroundColor Black

Write-Host "
  Then:
  " -ForegroundColor Green

Write-Host "use bci-auth
show collections" -ForegroundColor White -BackgroundColor Black

Write-Host "
  Expected: collections: [users, ...]

Test 3: API Communication
  In browser console (F12):
  " -ForegroundColor Green

Write-Host "fetch('/api/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
}).then(r => r.json()).then(d => console.log(d))" -ForegroundColor White -BackgroundColor Black

Write-Host "
  Expected: Response with success: true

═════════════════════════════════════════════════════════════
                TROUBLESHOOTING
═════════════════════════════════════════════════════════════

❌ Port 5000 already in use?
  " -ForegroundColor Red

Write-Host "Get-NetTCPConnection -LocalPort 5000
Stop-Process -Id <PID> -Force" -ForegroundColor White -BackgroundColor Black

Write-Host "
❌ MongoDB won't connect?
  - Make sure mongod is running in Terminal 1
  - Check MongoDB is on port 27017
  
❌ Frontend shows errors?
  - Check backend is running (Terminal 2)
  - Open browser console (F12) and check errors
  - Try: npm install again

❌ API calls failing?
  - Verify backend logs show requests
  - Check /api calls work: 
    " -ForegroundColor Red

Write-Host "curl http://localhost:5000/health" -ForegroundColor White -BackgroundColor Black

Write-Host "

═════════════════════════════════════════════════════════════
                  FILES MODIFIED
═════════════════════════════════════════════════════════════

✅ backend/server.js
   - Created with MongoDB connection
   - Added debug logs
   - Handles errors gracefully

✅ backend/.env
   - Corrected MONGO_URI to use 127.0.0.1
   - All required variables present

✅ BCI-master/vite.config.js
   - Proxy to http://localhost:5000
   - Routes /api calls to backend

✅ BCI-master/src/utils/api.js
   - Uses relative /api paths
   - No hardcoded URLs

✅ COMPLETE_SETUP_GUIDE.md
   - Detailed setup instructions
   - Test procedures
   - Troubleshooting guide

═════════════════════════════════════════════════════════════
                   READY TO GO! 🚀
═════════════════════════════════════════════════════════════

Next: Open 3 terminals and follow STEP 1-3 above.

For detailed help, see: COMPLETE_SETUP_GUIDE.md
" -ForegroundColor Green
