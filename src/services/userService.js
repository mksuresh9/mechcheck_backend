const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/jwt');
const { AppError } = require('../utils/errors');

class UserService {
  // Register new user
  async register(userData) {
    const { name, email, phone, role, city, password } = userData;

    // Check if user exists
    const { data: existingUser, error: checkError } = await supabase
      .from('app_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      throw new AppError('User with this email already exists', 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const { data, error } = await supabase
      .from('app_users')
      .insert([
        {
          name,
          email,
          phone,
          role,
          city,
          password_hash: hashedPassword,
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    const user = data[0];

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  // Login user
  async login(username, password) {
    // Check if user exists (by email or username)
    const { data: users, error } = await supabase
      .from('app_users')
      .select('*')
      .or(`email.eq.${username},name.eq.${username}`);

    if (error || !users || users.length === 0) {
      throw new AppError('Invalid credentials', 401);
    }

    const user = users[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash || '');

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  // Get user by ID
  async getUserById(userId) {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      throw new AppError('User not found', 404);
    }

    return this.sanitizeUser(data);
  }

  // Update user profile
  async updateProfile(userId, updateData) {
    const { data, error } = await supabase
      .from('app_users')
      .update(updateData)
      .eq('id', userId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return this.sanitizeUser(data[0]);
  }

  // Get all users (admin only)
  async getAllUsers(filters = {}) {
    let query = supabase.from('app_users').select('*');

    if (filters.role) {
      query = query.eq('role', filters.role);
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data.map((user) => this.sanitizeUser(user));
  }

  // Sanitize user data (remove sensitive info)
  sanitizeUser(user) {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  }
}

module.exports = new UserService();
