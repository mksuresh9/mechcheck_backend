// Load environment variables first
require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, () => {
  console.log(`\n✅ MechCheck Backend running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\nEndpoints:`);
  console.log(`  • Auth: http://localhost:${PORT}/auth`);
  console.log(`  • Vehicles: http://localhost:${PORT}/vehicles`);
  console.log(`  • Bookings: http://localhost:${PORT}/bookings`);
  console.log(`  • Inspections: http://localhost:${PORT}/inspections`);
  console.log();
});
