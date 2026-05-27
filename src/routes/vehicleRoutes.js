const express = require('express');
const { VehicleController, BookingController } = require('../controllers/vehicleController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../validators/validation');
const asyncHandler = require('../utils/asyncHandler');

const vehicleRouter = express.Router();
const bookingRouter = express.Router();

// Vehicle routes (all protected)
vehicleRouter.post('/', authenticate, validate(schemas.addVehicle), asyncHandler((req, res, next) =>
  VehicleController.addVehicle(req, res, next)
));
vehicleRouter.get('/', authenticate, asyncHandler((req, res, next) =>
  VehicleController.getUserVehicles(req, res, next)
));
vehicleRouter.get('/:id', authenticate, asyncHandler((req, res, next) =>
  VehicleController.getVehicleById(req, res, next)
));
vehicleRouter.put('/:id', authenticate, asyncHandler((req, res, next) =>
  VehicleController.updateVehicle(req, res, next)
));
vehicleRouter.delete('/:id', authenticate, asyncHandler((req, res, next) =>
  VehicleController.deleteVehicle(req, res, next)
));

// Booking routes (all protected)
bookingRouter.post('/', authenticate, validate(schemas.createBooking), asyncHandler((req, res, next) =>
  BookingController.createBooking(req, res, next)
));
bookingRouter.get('/', authenticate, asyncHandler((req, res, next) =>
  BookingController.getUserBookings(req, res, next)
));
bookingRouter.get('/mechanic/list', authenticate, asyncHandler((req, res, next) =>
  BookingController.getMechanicBookings(req, res, next)
));
bookingRouter.get('/:id', authenticate, asyncHandler((req, res, next) =>
  BookingController.getBookingById(req, res, next)
));
bookingRouter.post('/:id/accept', authenticate, asyncHandler((req, res, next) =>
  BookingController.acceptBooking(req, res, next)
));
bookingRouter.post('/:id/reject', authenticate, asyncHandler((req, res, next) =>
  BookingController.rejectBooking(req, res, next)
));
bookingRouter.post('/:id/complete', authenticate, asyncHandler((req, res, next) =>
  BookingController.completeBooking(req, res, next)
));

module.exports = { vehicleRouter, bookingRouter };
