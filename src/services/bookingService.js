const supabase = require('../config/supabase');
const { AppError } = require('../utils/errors');
const { v4: uuid } = require('uuid');

class BookingService {
  // Create inspection booking
  async createBooking(userId, vehicleId, bookingData) {
    const { inspection_type, description } = bookingData;

    // Verify vehicle belongs to user
    const vehicle = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', vehicleId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!vehicle.data) {
      throw new AppError('Vehicle not found or does not belong to user', 404);
    }

    // Create booking
    const { data, error } = await supabase
      .from('inspection_requests')
      .insert([
        {
          vehicle_id: vehicleId,
          user_id: userId,
          inspection_type,
          description,
          status: 'pending',
          booking_reference: uuid().slice(0, 8).toUpperCase(),
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Get user bookings
  async getUserBookings(userId) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .select(
        `
        *,
        vehicles (*),
        app_users (id, name, email, phone, role)
      `
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Get mechanic bookings (pending or assigned)
  async getMechanicBookings(mechanicId, status = null) {
    let query = supabase
      .from('inspection_requests')
      .select(
        `
        *,
        vehicles (*),
        app_users (id, name, email, phone, role)
      `
      );

    if (status) {
      query = query.eq('status', status);
    }

    if (mechanicId) {
      // Get pending bookings or assigned to this mechanic
      query = query.or(`mechanic_id.eq.${mechanicId},status.eq.pending`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Accept booking
  async acceptBooking(bookingId, mechanicId) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({
        status: 'accepted',
        mechanic_id: mechanicId,
        accepted_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Reject booking
  async rejectBooking(bookingId, reason = null) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({
        status: 'rejected',
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Complete booking
  async completeBooking(bookingId, completionData) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        ...completionData,
      })
      .eq('id', bookingId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Get booking details
  async getBookingById(bookingId) {
    const { data, error } = await supabase
      .from('inspection_requests')
      .select(
        `
        *,
        vehicles (*),
        app_users (id, name, email, phone, role)
      `
      )
      .eq('id', bookingId)
      .maybeSingle();

    if (error || !data) {
      throw new AppError('Booking not found', 404);
    }

    return data;
  }

  // Get all bookings (admin)
  async getAllBookings(filters = {}) {
    let query = supabase
      .from('inspection_requests')
      .select(
        `
        *,
        vehicles (*),
        app_users (id, name, email, phone, role)
      `
      );

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.mechanic_id) {
      query = query.eq('mechanic_id', filters.mechanic_id);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Get booking stats
  async getBookingStats() {
    const { data, error } = await supabase
      .from('inspection_requests')
      .select('status');

    if (error) {
      throw new AppError(error.message, 400);
    }

    const stats = {
      total: data.length,
      pending: data.filter((b) => b.status === 'pending').length,
      accepted: data.filter((b) => b.status === 'accepted').length,
      completed: data.filter((b) => b.status === 'completed').length,
      rejected: data.filter((b) => b.status === 'rejected').length,
    };

    return stats;
  }
}

module.exports = new BookingService();
