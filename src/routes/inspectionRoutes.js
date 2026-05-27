const express = require('express');
const inspectionController = require('../controllers/inspectionController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// All inspection routes are protected
router.post('/:bookingId/start', authenticate, asyncHandler((req, res, next) =>
  inspectionController.startInspection(req, res, next)
));
router.post('/:bookingId/items', authenticate, asyncHandler((req, res, next) =>
  inspectionController.addInspectionItem(req, res, next)
));
router.get('/:bookingId/items', authenticate, asyncHandler((req, res, next) =>
  inspectionController.getInspectionItems(req, res, next)
));
router.put('/:bookingId/items/:itemId', authenticate, asyncHandler((req, res, next) =>
  inspectionController.updateInspectionItem(req, res, next)
));
router.get('/:bookingId/details', authenticate, asyncHandler((req, res, next) =>
  inspectionController.getInspectionDetails(req, res, next)
));
router.get('/:bookingId/report', authenticate, asyncHandler((req, res, next) =>
  inspectionController.getReport(req, res, next)
));
router.post('/:bookingId/complete', authenticate, asyncHandler((req, res, next) =>
  inspectionController.completeInspection(req, res, next)
));

module.exports = router;
