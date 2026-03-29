/**
 * User Model
 * Stores user data, WebAuthn credentials, and security preferences
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES } = require('../utils/constants');

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
    },
    // Role-based access
    role: {
      type: String,
      enum: [ROLES.ADMIN, ROLES.USER, ROLES.MANAGER],
      default: ROLES.USER,
    },

    // WebAuthn Credentials (Biometric/Security Keys)
    devices: [
      {
        id: mongoose.Schema.Types.ObjectId,
        credentialID: {
          type: Buffer,
          required: true,
        },
        credentialPublicKey: {
          type: Buffer,
          required: true,
        },
        counter: {
          type: Number,
          default: 0,
        },
        transports: [String],
        deviceName: String,
        registeredAt: {
          type: Date,
          default: Date.now,
        },
        lastUsed: Date,
        isBackupEligible: Boolean,
        isBackupAuthenticated: Boolean,
      },
    ],

    // IP Whitelisting - allowed IPs for access
    allowedIPs: [
      {
        ip: {
          type: String,
          required: true,
          match: [
            /^(\d{1,3}\.){3}\d{1,3}$/,
            'Please provide a valid IP address',
          ],
        },
        label: String,
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Network Security
    lastLoginIP: String,
    lastLoginAt: Date,
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockoutUntil: Date,

    // Accessibility flags
    requireOnsiteAccess: {
      type: Boolean,
      default: false, // If true, user must access from office network only
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },

    // OTP Verification
    otp: {
      type: String,
      default: null,
    },
    otpExpiry: {
      type: Date,
      default: null,
    },
    otpAttempts: {
      type: Number,
      default: 0,
    },

    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    // Metadata
    webauthnIDBytes: Buffer, // Temporary storage for WebAuthn challenge
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Indexes for optimization
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ 'allowedIPs.ip': 1 });
userSchema.index({ createdAt: -1 });

// Methods

/**
 * Get user public profile (safe data to send to client)
 */
userSchema.methods.getPublicProfile = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    isEmailVerified: this.isEmailVerified,
    devicesCount: this.devices.length,
    allowedIPsCount: this.allowedIPs.length,
    lastLoginIP: this.lastLoginIP,
    lastLoginAt: this.lastLoginAt,
    requireOnsiteAccess: this.requireOnsiteAccess,
  };
};

/**
 * Check if user account is locked (too many failed attempts)
 */
userSchema.methods.isLocked = function () {
  if (!this.lockoutUntil) return false;

  if (new Date() > this.lockoutUntil) {
    // Lockout expired, reset attempts
    this.loginAttempts = 0;
    this.lockoutUntil = null;
    return false;
  }

  return true;
};

/**
 * Increment failed login attempts and lock if necessary
 */
userSchema.methods.recordFailedLogin = async function () {
  this.loginAttempts += 1;

  // Lock account after 5 failed attempts for 30 minutes
  if (this.loginAttempts >= 5) {
    this.lockoutUntil = new Date(Date.now() + 30 * 60 * 1000);
  }

  return this.save();
};

/**
 * Reset login attempts on successful login
 */
userSchema.methods.recordSuccessfulLogin = async function (ip) {
  this.loginAttempts = 0;
  this.lockoutUntil = null;
  this.lastLoginIP = ip;
  this.lastLoginAt = new Date();

  return this.save();
};

/**
 * Compare password for authentication
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Add a whitelisted IP
 */
userSchema.methods.addAllowedIP = async function (ip, label) {
  // Check if IP already exists
  if (this.allowedIPs.some((item) => item.ip === ip)) {
    throw new Error('IP already whitelisted');
  }

  this.allowedIPs.push({
    ip,
    label,
    addedAt: new Date(),
  });

  return this.save();
};

/**
 * Remove a whitelisted IP
 */
userSchema.methods.removeAllowedIP = async function (ip) {
  this.allowedIPs = this.allowedIPs.filter((item) => item.ip !== ip);
  return this.save();
};

/**
 * Check if IP is whitelisted
 */
userSchema.methods.isIPWhitelisted = function (ip) {
  if (this.allowedIPs.length === 0) return true; // No restrictions if empty
  return this.allowedIPs.some((item) => item.ip === ip);
};

/**
 * Register a WebAuthn device
 */
userSchema.methods.registerDevice = async function (
  credentialID,
  credentialPublicKey,
  transports,
  deviceName
) {
  this.devices.push({
    id: new mongoose.Types.ObjectId(),
    credentialID,
    credentialPublicKey,
    counter: 0,
    transports,
    deviceName,
    registeredAt: new Date(),
  });

  return this.save();
};

/**
 * Get device by credential ID
 */
userSchema.methods.getDevice = function (credentialID) {
  return this.devices.find(
    (device) =>
      device.credentialID.equals &&
      device.credentialID.equals(credentialID)
  );
};

/**
 * Check if OTP is valid and not expired
 */
userSchema.methods.isOTPValid = function (otp) {
  if (!this.otp) return false;
  if (!this.otpExpiry) return false;

  // Check if OTP expired
  if (new Date() > this.otpExpiry) {
    return false;
  }

  // Check OTP matches (in plain text comparison for simplicity)
  return this.otp === otp;
};

/**
 * Clear OTP after verification
 */
userSchema.methods.clearOTP = async function () {
  this.otp = null;
  this.otpExpiry = null;
  this.otpAttempts = 0;
  return this.save();
};

/**
 * Increment OTP attempts
 */
userSchema.methods.incrementOTPAttempts = async function () {
  this.otpAttempts += 1;
  
  // Limit attempts (lock after 5 failed attempts)
  if (this.otpAttempts >= 5) {
    this.otpExpiry = new Date(0); // Immediately expire OTP
  }
  
  return this.save();
};

const User = mongoose.model('User', userSchema);

module.exports = User;
