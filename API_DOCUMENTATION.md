# MechCheck Backend API Documentation

## Overview
Production-ready Node.js Express backend for MechCheck - An on-demand vehicle inspection platform.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT
- **Validation**: Joi
- **Password Hashing**: bcryptjs

## Project Structure
```
src/
├── config/          # Configuration files
├── middleware/      # Express middleware
├── routes/          # API routes
├── controllers/     # Request handlers
├── services/        # Business logic
├── utils/           # Utility functions
├── validators/      # Input validation schemas
└── app.js           # Main application file
```

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- npm or yarn
- Supabase account and credentials

### Installation
```bash
cd meckcheck-backend
npm install
```

### Environment Variables
Create `.env` file:
```env
PORT=3000
NODE_ENV=development

# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

### Run Server
```bash
npm start          # Production
npm run dev        # Development with nodemon
```

---

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Authentication Endpoints

#### 1. Register
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "customer",           // customer, mechanic, admin
  "city": "Mumbai"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "city": "Mumbai"
    },
    "token": "eyJhbGc..."
  }
}
```

#### 2. Login
```
POST /auth/login
Content-Type: application/json

{
  "username": "john@example.com",  // or name
  "password": "password123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {...},
    "token": "eyJhbGc..."
  }
}
```

#### 3. Get Current User
```
GET /auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    ...
  }
}
```

#### 4. Update Profile
```
PUT /auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe Updated",
  "city": "Delhi"
}
```

---

### Vehicle Endpoints

#### 1. Add Vehicle
```
POST /vehicles
Authorization: Bearer <token>
Content-Type: application/json

{
  "vehicle_type": "car",              // car or bike
  "brand": "Maruti",
  "model": "Swift",
  "year": 2022,
  "registration_number": "DL01AB1234"
}

Response (201):
{
  "success": true,
  "message": "Vehicle added successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "vehicle_type": "car",
    "brand": "Maruti",
    ...
  }
}
```

#### 2. Get User Vehicles
```
GET /vehicles
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Vehicles retrieved successfully",
  "data": [
    {
      "id": 1,
      "vehicle_type": "car",
      "brand": "Maruti",
      ...
    }
  ]
}
```

#### 3. Get Vehicle by ID
```
GET /vehicles/:id
Authorization: Bearer <token>
```

#### 4. Update Vehicle
```
PUT /vehicles/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "model": "Swift Updated"
}
```

#### 5. Delete Vehicle
```
DELETE /vehicles/:id
Authorization: Bearer <token>
```

---

### Booking Endpoints

#### 1. Create Booking
```
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "vehicle_id": 1,
  "inspection_type": "detailed",      // quick, detailed, premium
  "description": "Engine not running properly"
}

Response (201):
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "booking_reference": "BK1A2B3C",
    "status": "pending",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

#### 2. Get User Bookings
```
GET /bookings
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "status": "pending",
      "inspection_type": "detailed",
      "vehicles": {...},
      "app_users": {...}
    }
  ]
}
```

#### 3. Get Mechanic Bookings
```
GET /bookings/mechanic/list
Authorization: Bearer <token>
Query Params:
  ?status=pending      // pending, accepted, in-progress, etc.

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "status": "pending",
      "vehicles": {...}
    }
  ]
}
```

#### 4. Get Booking Details
```
GET /bookings/:id
Authorization: Bearer <token>
```

#### 5. Accept Booking (Mechanic)
```
POST /bookings/:id/accept
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Booking accepted successfully",
  "data": {
    "id": 1,
    "status": "accepted",
    "mechanic_id": 5
  }
}
```

#### 6. Reject Booking
```
POST /bookings/:id/reject
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Not available today"
}
```

---

### Inspection Endpoints

#### 1. Start Inspection
```
POST /inspections/:bookingId/start
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Inspection started successfully",
  "data": {
    "id": 1,
    "status": "in-progress",
    "inspection_started_at": "2024-01-15T10:30:00Z"
  }
}
```

#### 2. Add Inspection Item
```
POST /inspections/:bookingId/items
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "Engine",
  "status": "good",                   // good, fair, poor
  "comments": "Engine is running smoothly",
  "image_url": "https://..."
}

Response (201):
{
  "success": true,
  "message": "Inspection item added successfully",
  "data": {
    "id": 1,
    "category": "Engine",
    "status": "good",
    ...
  }
}
```

#### 3. Get Inspection Items
```
GET /inspections/:bookingId/items
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "category": "Engine",
      "status": "good",
      "comments": "..."
    }
  ]
}
```

#### 4. Update Inspection Item
```
PUT /inspections/:bookingId/items/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "fair",
  "comments": "Updated comments"
}
```

#### 5. Get Inspection Details
```
GET /inspections/:bookingId/details
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "items": [...],
    "report": {...},
    "healthScore": 85
  }
}
```

#### 6. Get Inspection Report
```
GET /inspections/:bookingId/report
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "health_score": 85,
    "recommendations": "Service recommended",
    "items_count": 10
  }
}
```

#### 7. Complete Inspection
```
POST /inspections/:bookingId/complete
Authorization: Bearer <token>
Content-Type: application/json

{
  "recommendations": "Service recommended",
  "notes": "Vehicle is in good condition",
  "health_score": 85
}

Response:
{
  "success": true,
  "message": "Inspection completed successfully",
  "data": {
    "booking": {...},
    "report": {...}
  }
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {...},
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Bad Request | Invalid input or validation error |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource already exists |
| 500 | Server Error | Internal server error |

---

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Database Setup

Run the schema script on your Supabase database:

```bash
# Copy the contents of schema.sql
# Go to Supabase SQL Editor and paste it
```

Or use Supabase CLI:
```bash
supabase db push
```

---

## Development Tips

### Testing with Postman
1. Register a new user (Auth → Register)
2. Copy the returned token
3. Use token in Authorization header for other requests
4. Test each endpoint with appropriate payloads

### Demo Credentials (Development Only)
- Username: admin / Password: admin123
- Username: mechanic / Password: mechanic123
- Username: user / Password: user123

---

## Deployment

### Production Checklist
- [ ] Change JWT_SECRET in .env
- [ ] Set NODE_ENV=production
- [ ] Update SUPABASE credentials
- [ ] Configure CORS properly
- [ ] Enable HTTPS
- [ ] Setup monitoring/logging
- [ ] Configure rate limiting
- [ ] Add payment gateway keys

---

## Future Enhancements
- [ ] Real-time notifications (Socket.io/Firebase)
- [ ] Payment integration (Razorpay)
- [ ] Google Maps integration
- [ ] Image upload to cloud storage
- [ ] Admin analytics dashboard
- [ ] Email notifications
- [ ] SMS notifications
- [ ] Dispute management system
- [ ] Reviews and ratings system

---

## Support
For issues or questions, please create an issue in the repository.
