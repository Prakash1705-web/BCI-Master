/**
 * User Controller
 * Handles user profile and IP management
 */

const User = require('../models/User');
const { getClientIP } = require('../utils/ipValidator');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

/**
 * @route   GET /user/profile
 * @desc    Get current user profile
 * @access  Private
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userID = req.userID;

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

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: user.getPublicProfile(),
        devices: user.devices.map((device) => ({
          id: device.id,
          deviceName: device.deviceName,
          registeredAt: device.registeredAt,
          lastUsed: device.lastUsed,
          transports: device.transports,
        })),
        allowedIPs: user.allowedIPs || [],
      },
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
 * @route   POST /user/add-ip
 * @desc    Add whitelisted IP for user
 * @access  Private
 */
exports.addAllowedIP = async (req, res, next) => {
  try {
    const { ip, label } = req.body;
    const userID = req.userID;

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

    // Check if IP already exists
    const ipExists = user.allowedIPs.some((item) => item.ip === ip);

    if (ipExists) {
      return next(
        new AppError(
          'IP already whitelisted',
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.INVALID_INPUT
        )
      );
    }

    // Add IP
    await user.addAllowedIP(ip, label || 'Added IP');

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'IP whitelisted successfully',
      data: {
        allowedIPs: user.allowedIPs,
      },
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
 * @route   DELETE /user/remove-ip
 * @desc    Remove whitelisted IP
 * @access  Private
 */
exports.removeAllowedIP = async (req, res, next) => {
  try {
    const { ip } = req.body;
    const userID = req.userID;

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

    // Remove IP
    await user.removeAllowedIP(ip);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'IP removed successfully',
      data: {
        allowedIPs: user.allowedIPs,
      },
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
 * @route   GET /user/allowed-ips
 * @desc    Get user's whitelisted IPs
 * @access  Private
 */
exports.getAllowedIPs = async (req, res, next) => {
  try {
    const userID = req.userID;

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

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Allowed IPs retrieved',
      data: {
        allowedIPs: user.allowedIPs || [],
        totalIPs: (user.allowedIPs || []).length,
      },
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
 * @route   POST /user/enable-onsite-access
 * @desc    Require user to access only from office network
 * @access  Private
 */
exports.enableOnsiteOnlyAccess = async (req, res, next) => {
  try {
    const userID = req.userID;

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

    user.requireOnsiteAccess = true;
    await user.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Onsite-only access enabled',
      data: {
        requireOnsiteAccess: user.requireOnsiteAccess,
      },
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
 * @route   POST /user/disable-onsite-access
 * @desc    Allow user to access from anywhere
 * @access  Private
 */
exports.disableOnsiteOnlyAccess = async (req, res, next) => {
  try {
    const userID = req.userID;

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

    user.requireOnsiteAccess = false;
    await user.save();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Onsite-only access disabled',
      data: {
        requireOnsiteAccess: user.requireOnsiteAccess,
      },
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
 * @route   GET /user/devices
 * @desc    Get user's registered WebAuthn devices
 * @access  Private
 */
exports.getDevices = async (req, res, next) => {
  try {
    const userID = req.userID;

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

    const devices = user.devices.map((device) => ({
      id: device.id,
      deviceName: device.deviceName,
      registeredAt: device.registeredAt,
      lastUsed: device.lastUsed,
      transports: device.transports,
      isBackupEligible: device.isBackupEligible,
      isBackupAuthenticated: device.isBackupAuthenticated,
    }));

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Devices retrieved',
      data: {
        devices,
        totalDevices: devices.length,
      },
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
 * @route   POST /user/current-ip
 * @desc    Get current client IP
 * @access  Private
 */
exports.getCurrentIP = (req, res, next) => {
  try {
    const clientIP = getClientIP(req);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Current IP retrieved',
      data: {
        currentIP: clientIP,
      },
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
