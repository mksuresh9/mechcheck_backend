const Joi = require('joi');
const { AppError } = require('../utils/errors');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((d) => d.message).join(', ');
      throw new AppError(messages, 400);
    }

    req.validatedData = value;
    next();
  };
};

// Validation schemas
const schemas = {
  // Auth
  login: Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
  }),

  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
    role: Joi.string().valid('customer', 'mechanic', 'admin').required(),
    city: Joi.string().min(2).max(50).required(),
    password: Joi.string().min(6).required(),
  }),

  // Vehicle
  addVehicle: Joi.object({
    vehicle_type: Joi.string().valid('car', 'bike').required(),
    brand: Joi.string().min(2).max(50).required(),
    model: Joi.string().min(1).max(50).required(),
    year: Joi.number().integer().min(1990).max(2100).required(),
    registration_number: Joi.string().min(5).max(20).required(),
  }),

  // Booking
  createBooking: Joi.object({
    vehicle_id: Joi.number().integer().required(),
    inspection_type: Joi.string().valid('quick', 'detailed', 'premium').required(),
    description: Joi.string().max(500),
  }),

  // Inspection
  createInspection: Joi.object({
    booking_id: Joi.number().integer().required(),
    items: Joi.array().items(
      Joi.object({
        category: Joi.string().required(),
        status: Joi.string().valid('good', 'fair', 'poor').required(),
        comments: Joi.string().max(500),
      })
    ),
  }),

  // Payment
  initiatePayment: Joi.object({
    booking_id: Joi.number().integer().required(),
    amount: Joi.number().positive().required(),
  }),
};

module.exports = { validate, schemas };
