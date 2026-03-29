/**
 * Validation Middleware
 * Input validation for API requests
 */

const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/errorHandler');
const { HTTP_STATUS, ERROR_CODES } = require('../utils/constants');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => ({
      field: err.param,
      message: err.msg,
    }));

    return next(
      new AppError(
        'Validation failed',
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_INPUT
      )
    );
  }

  next();
};

/**
 * Validate registration options request
 */
const validateRegistrationOptions = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Invalid name'),
  handleValidationErrors,
];

/**
 * Validate registration verification request
 */
const validateRegistrationVerify = [
  body('id').notEmpty().withMessage('Credential ID is required'),
  body('rawId').notEmpty().withMessage('Raw ID is required'),
  body('response.clientDataJSON')
    .notEmpty()
    .withMessage('Client data is required'),
  body('response.attestationObject')
    .notEmpty()
    .withMessage('Attestation object is required'),
  body('type').equals('public-key').withMessage('Invalid credential type'),
  body('deviceName').optional().trim(),
  handleValidationErrors,
];

/**
 * Validate login options request
 */
const validateLoginOptions = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  handleValidationErrors,
];

/**
 * Validate login verification request
 */
const validateLoginVerify = [
  body('id').notEmpty().withMessage('Credential ID is required'),
  body('rawId').notEmpty().withMessage('Raw ID is required'),
  body('response.clientDataJSON')
    .notEmpty()
    .withMessage('Client data is required'),
  body('response.authenticatorData')
    .notEmpty()
    .withMessage('Authenticator data is required'),
  body('type').equals('public-key').withMessage('Invalid credential type'),
  handleValidationErrors,
];

/**
 * Validate add IP request
 */
const validateAddIP = [
  body('ip')
    .isIP()
    .withMessage('Invalid IP address format')
    .notEmpty()
    .withMessage('IP address is required'),
  body('label')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Label too long'),
  handleValidationErrors,
];

/**
 * Validate remove IP request
 */
const validateRemoveIP = [
  body('ip')
    .isIP()
    .withMessage('Invalid IP address format')
    .notEmpty()
    .withMessage('IP address is required'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegistrationOptions,
  validateRegistrationVerify,
  validateLoginOptions,
  validateLoginVerify,
  validateAddIP,
  validateRemoveIP,
};
