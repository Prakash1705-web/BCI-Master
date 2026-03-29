/**
 * OTP Service
 * Handles OTP generation, storage, and verification
 */

const crypto = require('crypto');

/**
 * Generate a 6-digit random OTP
 * @returns {string} 6-digit OTP code
 */
function generateOTP() {
  const otp = crypto.randomInt(100000, 999999).toString();
  console.log(`✅ Generated OTP: ${otp}`);
  return otp;
}

/**
 * Create OTP record with expiry
 * @param {number} expiryMinutes - Minutes until OTP expires (default: 5)
 * @returns {object} OTP and expiry timestamp
 */
function createOTPRecord(expiryMinutes = 5) {
  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + expiryMinutes * 60 * 1000);

  return {
    otp,
    otpExpiry,
  };
}

/**
 * Verify OTP validity
 * @param {string} providedOTP - OTP provided by user
 * @param {string} storedOTP - OTP stored in database
 * @param {Date} otpExpiry - OTP expiry timestamp
 * @returns {object} Verification result with status and message
 */
function verifyOTP(providedOTP, storedOTP, otpExpiry) {
  // Check if OTP exists
  if (!storedOTP) {
    return {
      verified: false,
      message: 'No OTP found for this user',
    };
  }

  // Check if OTP expired
  if (new Date() > otpExpiry) {
    return {
      verified: false,
      message: 'OTP has expired',
    };
  }

  // Check if OTP matches
  if (providedOTP !== storedOTP) {
    return {
      verified: false,
      message: 'Invalid OTP code',
    };
  }

  return {
    verified: true,
    message: 'OTP verified successfully',
  };
}

/**
 * Format OTP for email display
 * @param {string} otp - OTP code
 * @returns {string} Formatted OTP with spaces
 */
function formatOTPForDisplay(otp) {
  return otp.replace(/(\d{2})/g, '$1 ').trim();
}

module.exports = {
  generateOTP,
  createOTPRecord,
  verifyOTP,
  formatOTPForDisplay,
};
