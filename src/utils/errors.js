// Custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Common errors
const ERRORS = {
  UNAUTHORIZED: new AppError('Unauthorized access', 401),
  FORBIDDEN: new AppError('Forbidden', 403),
  NOT_FOUND: new AppError('Resource not found', 404),
  CONFLICT: new AppError('Resource already exists', 409),
  VALIDATION_ERROR: (message) => new AppError(message, 400),
  SERVER_ERROR: new AppError('Internal server error', 500),
};

// Response formatter
const sendResponse = (res, data, statusCode = 200, message = 'Success') => {
  res.status(statusCode).json({
    success: statusCode < 400,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

// Error response formatter
const sendError = (res, error) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  console.error(`[Error] ${statusCode}: ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'production' ? undefined : error.stack,
    timestamp: new Date().toISOString(),
  });
};

module.exports = { AppError, ERRORS, sendResponse, sendError };
