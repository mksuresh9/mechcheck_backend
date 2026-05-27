const vehicleService = require('../services/vehicleService');
const bookingService = require('../services/bookingService');
const { sendResponse } = require('../utils/errors');

class VehicleController {
  // Add vehicle
  async addVehicle(req, res, next) {
    try {
      const vehicle = await vehicleService.addVehicle(req.user.id, req.validatedData);
      sendResponse(res, vehicle, 201, 'Vehicle added successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get user vehicles
  async getUserVehicles(req, res, next) {
    try {
      const vehicles = await vehicleService.getUserVehicles(req.user.id);
      sendResponse(res, vehicles, 200, 'Vehicles retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get vehicle by ID
  async getVehicleById(req, res, next) {
    try {
      const vehicle = await vehicleService.getVehicleById(req.params.id);
      sendResponse(res, vehicle, 200, 'Vehicle retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Update vehicle
  async updateVehicle(req, res, next) {
    try {
      const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
      sendResponse(res, vehicle, 200, 'Vehicle updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Delete vehicle
  async deleteVehicle(req, res, next) {
    try {
      const result = await vehicleService.deleteVehicle(req.params.id);
      sendResponse(res, result, 200, 'Vehicle deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

class BookingController {
  // Create booking
  async createBooking(req, res, next) {
    try {
      const { vehicle_id, ...bookingData } = req.validatedData;
      const booking = await bookingService.createBooking(req.user.id, vehicle_id, bookingData);
      sendResponse(res, booking, 201, 'Booking created successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get user bookings
  async getUserBookings(req, res, next) {
    try {
      const bookings = await bookingService.getUserBookings(req.user.id);
      sendResponse(res, bookings, 200, 'Bookings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get mechanic bookings
  async getMechanicBookings(req, res, next) {
    try {
      const status = req.query.status || null;
      const bookings = await bookingService.getMechanicBookings(req.user.id, status);
      sendResponse(res, bookings, 200, 'Mechanic bookings retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Accept booking
  async acceptBooking(req, res, next) {
    try {
      const booking = await bookingService.acceptBooking(req.params.id, req.user.id);
      sendResponse(res, booking, 200, 'Booking accepted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Reject booking
  async rejectBooking(req, res, next) {
    try {
      const { reason } = req.body;
      const booking = await bookingService.rejectBooking(req.params.id, reason);
      sendResponse(res, booking, 200, 'Booking rejected successfully');
    } catch (error) {
      next(error);
    }
  }

  // Complete booking
  async completeBooking(req, res, next) {
    try {
      const booking = await bookingService.completeBooking(req.params.id, req.body);
      sendResponse(res, booking, 200, 'Booking completed successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get booking details
  async getBookingById(req, res, next) {
    try {
      const booking = await bookingService.getBookingById(req.params.id);
      sendResponse(res, booking, 200, 'Booking retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = { VehicleController: new VehicleController(), BookingController: new BookingController() };
