/**
 * Custom Error Handler Class
 * Provides structured error responses
 */

const { HTTP_STATUS } = require('./constants');

class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.timestamp = new Date().toISOString();

    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      success: false,
      error: {
        message: this.message,
        code: this.code,
        statusCode: this.statusCode,
        timestamp: this.timestamp,
      },
    };
  }
}

// Error handling middleware
const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // Log error for debugging
  console.error('Error:', {
    message: err.message,
    code: err.code,
    statusCode: err.statusCode,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Default to generic error if not AppError
  if (!(error instanceof AppError)) {
    error = new AppError(
      'Something went wrong',
      HTTP_STATUS.INTERNAL_ERROR,
      'INTERNAL_ERROR'
    );
  }

  res.status(error.statusCode).json(error.toJSON());
};

module.exports = {
  AppError,
  errorMiddleware,
};
