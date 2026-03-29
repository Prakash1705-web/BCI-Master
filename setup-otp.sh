#!/usr/bin/env bash

# Quick setup script for Email OTP system
# Run this after configuring .env

echo "🔐 Email OTP Implementation Setup"
echo "=================================="
echo ""

# Check if backend exists
if [ ! -d "backend" ]; then
  echo "❌ Backend directory not found"
  exit 1
fi

# Check if frontend exists
if [ ! -d "BCI-master" ]; then
  echo "❌ Frontend directory not found"
  exit 1
fi

echo "✅ Project structure found"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend

if [ ! -f "node_modules/nodemailer/package.json" ]; then
  npm install nodemailer --save
  echo "✅ Nodemailer installed"
else
  echo "✅ Nodemailer already installed"
fi

echo ""
echo "✅ Backend setup complete"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
  echo "⚠️  .env file not found"
  echo "📝 Copy .env.example to .env and configure email:"
  echo "   cp .env.example .env"
  echo ""
  echo "📧 Email Configuration:"
  echo "   EMAIL_PROVIDER=gmail"
  echo "   EMAIL_USER=your-gmail@gmail.com"
  echo "   EMAIL_PASSWORD=your-app-password"
else
  echo "✅ .env file exists"
fi

echo ""
echo "=================================="
echo "📋 Setup Instructions:"
echo "=================================="
echo ""
echo "1. ✅ Verify backend dependencies installed"
echo "2. 📝 Configure .env with email provider"
echo "3. 🚀 Start backend: npm run dev"
echo "4. 🚀 Start frontend: cd ../BCI-master && npm run dev"
echo "5. 🧪 Test: http://localhost:5173/verify-email"
echo ""
echo "=================================="
echo "📧 Email Providers:"
echo "=================================="
echo ""
echo "Gmail (Recommended):"
echo "  - Quick to setup"
echo "  - Gmail App Password from: myaccount.google.com/apppasswords"
echo ""
echo "Test Mode:"
echo "  - No setup needed"
echo "  - Set: EMAIL_PROVIDER=test"
echo "  - Preview URLs shown in console"
echo ""
echo "=================================="
echo "✨ Ready to go!"
echo "=================================="
