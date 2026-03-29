# Email OTP System - Testing & Setup Guide

## 🚀 Quick Start

### 1. Setup Gmail App Password

**Required Prerequisites:**
- Gmail account with 2-Factor Authentication enabled
- Access to myaccount.google.com

**Steps:**
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and "Windows Computer" (or your device)
3. Google will generate a **16-character password** with spaces
4. Copy the password (without spaces)

**Example:**
```
Google gives: abcd efgh ijkl mnop
Use this:     abcdefghijklmnop
```

### 2. Configure Backend .env

Update `backend/.env`:
```env
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=abcdefghijklmnop
```

⚠️ **DO NOT use your regular Google password!** Use the 16-char app password only.

### 3. Start Backend

```bash
cd backend
npm run dev
```

Watch the terminal for these logs:
```
🔌 Creating email transporter...
📧 Email provider: gmail
📧 Email user: your-gmail@gmail.com
```

---

## ✅ Testing Email Sending

### Test 1: Send OTP via API

**Using cURL (Terminal):**
```bash
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

**Expected Backend Logs:**
```
📧 === OTP REQUEST RECEIVED ===
Email: test@example.com
✅ Email validation passed
🔐 Generating OTP...
🔐 OTP Generated: 123456
⏱️  OTP Expiry: 2025-01-30T15:30:00.000Z
💾 OTP stored in database

🚀 === SENDING OTP EMAIL ===
📧 To: test@example.com
🔐 OTP: 123456
👤 Name: test

🔌 Creating email transporter...
📧 Email provider: gmail
📧 Email user: your-gmail@gmail.com
📮 Mail options prepared
   From: your-gmail@gmail.com
   To: test@example.com
   Subject: 🔐 BioCheckIn Verification Code - 123456
✅ EMAIL SENT SUCCESSFULLY!
📋 Message ID: <some-message-id@google.com>
📊 Response: 250 2.0.0 OK [some-response]
=== END ===
```

### Test 2: Frontend Integration

1. **Navigate to verification page:**
   ```
   http://localhost:3000/verify-email
   ```

2. **Enter email** - OTP should auto-send
   - Watch backend console for "✅ EMAIL SENT SUCCESSFULLY!"
   - Watch frontend for toast: "OTP sent to your email!"

3. **Check your email inbox**
   - Look for "🔐 BioCheckIn Verification Code" email
   - Extract the 6-digit code
   - Enter in the frontend form

4. **Verify the code**
   - Click "Verify"
   - Should see: "✅ Email verified successfully!"

---

## 🔍 Troubleshooting

### ❌ "Email transporter not configured"

**Problem:** Missing EMAIL_USER or EMAIL_PASS in .env

**Solution:**
```bash
# Check .env file
cat backend/.env | grep EMAIL_

# Should show:
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=xxxxxxxxxxxx
```

### ❌ "Invalid login credentials"

**Problem:** Using regular Google password instead of App Password

**Solution:**
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Generate new 16-character app password
3. Update `.env` with new password (remove spaces)

### ❌ "Emails not being received"

**Problem:** Email sent but not in inbox

**Try:**
1. Check backend logs - confirm "✅ EMAIL SENT SUCCESSFULLY!" appears
2. Check **spam/promotions folder** in Gmail
3. Check that Gmail is allowing SMTP access - you may need to approve the app access via:
   - [myaccount.google.com/security](https://myaccount.google.com/security)
   - Allow "Less secure app access" (if the app password isn't working)

### ❌ "Emails sent but code is wrong"

**How to debug:**
1. Look at backend logs for the generated OTP:
   ```
   🔐 OTP Generated: 123456
   ```
2. Compare with code received in email
3. If they don't match, restart backend server

### ❌ No backend logs when sending OTP

**Problem:** Frontend not calling the API

**Solution:**
1. Open browser DevTools (F12)
2. Go to "Network" tab
3. Send OTP from frontend
4. Look for POST request to `/api/auth/send-otp`
5. Check response status and body

---

## 📊 Complete Flow Diagram

```
User enters email
         ↓
Frontend calls: POST /api/auth/send-otp
         ↓
Backend validates email
         ↓
Generate 6-digit OTP (000000-999999)
         ↓
Store in DB: User.otp + User.otpExpiry (5 min)
         ↓
Create Gmail transporter (getTransporter())
         ↓
Build HTML email with OTP
         ↓
Send via nodemailer.sendMail()
         ↓
✅ Log "EMAIL SENT SUCCESSFULLY!"
         ↓
User receives email in inbox
         ↓
Frontend: User enters OTP code
         ↓
Frontend calls: POST /api/auth/verify-otp
         ↓
Backend validates:
  - OTP matches?
  - Not expired (5 min)?
  - Under 5 attempts?
         ↓
✅ Return JWT token + mark email verified
```

---

## 🧪 Test Cases

### Test Case 1: Basic OTP Send
- [ ] Enter valid email
- [ ] Check backend logs for "✅ EMAIL SENT SUCCESSFULLY!"
- [ ] Check email inbox
- [ ] Email contains 6-digit code

### Test Case 2: OTP Verification
- [ ] Send OTP to email
- [ ] Receive code
- [ ] Enter code in frontend
- [ ] Should verify successfully

### Test Case 3: Wrong Code (3 attempts)
- [ ] Send OTP
- [ ] Enter wrong code 3 times
- [ ] Should get error: "Too many failed attempts"

### Test Case 4: Expired OTP
- [ ] Send OTP
- [ ] Wait 5+ minutes
- [ ] Try to verify
- [ ] Should get error: "OTP expired"

### Test Case 5: Invalid Email Format
- [ ] Try to send OTP to "not-an-email"
- [ ] Frontend should prevent submission

---

## 🔧 Configuration Options

### Current Setup (Gmail Only)
```javascript
// backend/services/emailService.js
function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,    // your-gmail@gmail.com
      pass: process.env.EMAIL_PASS     // 16-char app password
    }
  });
}
```

### To use a different email provider:
Edit `emailService.js` and change the transporter configuration.

---

## ✨ Console Output Examples

### Success Example
```
📧 === OTP REQUEST RECEIVED ===
Email: user@example.com
✅ Email validation passed
👤 Found existing user
🔐 Generating OTP...
🔐 OTP Generated: 456789
⏱️  OTP Expiry: 2025-01-30T15:35:22.123Z
💾 OTP stored in database
📨 Sending OTP email to: user@example.com

🚀 === SENDING OTP EMAIL ===
📧 To: user@example.com
🔐 OTP: 456789
👤 Name: John

🔌 Creating email transporter...
📧 Email provider: gmail
📧 Email user: myemail@gmail.com
📮 Mail options prepared
   From: myemail@gmail.com
   To: user@example.com
   Subject: 🔐 BioCheckIn Verification Code - 456789
✅ EMAIL SENT SUCCESSFULLY!
📋 Message ID: <37r292r7r@google.com>
📊 Response: 250 2.0.0 OK [other-response-data]
=== END ===
✅ OTP email sent successfully!
```

### Error Example
```
❌ === EMAIL SEND FAILED ===
🔴 Error: Invalid login credentials
📧 Details: [Full error object]
=== END ===
```

---

## 📝 Next Steps

1. ✅ Configure Gmail App Password in .env
2. ✅ Start backend with `npm run dev`
3. ✅ Test OTP sending via script above
4. ✅ Verify email delivery
5. ✅ Test full verification flow in frontend
6. ✅ Monitor console logs for any errors

For issues, check the backend console logs - they're verbose and will tell you exactly what's happening! 🚀
