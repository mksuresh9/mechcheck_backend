const userService = require('../services/userService');
const { sendResponse } = require('../utils/errors');

class AuthController {
  // Register
  async register(req, res, next) {
    try {
      const result = await userService.register(req.validatedData);
      sendResponse(res, result, 201, 'User registered successfully');
    } catch (error) {
      next(error);
    }
  }

  // Login
  async login(req, res, next) {
    try {
      const { username, password } = req.validatedData;
      const result = await userService.login(username, password);
      sendResponse(res, result, 200, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  // Get current user
  async getCurrentUser(req, res, next) {
    try {
      const user = await userService.getUserById(req.user.id);
      sendResponse(res, user, 200, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Update profile
  async updateProfile(req, res, next) {
    try {
      const user = await userService.updateProfile(req.user.id, req.body);
      sendResponse(res, user, 200, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
