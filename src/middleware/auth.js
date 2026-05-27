const { verifyToken, decodeToken } = require('../utils/jwt');
const { AppError } = require('../utils/errors');

// Extract token from header
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7);
};

// Verify JWT middleware
const authenticate = (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      throw new AppError('No authentication token provided', 401);
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }
};

// Role-based access control
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError('Unauthorized access', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError('Insufficient permissions', 403);
    }

    next();
  };
};

module.exports = { authenticate, authorize, extractToken };
