const supabase = require('../config/supabase');
const { AppError } = require('../utils/errors');

class VehicleService {
  // Add vehicle
  async addVehicle(userId, vehicleData) {
    const { vehicle_type, brand, model, year, registration_number } = vehicleData;

    // Check if vehicle already exists
    const { data: existing } = await supabase
      .from('vehicles')
      .select('id')
      .eq('registration_number', registration_number)
      .maybeSingle();

    if (existing) {
      throw new AppError('Vehicle with this registration number already exists', 409);
    }

    // Add vehicle
    const { data, error } = await supabase
      .from('vehicles')
      .insert([
        {
          user_id: userId,
          vehicle_type,
          brand,
          model,
          year,
          registration_number,
        },
      ])
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Get user's vehicles
  async getUserVehicles(userId) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }

  // Get vehicle by ID
  async getVehicleById(vehicleId) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('id', vehicleId)
      .maybeSingle();

    if (error || !data) {
      throw new AppError('Vehicle not found', 404);
    }

    return data;
  }

  // Update vehicle
  async updateVehicle(vehicleId, updateData) {
    const { data, error } = await supabase
      .from('vehicles')
      .update(updateData)
      .eq('id', vehicleId)
      .select();

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data[0];
  }

  // Delete vehicle
  async deleteVehicle(vehicleId) {
    const { error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', vehicleId);

    if (error) {
      throw new AppError(error.message, 400);
    }

    return { message: 'Vehicle deleted successfully' };
  }

  // Get all vehicles (admin)
  async getAllVehicles(filters = {}) {
    let query = supabase.from('vehicles').select('*');

    if (filters.user_id) {
      query = query.eq('user_id', filters.user_id);
    }

    if (filters.vehicle_type) {
      query = query.eq('vehicle_type', filters.vehicle_type);
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError(error.message, 400);
    }

    return data;
  }
}

module.exports = new VehicleService();
