/**
 * IP Whitelist Middleware
 * Enforces network-centric access control
 */

const { AppError } = require('../utils/errorHandler');
const { getClientIP, isIPInRange, isOnsite } = require('../utils/ipValidator');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');
const User = require('../models/User');

/**
 * Check IP Whitelist
 * Validates if user's login IP is whitelisted
 */
const checkIPWhitelist = async (req, res, next) => {
  try {
    const clientIP = getClientIP(req);
    const userID = req.userID;

    if (!userID) {
      return next(
        new AppError(
          'User not authenticated',
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    // Fetch user from database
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

    // If user has allowed IPs configured, check against them
    if (user.allowedIPs && user.allowedIPs.length > 0) {
      const isWhitelisted = user.isIPWhitelisted(clientIP);

      if (!isWhitelisted) {
        console.warn(
          `⚠️ Access denied for user ${user.email} from IP ${clientIP}`
        );

        return next(
          new AppError(
            `Your IP (${clientIP}) is not whitelisted. Please contact administrator.`,
            HTTP_STATUS.FORBIDDEN,
            ERROR_CODES.IP_NOT_WHITELISTED
          )
        );
      }
    }

    // Attach client IP to request for later use
    req.clientIP = clientIP;
    next();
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
 * Enforce Onsite Access
 * Only allows access from office network
 */
const enforceOnsiteAccess = async (req, res, next) => {
  try {
    const clientIP = getClientIP(req);
    const userID = req.userID;

    if (!userID) {
      return next(
        new AppError(
          'User not authenticated',
          HTTP_STATUS.UNAUTHORIZED,
          ERROR_CODES.UNAUTHORIZED
        )
      );
    }

    // Fetch user from database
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

    // Check if user requires onsite access
    if (user.requireOnsiteAccess) {
      const officeRangeStart = process.env.OFFICE_IP_RANGE_START;
      const officeRangeEnd = process.env.OFFICE_IP_RANGE_END;

      const isAccessOnsite = isOnsite(clientIP, officeRangeStart, officeRangeEnd);

      if (!isAccessOnsite) {
        console.warn(
          `⚠️ Onsite-only user ${user.email} attempted access from IP ${clientIP} (not in office range)`
        );

        return next(
          new AppError(
            'This feature is only available from the office network',
            HTTP_STATUS.FORBIDDEN,
            ERROR_CODES.REMOTE_ACCESS_DENIED
          )
        );
      }
    }

    req.clientIP = clientIP;
    next();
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
 * Combined middleware: Check both IP whitelist and onsite requirements
 */
const enforceNetworkSecurity = async (req, res, next) => {
  await checkIPWhitelist(req, res, (err) => {
    if (err) return next(err);
    enforceOnsiteAccess(req, res, next);
  });
};

module.exports = {
  checkIPWhitelist,
  enforceOnsiteAccess,
  enforceNetworkSecurity,
};
