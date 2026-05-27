# MechCheck Backend - Production-Ready

A scalable, production-grade Node.js Express backend for MechCheck - an on-demand vehicle inspection platform.

## 🚀 Features

✅ **JWT Authentication** - Secure token-based authentication
✅ **Role-based Access Control** - Customer, Mechanic, Admin roles
✅ **Vehicle Management** - Add, update, delete vehicles
✅ **Booking System** - Request and manage inspections
✅ **Inspection Workflow** - Digital inspection checklist with health scores
✅ **Error Handling** - Comprehensive error handling middleware
✅ **Input Validation** - Joi schema validation for all inputs
✅ **Request Logging** - Request/response logging
✅ **CORS Enabled** - Cross-origin request support

## 📋 Prerequisites

- Node.js v14+
- npm/yarn
- Supabase account
- PostgreSQL database (via Supabase)

## 🔧 Installation

### 1. Clone Repository
```bash
cd meckcheck-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create `.env` file:
```env
PORT=3000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

### 4. Setup Database
Execute the SQL schema in Supabase:

1. Go to Supabase Dashboard
2. SQL Editor → New Query
3. Paste contents of `schema.sql`
4. Click "Run"

Or use Supabase CLI:
```bash
supabase db push
```

### 5. Start Server
```bash
npm start          # Production mode
npm run dev        # Development mode with nodemon
```

Server will run on `http://localhost:3000`

## 📁 Project Structure

```
src/
├── config/
│   └── supabase.js          # Supabase client configuration
├── middleware/
│   ├── auth.js              # JWT authentication middleware
│   └── errorHandler.js      # Error handling middleware
├── routes/
│   ├── authRoutes.js        # Authentication routes
│   ├── vehicleRoutes.js     # Vehicle & booking routes
│   └── inspectionRoutes.js  # Inspection routes
├── controllers/
│   ├── authController.js    # Auth logic
│   ├── vehicleController.js # Vehicle & booking logic
│   └── inspectionController.js # Inspection logic
├── services/
│   ├── userService.js       # User business logic
│   ├── vehicleService.js    # Vehicle operations
│   ├── bookingService.js    # Booking operations
│   └── inspectionService.js # Inspection operations
├── validators/
│   └── validation.js        # Input validation schemas
├── utils/
│   ├── jwt.js               # JWT utilities
│   └── errors.js            # Error handling utilities
└── app.js                   # Main Express app

schema.sql                   # Database schema
API_DOCUMENTATION.md         # API endpoints documentation
```

## 🔐 Authentication Flow

1. **Register** → User creates account with email & password
2. **Login** → User receives JWT token
3. **Authenticate** → Use token in `Authorization: Bearer <token>` header
4. **Verify** → Token verified in each protected request

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user
- `PUT /auth/profile` - Update profile

### Vehicles
- `POST /vehicles` - Add vehicle
- `GET /vehicles` - Get user vehicles
- `GET /vehicles/:id` - Get vehicle details
- `PUT /vehicles/:id` - Update vehicle
- `DELETE /vehicles/:id` - Delete vehicle

### Bookings
- `POST /bookings` - Create booking
- `GET /bookings` - Get user bookings
- `GET /bookings/mechanic/list` - Get mechanic bookings
- `GET /bookings/:id` - Get booking details
- `POST /bookings/:id/accept` - Accept booking
- `POST /bookings/:id/reject` - Reject booking
- `POST /bookings/:id/complete` - Complete booking

### Inspections
- `POST /inspections/:bookingId/start` - Start inspection
- `POST /inspections/:bookingId/items` - Add inspection item
- `GET /inspections/:bookingId/items` - Get inspection items
- `PUT /inspections/:bookingId/items/:itemId` - Update item
- `GET /inspections/:bookingId/details` - Get inspection details
- `GET /inspections/:bookingId/report` - Get inspection report
- `POST /inspections/:bookingId/complete` - Complete inspection

**Full API documentation**: See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 🧪 Testing with Postman

1. Import `POSTMAN_COLLECTION.json` into Postman
2. Register/Login to get token
3. Set `token` variable in Postman environment
4. Test all endpoints

## 🗄️ Database Schema

### Tables
- `app_users` - Users (customers, mechanics, admins)
- `vehicles` - Vehicles registered by customers
- `inspection_requests` - Booking/inspection requests
- `inspection_items` - Inspection checklist items
- `inspection_reports` - Generated inspection reports
- `payments` - Payment records
- `reviews` - User reviews and ratings
- `notifications` - System notifications
- `mechanic_availability` - Mechanic working hours
- `disputes` - Customer disputes
- `transactions` - Transaction history
- `analytics` - Daily analytics data

## 🔍 Error Handling

All errors follow standard format:
```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

Status codes:
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `409` - Conflict
- `500` - Server error

## 🚢 Deployment

### Production Checklist
- [ ] Update `JWT_SECRET` to strong random value
- [ ] Set `NODE_ENV=production`
- [ ] Update `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- [ ] Configure CORS allowed origins
- [ ] Enable HTTPS
- [ ] Setup error logging/monitoring
- [ ] Configure rate limiting
- [ ] Add API key authentication for admin routes
- [ ] Setup database backups
- [ ] Configure CI/CD pipeline

### Deploy to Heroku
```bash
heroku create mechcheck-backend
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

### Deploy to AWS/GCP
See respective platform documentation

## 📊 Monitoring & Logging

- Request logging with timestamps
- Error stack traces (dev only)
- Transaction logging for auditing
- Performance metrics

## 🔄 Real-time Features (TODO)

- [ ] Firebase notifications
- [ ] Real-time booking status updates
- [ ] Live mechanic location tracking
- [ ] Real-time chat system

## 💳 Payment Integration (TODO)

- [ ] Razorpay integration
- [ ] Payment webhooks
- [ ] Transaction management
- [ ] Invoice generation

## 📍 Location Services (TODO)

- [ ] Google Maps integration
- [ ] Nearby mechanics finder
- [ ] Route optimization
- [ ] Distance calculation

## 📧 Notifications (TODO)

- [ ] Email notifications
- [ ] SMS notifications
- [ ] Push notifications
- [ ] In-app notifications

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📝 License

MIT

## 🆘 Support

For issues or questions:
1. Check API_DOCUMENTATION.md
2. Review error messages
3. Check server logs
4. Contact team

---

**Last Updated**: January 2024
**Version**: 1.0.0
**Status**: Production Ready ✅
