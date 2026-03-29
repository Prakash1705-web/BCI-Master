/**
 * Authentication Routes
 * WebAuthn registration and login endpoints
 */

const express = require('express');
const {
  getRegistrationOptions,
  verifyRegistration,
  getLoginOptions,
  verifyLogin,
  logout,
  sendOTP,
  verifyOTP,
  register,
  login,
} = require('../controllers/authController');
const {
  validateRegistrationOptions,
  validateRegistrationVerify,
  validateLoginOptions,
  validateLoginVerify,
} = require('../middlewares/validationMiddleware');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

/**
 * Public Routes
 */

// OTP Email Verification
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);

// Password-based auth
router.post('/register', register);
router.post('/login', login);

// Step 1: Get registration options
router.post('/register-options', validateRegistrationOptions, getRegistrationOptions);

// Step 2: Verify registration and create account
router.post('/register-verify', validateRegistrationVerify, verifyRegistration);

// Step 1: Get login/authentication options
router.post('/login-options', validateLoginOptions, getLoginOptions);

// Step 2: Verify authentication and login
router.post('/login-verify', validateLoginVerify, verifyLogin);

/**
 * Protected Routes
 */

// Logout
router.post('/logout', protect, logout);

module.exports = router;
