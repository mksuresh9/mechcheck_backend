const inspectionService = require('../services/inspectionService');
const { sendResponse } = require('../utils/errors');

class InspectionController {
  // Start inspection
  async startInspection(req, res, next) {
    try {
      const inspection = await inspectionService.startInspection(req.params.bookingId, req.user.id);
      sendResponse(res, inspection, 200, 'Inspection started successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get inspection template for vehicle type
  async getInspectionTemplate(req, res, next) {
    try {
      const { vehicleType } = req.params;
      const template = await inspectionService.getInspectionTemplate(vehicleType);
      sendResponse(res, template || {}, 200, 'Template retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Add inspection item
  async addInspectionItem(req, res, next) {
    try {
      const item = await inspectionService.addInspectionItem(req.params.bookingId, req.body);
      sendResponse(res, item, 201, 'Inspection item added successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get inspection items
  async getInspectionItems(req, res, next) {
    try {
      const items = await inspectionService.getInspectionItems(req.params.bookingId);
      sendResponse(res, items, 200, 'Inspection items retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Update inspection item
  async updateInspectionItem(req, res, next) {
    try {
      const item = await inspectionService.updateInspectionItem(req.params.itemId, req.body);
      sendResponse(res, item, 200, 'Inspection item updated successfully');
    } catch (error) {
      next(error);
    }
  }

  // Complete inspection
  async completeInspection(req, res, next) {
    try {
      const result = await inspectionService.completeInspection(req.params.bookingId, req.body);
      sendResponse(res, result, 200, 'Inspection completed successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get inspection details
  async getInspectionDetails(req, res, next) {
    try {
      const details = await inspectionService.getInspectionDetails(req.params.bookingId);
      sendResponse(res, details, 200, 'Inspection details retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get inspection report
  async getReport(req, res, next) {
    try {
      const report = await inspectionService.getReport(req.params.bookingId);
      sendResponse(res, report, 200, 'Inspection report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get vehicle inspection history
  async getVehicleInspectionHistory(req, res, next) {
    try {
      const { vehicleId } = req.params;
      const limit = req.query.limit || 10;
      const history = await inspectionService.getVehicleInspectionHistory(vehicleId, limit);
      sendResponse(res, history, 200, 'Vehicle inspection history retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new InspectionController();
