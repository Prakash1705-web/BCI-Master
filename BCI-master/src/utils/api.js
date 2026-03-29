/**
 * API Integration Layer
 * Handles all WebAuthn and authentication API calls
 * Uses proxy configured in vite.config.js -> backend at http://localhost:5000
 */

const API_BASE = '/api'; // Uses Vite proxy to http://localhost:5000

/**
 * Generic fetch wrapper with error handling
 * @param {string} endpoint - API endpoint path
 * @param {object} options - Fetch options (method, body, etc)
 * @returns {Promise} Response JSON
 */
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`❌ API Error [${response.status}]:`, data);
      throw new Error(data.error?.message || 'API request failed');
    }

    console.log(`✅ API Response [${response.status}]:`, data);
    return data;
  } catch (error) {
    console.error(`🔴 API Call Failed (${url}):`, error.message);
    throw error;
  }
}

/**
 * EMAIL OTP - Step 1: Send OTP to email
 * @param {string} email - User email
 * @returns {Promise} OTP send response
 */
export async function sendOTP(email) {
  console.log('📧 Sending OTP to email...');
  
  return apiCall('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * EMAIL OTP - Step 2: Verify OTP code
 * @param {string} email - User email
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise} OTP verification result
 */
export async function verifyOTP(email, otp) {
  console.log('✅ Verifying OTP code...');
  
  return apiCall('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({
      email,
      otp,
    }),
  });
}

/**
 * REGISTRATION - Step 1: Get registration options from backend
 * @param {string} email - User email
 * @param {string} name - User full name
 * @returns {Promise} Registration options
 */
export async function getRegistrationOptions(email, name) {
  console.log('📋 Requesting registration options...');
  
  return apiCall('/auth/register-options', {
    method: 'POST',
    body: JSON.stringify({
      email,
      name,
    }),
  });
}

/**
 * REGISTRATION - Step 2: Send verified registration to backend
 * @param {string} email - User email
 * @param {object} registrationResponse - Response from startRegistration()
 * @returns {Promise} Registration verification result
 */
export async function verifyRegistration(email, registrationResponse) {
  console.log('🔐 Verifying registration response...');
  
  return apiCall('/auth/register-verify', {
    method: 'POST',
    body: JSON.stringify({
      email,
      registrationResponse,
    }),
  });
}

/**
 * LOGIN - Step 1: Get authentication options from backend
 * @param {string} email - User email
 * @returns {Promise} Authentication options
 */
export async function getAuthenticationOptions(email) {
  console.log('📋 Requesting authentication options...');
  
  return apiCall('/auth/login-options', {
    method: 'POST',
    body: JSON.stringify({
      email,
    }),
  });
}

/**
 * LOGIN - Step 2: Send authenticated response to backend
 * @param {string} email - User email
 * @param {object} authenticationResponse - Response from startAuthentication()
 * @returns {Promise} Authentication verification result with token
 */
export async function verifyAuthentication(email, authenticationResponse) {
  console.log('🔑 Verifying authentication response...');
  
  return apiCall('/auth/login-verify', {
    method: 'POST',
    body: JSON.stringify({
      email,
      authenticationResponse,
    }),
  });
}

/**
 * Helper: Convert ArrayBuffer to Base64URL string
 * @param {ArrayBuffer} buffer - Buffer to convert
 * @returns {string} Base64URL encoded string
 */
export function bufferToBase64url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Helper: Convert Base64URL string to ArrayBuffer
 * @param {string} base64url - Base64URL encoded string
 * @returns {ArrayBuffer} Decoded buffer
 */
export function base64urlToBuffer(base64url) {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export default {
  sendOTP,
  verifyOTP,
  getRegistrationOptions,
  verifyRegistration,
  getAuthenticationOptions,
  verifyAuthentication,
  bufferToBase64url,
  base64urlToBuffer,
};
