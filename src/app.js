const express = require('express');
const cors = require('cors');
const { requestLogger, errorHandler } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const { vehicleRouter, bookingRouter } = require('./routes/vehicleRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');

// Initialize app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'MechCheck Backend is running',
    timestamp: new Date().toISOString(),
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'MechCheck Backend API',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      vehicles: '/vehicles',
      bookings: '/bookings',
      inspections: '/inspections',
    },
  });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/vehicles', vehicleRouter);
app.use('/bookings', bookingRouter);
app.use('/inspections', inspectionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

module.exports = app;
