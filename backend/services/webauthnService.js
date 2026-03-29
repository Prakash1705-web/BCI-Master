/**
 * WebAuthn Service
 * Handles all WebAuthn registration and authentication operations
 * Uses @simplewebauthn/server library
 */

const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require('@simplewebauthn/server');
const crypto = require('crypto');

/**
 * Convert base64url string to Buffer
 * @param {string} base64url - Base64url encoded string
 * @returns {Buffer} Decoded buffer
 */
function base64urlToBuffer(base64url) {
  // Convert base64url to base64
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  // Add padding
  const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=');
  return Buffer.from(padded, 'base64');
}

/**
 * Convert Buffer to base64url string
 * @param {Buffer} buffer - Buffer to encode
 * @returns {string} Base64url encoded string
 */
function bufferToBase64url(buffer) {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

/**
 * Generate WebAuthn Registration Options
 * Called when user initiates device registration
 */
async function generateRegistrationOptionsForUser(userID, userName, userEmail) {
  try {
    const options = await generateRegistrationOptions({
      rpID: process.env.RP_ID || 'localhost',
      rpName: process.env.RP_NAME || 'BCI Authentication',
      userID: userID.toString(), // Convert MongoDB ObjectId to string
      userName: userName,
      userDisplayName: userEmail,
      // Require resident key for better UX (passwordless)
      residentKey: 'preferred',
      // Accept both platform (fingerprint/face) and cross-platform (security keys)
      authenticatorSelection: {
        authenticatorAttachment: 'cross-platform', // or 'platform' for device-specific
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      // Attestation: 'none' for privacy, 'direct' for security
      attestationType: 'direct',
      // Support for credential hints
      hints: ['security-key', 'client-device', 'hybrid'],
      timeout: 60000, // 60 seconds
      supportedAlgorithmIDs: [-7, -257], // ES256 and RS256
    });

    return options;
  } catch (error) {
    throw new Error(`Failed to generate registration options: ${error.message}`);
  }
}

/**
 * Verify WebAuthn Registration Response
 * Called after user completes device registration
 */
async function verifyRegistration(
  userID,
  registrationResponse,
  expectedChallenge,
  expectedOrigin
) {
  try {
    // Convert expected challenge back from base64url if it's a string
    let expectedChallengeBuffer = expectedChallenge;
    if (typeof expectedChallenge === 'string') {
      expectedChallengeBuffer = base64urlToBuffer(expectedChallenge);
    }

    const verification = await verifyRegistrationResponse({
      response: registrationResponse,
      expectedChallenge: expectedChallengeBuffer,
      expectedOrigin: expectedOrigin,
      expectedRPID: process.env.RP_ID || 'localhost',
      supportedAlgorithmIDs: [-7, -257],
    });

    if (!verification.verified) {
      throw new Error('Registration verification failed');
    }

    // Extract credential information for storage
    const credentialIDBuffer = base64urlToBuffer(registrationResponse.id);

    const credentialPublicKeyBuffer = Buffer.from(
      verification.registrationInfo.credentialPublicKey
    );

    return {
      verified: true,
      credentialID: credentialIDBuffer,
      credentialPublicKey: credentialPublicKeyBuffer,
      counter: verification.registrationInfo.counter || 0,
      transports: registrationResponse.response.transports || [],
      credentialDeviceType: verification.registrationInfo.credentialDeviceType,
      credentialBackedUp: verification.registrationInfo.credentialBackedUp,
    };
  } catch (error) {
    throw new Error(`Registration verification failed: ${error.message}`);
  }
}

/**
 * Generate WebAuthn Authentication Options
 * Called when user initiates login
 */
async function generateAuthenticationOptionsForUser(allowCredentials) {
  try {
    const options = await generateAuthenticationOptions({
      rpID: process.env.RP_ID || 'localhost',
      // Allow specific credentials or all if empty
      allowCredentials: allowCredentials || [],
      userVerification: 'preferred',
      timeout: 60000,
    });

    return options;
  } catch (error) {
    throw new Error(`Failed to generate authentication options: ${error.message}`);
  }
}

/**
 * Verify WebAuthn Authentication Response
 * Called after user completes biometric authentication
 */
async function verifyAuthentication(
  authenticationResponse,
  expectedChallenge,
  expectedOrigin,
  credentialPublicKey,
  credentialCounter
) {
  try {
    // Convert expected challenge back from base64url if it's a string
    let expectedChallengeBuffer = expectedChallenge;
    if (typeof expectedChallenge === 'string') {
      expectedChallengeBuffer = base64urlToBuffer(expectedChallenge);
    }

    const verification = await verifyAuthenticationResponse({
      response: authenticationResponse,
      expectedChallenge: expectedChallengeBuffer,
      expectedOrigin: expectedOrigin,
      expectedRPID: process.env.RP_ID || 'localhost',
      credential: {
        id: base64urlToBuffer(authenticationResponse.id),
        publicKey: credentialPublicKey,
        counter: credentialCounter,
        transports: authenticationResponse.response.transports,
      },
      requireUserVerification: false,
    });

    if (!verification.verified) {
      throw new Error('Authentication verification failed');
    }

    // Check if counter has been properly incremented
    const counterValid =
      verification.authenticationInfo.newCounter > credentialCounter;

    if (!counterValid) {
      throw new Error('Credential counter mismatch - possible cloned device');
    }

    return {
      verified: true,
      newCounter: verification.authenticationInfo.newCounter,
      signCount: verification.authenticationInfo.signCount,
    };
  } catch (error) {
    throw new Error(`Authentication verification failed: ${error.message}`);
  }
}

/**
 * Generate challenge for WebAuthn (random bytes)
 * Challenge prevents replay attacks
 */
function generateChallenge() {
  // Generate 32 random bytes using Node.js crypto
  return crypto.randomBytes(32);
}

module.exports = {
  generateRegistrationOptionsForUser,
  verifyRegistration,
  generateAuthenticationOptionsForUser,
  verifyAuthentication,
  generateChallenge,
  base64urlToBuffer,
  bufferToBase64url,
};
