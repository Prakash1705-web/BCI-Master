/**
 * Backend Server Entry Point
 * Connects to MongoDB and starts Express server
 */

require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bci-auth';

console.log('\n' + '='.repeat(60));
console.log('🚀 BioCheckIn Authentication Backend');
console.log('='.repeat(60) + '\n');

// ============================================
// MongoDB Connection
// ============================================
console.log('📦 Connecting to MongoDB...');
console.log(`   URI: ${MONGO_URI}`);

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ MongoDB Connected Successfully');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Port: ${mongoose.connection.port}\n`);
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Failed');
    console.error(`   Error: ${err.message}\n`);
    process.exit(1);
  });

// ============================================
// Start Server
// ============================================
const server = app.listen(PORT, () => {
  console.log('✅ Server Started Successfully');
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);

  console.log('📋 Available Routes:');
  console.log(`   ✓ Health Check: GET http://localhost:${PORT}/health`);
  console.log(`   ✓ Auth Routes: POST http://localhost:${PORT}/api/auth/*`);
  console.log(`   ✓ User Routes: GET/POST http://localhost:${PORT}/api/user/*\n`);

  console.log('🔐 Features Enabled:');
  console.log(`   ✓ CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173'}`);
  console.log(`   ✓ JWT Secret: ${process.env.JWT_SECRET ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   ✓ Email Service: ${process.env.EMAIL_USER ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   ✓ WebAuthn: ✅ Enabled\n`);

  console.log('📚 Frontend Proxy:');
  console.log(`   All /api requests will be proxied to http://localhost:${PORT}\n`);

  console.log('='.repeat(60));
  console.log('✨ Backend Ready!');
  console.log('='.repeat(60) + '\n');
});

// ============================================
// Global Error Handlers for Diagnostics
// ============================================
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// ============================================
// Error Handling
// ============================================

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n❌ ERROR: Port ${PORT} is already in use!`);
    console.error(`   Solution: Kill the process using port ${PORT} or change PORT in .env\n`);
    process.exit(1);
  } else {
    console.error(`\n❌ Server Error: ${error.message}\n`);
    process.exit(1);
  }
});

process.on('SIGTERM', () => {
  console.log('\n⚠️  SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    mongoose.connection.close(false, () => {
      console.log('✅ Database connection closed');
      process.exit(0);
    });
  });
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});
