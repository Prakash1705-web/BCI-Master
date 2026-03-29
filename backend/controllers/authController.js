/**
 * Authentication Controller
 * Handles WebAuthn registration and login flows
 */

const User = require('../models/User');
const webauthnService = require('../services/webauthnService');
const { generateToken } = require('../middlewares/authMiddleware');
const { getClientIP } = require('../utils/ipValidator');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');
const otpService = require('../services/otpService');
const emailService = require('../services/emailService');
const { sendOTPEmail } = require('../services/emailService');

/**
 * @route   POST /auth/register-options
 * @desc    Generate registration options for new user
 * @access  Public
 */
exports.getRegistrationOptions = async (req, res, next) => {
  try {
    const { email, name } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      return next(
        new AppError(
          'User already exists with this email',
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Create new user (not yet saved)
    user = new User({
      email,
      name,
    });

    // Generate WebAuthn registration options
    const options = await webauthnService.generateRegistrationOptionsForUser(
      user._id,
      name,
      email
    );

    // Generate and store challenge for verification later
    const challenge = webauthnService.generateChallenge();
    user.webauthnIDBytes = challenge;

    // Save user with challenge
    await user.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Registration options generated',
      data: {
        options: {
          ...options,
          challenge: options.challenge,
        },
        userID: user._id,
      },
    });
  } catch (error) {
    console.error('Registration Options Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/register-verify
 * @desc    Verify WebAuthn registration response
 * @access  Public
 */
exports.verifyRegistration = async (req, res, next) => {
  try {
    const { userID, registrationResponse, deviceName } = req.body;

    // Find user
    const user = await User.findById(userID);

    if (!user) {
      return next(
        new AppError(
          'User not found',
          HTTP_STATUS.NOT_FOUND,
          ERROR_CODES.USER_NOT_FOUND
        )
      );
    }

    // Get expected challenge from user document
    const expectedChallenge = user.webauthnIDBytes;

    if (!expectedChallenge) {
      return next(
        new AppError(
          'Challenge not found for user',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Verify the registration response
    const verification = await webauthnService.verifyRegistration(
      user._id,
      registrationResponse,
      expectedChallenge,
      process.env.ORIGIN || 'http://localhost:3000'
    );

    if (!verification.verified) {
      return next(
        new AppError(
          'Registration verification failed',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_CREDENTIAL
        )
      );
    }

    // Register device to user
    await user.registerDevice(
      verification.credentialID,
      verification.credentialPublicKey,
      verification.transports || [],
      deviceName || 'My Device'
    );

    // Clear challenge
    user.webauthnIDBytes = null;
    user.isEmailVerified = true;

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id, user.email, user.role);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: user.getPublicProfile(),
        token,
      },
    });
  } catch (error) {
    console.error('Registration Verification Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/login-options
 * @desc    Generate authentication options for login
 * @access  Public
 */
exports.getLoginOptions = async (req, res, next) => {
  try {
    const { email } = req.body;
    const clientIP = getClientIP(req);

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists
      return next(
        new AppError(
          'Invalid email or no registered devices',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Check if account is locked
    if (user.isLocked()) {
      return next(
        new AppError(
          'Account temporarily locked due to too many failed attempts',
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    // Check if user has any registered devices
    if (!user.devices || user.devices.length === 0) {
      return next(
        new AppError(
          'No registered devices found for this user',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Convert device credential IDs to format expected by WebAuthn
    const allowCredentials = user.devices.map((device) => ({
      id: device.credentialID.toString('base64url'),
      type: 'public-key',
      transports: device.transports,
    }));

    // Generate authentication options
    const options = await webauthnService.generateAuthenticationOptionsForUser(
      allowCredentials
    );

    // Store challenge temporarily (you might want to use Redis for this in production)
    user.webauthnIDBytes = Buffer.from(options.challenge);
    await user.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login options generated',
      data: {
        options: {
          ...options,
          challenge: options.challenge,
        },
        clientIP,
      },
    });
  } catch (error) {
    console.error('Login Options Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/login-verify
 * @desc    Verify WebAuthn authentication response and login user
 * @access  Public
 */
exports.verifyLogin = async (req, res, next) => {
  try {
    const { email, authenticationResponse } = req.body;
    const clientIP = getClientIP(req);

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return next(
        new AppError(
          'User not found',
          HTTP_STATUS.NOT_FOUND,
          ERROR_CODES.USER_NOT_FOUND
        )
      );
    }

    // Check if account is locked
    if (user.isLocked()) {
      return next(
        new AppError(
          'Account temporarily locked due to too many failed attempts',
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    try {
      // Extract credential ID from response using helper function
      const { base64urlToBuffer } = webauthnService;
      const credentialIDBuffer = base64urlToBuffer(authenticationResponse.id);

      // Find the device used
      const device = user.devices.find((d) =>
        d.credentialID.equals(credentialIDBuffer)
      );

      if (!device) {
        await user.recordFailedLogin();
        return next(
          new AppError(
            'Credential not found for user',
            HTTP_STATUS.UNAUTHORIZED,
            ERROR_CODES.INVALID_CREDENTIAL
          )
        );
      }

      // Get expected challenge
      const expectedChallenge = user.webauthnIDBytes;

      if (!expectedChallenge) {
        return next(
          new AppError(
            'Challenge not found',
            HTTP_STATUS.BAD_REQUEST,
            ERROR_CODES.INVALID_INPUT
          )
        );
      }

      // Verify authentication response
      const verification = await webauthnService.verifyAuthentication(
        authenticationResponse,
        expectedChallenge,
        process.env.ORIGIN || 'http://localhost:3000',
        device.credentialPublicKey,
        device.counter
      );

      if (!verification.verified) {
        await user.recordFailedLogin();
        return next(
          new AppError(
            'Authentication verification failed',
            HTTP_STATUS.UNAUTHORIZED,
            ERROR_CODES.INVALID_CREDENTIAL
          )
        );
      }

      // ===== NETWORK SECURITY CHECKS =====

      // 1. Check IP Whitelist
      if (user.allowedIPs && user.allowedIPs.length > 0) {
        const isWhitelisted = user.isIPWhitelisted(clientIP);

        if (!isWhitelisted) {
          console.warn(
            `⚠️ Login blocked for user ${user.email} from non-whitelisted IP: ${clientIP}`
          );
          await user.recordFailedLogin();

          return next(
            new AppError(
              `Your IP (${clientIP}) is not whitelisted. Please contact administrator.`,
              HTTP_STATUS.FORBIDDEN,
              ERROR_CODES.IP_NOT_WHITELISTED
            )
          );
        }
      }

      // 2. Check Onsite Requirement
      if (user.requireOnsiteAccess) {
        const { isOnsite } = require('../utils/ipValidator');
        const officeRangeStart = process.env.OFFICE_IP_RANGE_START;
        const officeRangeEnd = process.env.OFFICE_IP_RANGE_END;

        const isAccessOnsite = isOnsite(
          clientIP,
          officeRangeStart,
          officeRangeEnd
        );

        if (!isAccessOnsite) {
          console.warn(
            `⚠️ Onsite-only user ${user.email} tried to login from remote IP: ${clientIP}`
          );
          await user.recordFailedLogin();

          return next(
            new AppError(
              'This account requires access from the office network only',
              HTTP_STATUS.FORBIDDEN,
              ERROR_CODES.REMOTE_ACCESS_DENIED
            )
          );
        }
      }

      // Update device counter and last used time
      device.counter = verification.newCounter;
      device.lastUsed = new Date();

      // Record successful login
      await user.recordSuccessfulLogin(clientIP);

      // Clear challenge
      user.webauthnIDBytes = null;
      await user.save();

      // Generate JWT token
      const token = generateToken(user._id, user.email, user.role);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        message: 'Login successful',
        data: {
          user: user.getPublicProfile(),
          token,
          clientIP,
        },
      });
    } catch (verificationError) {
      console.error('Verification Error:', verificationError);
      await user.recordFailedLogin();

      next(
        new AppError(
          verificationError.message,
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.INVALID_CREDENTIAL
        )
      );
    }
  } catch (error) {
    console.error('Login Verification Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/logout
 * @desc    Logout user (invalidate token on client side)
 * @access  Private
 */
exports.logout = (req, res, next) => {
  try {
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logged out successfully',
      data: {},
    });
  } catch (error) {
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/send-otp
 * @desc    Generate and send OTP to user email
 * @access  Public
 */
exports.sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    console.log('\n📧 === OTP REQUEST RECEIVED ===');
    console.log('Email:', email);

    // Validate email
    if (!email) {
      console.warn('❌ Email validation failed: no email provided');
      return next(
        new AppError(
          'Email is required',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    console.log('✅ Email validation passed');

    // Find user or create temporary record
    let user = await User.findOne({ email });

    // If user doesn't exist, create a new one
    if (!user) {
      console.log('👤 Creating new user record for:', email);
      user = new User({
        email,
        name: email.split('@')[0], // Use email prefix as temporary name
      });
    } else {
      console.log('👤 Found existing user');
    }

    // Generate OTP
    console.log('🔐 Generating OTP...');
    const { otp, otpExpiry } = otpService.createOTPRecord(5); // 5 minutes expiry
    console.log('🔐 OTP Generated:', otp);
    console.log('⏱️  OTP Expiry:', otpExpiry);

    // Store OTP in database
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    user.otpAttempts = 0; // Reset attempts when sending new OTP
    await user.save();
    console.log('💾 OTP stored in database');

    // Send OTP via email
    try {
      console.log('📨 Sending OTP email to:', email);
      await sendOTPEmail(email, otp, user.name || 'User');
      console.log('✅ OTP email sent successfully!\n');
    } catch (emailError) {
      console.error('❌ Email sending failed:', emailError.message);
      console.error('📧 Stack:', emailError.stack);
      return next(
        new AppError(
          `Failed to send OTP: ${emailError.message}`,
          HTTP_STATUS.INTERNAL_ERROR,
          ERROR_CODES.INTERNAL_ERROR
        )
      );
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'OTP sent successfully to your email',
      data: {
        email,
        expiryMinutes: 5,
        note: 'Check your email for the verification code',
      },
    });
  } catch (error) {
    console.error('Send OTP Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /auth/verify-otp
 * @desc    Verify OTP and create/authenticate user
 * @access  Public
 */
exports.verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const clientIP = getClientIP(req);

    // Validate input
    if (!email || !otp) {
      return next(
        new AppError(
          'Email and OTP are required',
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return next(
        new AppError(
          'User not found. Please send OTP first.',
          HTTP_STATUS.NOT_FOUND,
          ERROR_CODES.USER_NOT_FOUND
        )
      );
    }

    // Check if too many failed attempts
    if (user.otpAttempts >= 5) {
      return next(
        new AppError(
          'Too many failed attempts. Please request a new OTP.',
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.MAX_ATTEMPTS_EXCEEDED
        )
      );
    }

    // Verify OTP
    const verification = otpService.verifyOTP(otp, user.otp, user.otpExpiry);

    if (!verification.verified) {
      // Increment failed attempts
      await user.incrementOTPAttempts();

      return next(
        new AppError(
          verification.message,
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // OTP is valid - mark email as verified and clear OTP
    user.isEmailVerified = true;
    await user.clearOTP();

    // Log successful verification
    console.log(`✅ Email verified for user: ${email} from IP: ${clientIP}`);

    // Generate JWT token
    const token = generateToken(user._id, user.email, user.role);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: user.getPublicProfile(),
        token,
        nextStep: 'register-biometric', // Guide frontend to biometric registration
      },
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    next(
      new AppError(
        error.message,
        HTTP_STATUS.INTERNAL_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      )
    );
  }
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user with password
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(
        new AppError('User already exists', HTTP_STATUS.CONFLICT, ERROR_CODES.INVALID_INPUT)
      );
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id, user.email, user.role);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.getPublicProfile(),
        token,
      },
    });
  } catch (error) {
    next(
      new AppError(error.message, HTTP_STATUS.INTERNAL_ERROR, ERROR_CODES.INTERNAL_ERROR)
    );
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Login user with email and password
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const clientIP = getClientIP(req);

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return next(
        new AppError('Invalid credentials', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.INVALID_CREDENTIAL)
      );
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(
        new AppError('Invalid credentials', HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.INVALID_CREDENTIAL)
      );
    }

    // Record successful login
    await user.recordSuccessfulLogin(clientIP);

    // Generate JWT token
    const token = generateToken(user._id, user.email, user.role);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.getPublicProfile(),
        token,
      },
    });
  } catch (error) {
    next(
      new AppError(error.message, HTTP_STATUS.INTERNAL_ERROR, ERROR_CODES.INTERNAL_ERROR)
    );
  }
};
