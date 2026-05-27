const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../validators/validation');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Public routes
router.post('/register', validate(schemas.register), asyncHandler((req, res, next) => authController.register(req, res, next)));
router.post('/login', validate(schemas.login), asyncHandler((req, res, next) => authController.login(req, res, next)));

// Protected routes
router.get('/me', authenticate, asyncHandler((req, res, next) => authController.getCurrentUser(req, res, next)));
router.put('/profile', authenticate, asyncHandler((req, res, next) => authController.updateProfile(req, res, next)));

module.exports = router;
