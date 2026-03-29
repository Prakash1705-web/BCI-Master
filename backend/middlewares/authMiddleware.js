/**
 * Authentication Middleware
 * Verifies JWT tokens and protects routes
 */

const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

/**
 * Protect route - verify JWT token
 */
const protect = (req, res, next) => {
  try {
    // Get token from header
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
      return next(
        new AppError(
          'Not authorized to access this route',
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request
    req.user = decoded;
    req.userID = decoded.userID;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    return next(
      new AppError(
        'Not authorized to access this route',
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHORIZED
      )
    );
  }
};

/**
 * Optionally verify JWT (don't error if missing, just extract if present)
 */
const optionalProtect = (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      req.userID = decoded.userID;
      req.userRole = decoded.role;
    }

    next();
  } catch (error) {
    // Just pass through if token verification fails
    next();
  }
};

/**
 * Authorize by role
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError(
          'Not authorized to access this route',
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    if (!roles.includes(req.userRole)) {
      return next(
        new AppError(
          'Insufficient permissions',
          HTTP_STATUS.FORBIDDEN,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    next();
  };
};

/**
 * Generate JWT token
 */
const generateToken = (userID, email, role, expiresIn = '7d') => {
  return jwt.sign(
    {
      userID,
      email,
      role,
      iat: Date.now(),
    },
    process.env.JWT_SECRET,
    { expiresIn }
  );
};

module.exports = {
  protect,
  optionalProtect,
  authorize,
  generateToken,
};
