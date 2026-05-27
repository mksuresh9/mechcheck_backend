# MechCheck Backend 🔧

A production-ready Node.js Express backend for **MechCheck** - An on-demand vehicle inspection platform that connects vehicle owners with qualified mechanics.

---

## 📋 Table of Contents

- [Overview](#overview)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [Error Handling](#error-handling)
- [Development](#development)

---

## Overview

MechCheck Backend is a complete REST API backend that handles:

- **User Management**: Registration, authentication, and profile management
- **Vehicle Management**: Store and manage customer vehicles
- **Booking System**: Create and track vehicle inspection requests
- **Inspection Workflow**: Complete digital inspection with checklist, photos, and health scoring
- **Role-Based Access Control**: Supports customer, mechanic, and admin roles

---

## How It Works

### 1. **User Registration & Authentication**

```
Customer/Mechanic → POST /auth/register → JWT Token Generated
                 ↓
              Verify Email
                 ↓
          User can now login
```

- Users register with their name, email, phone, password, and role
- Password is hashed using bcryptjs
- JWT token is generated on successful registration/login
- Token is valid for 7 days (configurable)

### 2. **Vehicle Registration**

```
Authenticated Customer → POST /api/vehicles → Vehicle Created
                      ↓
                Store vehicle details (make, model, year, etc.)
                      ↓
                Vehicle ready for inspections
```

- Customers can add multiple vehicles
- Each vehicle has unique ID and health status
- Vehicles are linked to the customer account

### 3. **Booking & Inspection Request**

```
Customer selects vehicle → POST /api/bookings → Booking created (pending)
                        ↓
               Mechanics see pending bookings
                        ↓
          Mechanic accepts → Booking status: accepted
                        ↓
           Mechanic starts inspection → status: in-progress
```

- Customer creates a booking for their vehicle
- System stores booking with timestamp and vehicle info
- Mechanics can view and accept pending bookings
- Once accepted, inspection can begin

### 4. **Inspection Process**

```
Mechanic starts inspection → Digital checklist
                          ↓
                  Check each component:
                  - Engine condition
                  - Tire quality
                  - Brake system
                  - Lights & wipers
                  - etc.
                          ↓
                  Mark each as: Good/Fair/Poor
                          ↓
                  Add photos/notes for each item
                          ↓
              System calculates overall health score
                          ↓
              Complete inspection → Generate report
```

- Mechanic performs inspection using digital checklist
- Each inspection item can be marked as good, fair, or poor
- Photos can be attached for documentation
- System automatically calculates vehicle health score
- Inspection report is generated with findings

### 5. **Health Score Calculation**

```
Health Score Formula:
- Good condition = 10 points per item
- Fair condition = 5 points per item
- Poor condition = 0 points per item

Total Health Score = (Good × 10 + Fair × 5) / Total Items
```

Example: 4 good items, 1 fair item = (4×10 + 1×5) / 5 = **9 health score**

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Runtime** | Node.js |
| **Framework** | Express.js |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | JWT (JSON Web Tokens) |
| **Password Hashing** | bcryptjs |
| **Validation** | Joi |
| **CORS** | cors middleware |
| **Dev Tools** | nodemon |

---

## Prerequisites

- **Node.js** v14 or higher
- **npm** or **yarn**
- **Supabase account** (free tier available at [supabase.com](https://supabase.com))
- **PostgreSQL database** (provided by Supabase)

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/mksuresh9/mechcheck_backend.git
cd mechcheck_backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# JWT Configuration
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

### 4. Setup Database

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create a new project
3. Go to SQL Editor
4. Create a new query
5. Copy contents of `schema.sql` and run it

The database will be populated with all required tables:
- `users` - User accounts
- `vehicles` - Customer vehicles
- `bookings` - Inspection requests
- `inspections` - Inspection details
- `inspection_items` - Checklist items for each inspection

### 5. Start the Server

**Development Mode** (with hot reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

Server will run on `http://localhost:3000`

---

## Project Structure

```
src/
├── config/
│   └── supabase.js              # Supabase client configuration
│
├── middleware/
│   ├── auth.js                  # JWT authentication & authorization
│   └── errorHandler.js          # Global error handling & logging
│
├── routes/
│   ├── authRoutes.js            # Auth endpoints (register, login, profile)
│   ├── vehicleRoutes.js         # Vehicle & booking endpoints
│   └── inspectionRoutes.js      # Inspection endpoints
│
├── controllers/
│   ├── authController.js        # Auth request handlers
│   ├── vehicleController.js     # Vehicle & booking handlers
│   └── inspectionController.js  # Inspection handlers
│
├── services/
│   ├── userService.js           # User business logic
│   ├── vehicleService.js        # Vehicle operations
│   ├── bookingService.js        # Booking operations
│   └── inspectionService.js     # Inspection operations
│
├── validators/
│   └── validation.js            # Joi validation schemas
│
├── utils/
│   ├── jwt.js                   # JWT utilities
│   ├── errors.js                # Error handling utilities
│   └── asyncHandler.js          # Async error wrapper
│
├── app.js                       # Express app configuration
└── server.js                    # Server entry point
```

---

## API Endpoints

### Base URL
```
http://localhost:3000
```

### Authentication Endpoints

#### 1. **Register User**
```
POST /auth/register
Content-Type: application/json

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "customer",        // or "mechanic", "admin"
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

#### 2. **Login**
```
POST /auth/login
Content-Type: application/json

Request Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer"
    },
    "token": "eyJhbGc..."
  }
}
```

#### 3. **Get User Profile**
```
GET /auth/profile
Headers: Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "customer",
      "city": "Mumbai",
      "created_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Vehicle Endpoints

#### 1. **Add Vehicle**
```
POST /api/vehicles
Headers: Authorization: Bearer <token>

Request Body:
{
  "make": "Honda",
  "model": "Civic",
  "year": 2020,
  "license_plate": "MH01AB1234",
  "vin": "JHMFC8050LM123456"
}

Response (201):
{
  "success": true,
  "data": {
    "vehicle": {
      "id": 1,
      "make": "Honda",
      "model": "Civic",
      "year": 2020,
      "license_plate": "MH01AB1234",
      "health_score": 0,
      "user_id": 1
    }
  }
}
```

#### 2. **Get All Vehicles**
```
GET /api/vehicles
Headers: Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "vehicles": [
      {
        "id": 1,
        "make": "Honda",
        "model": "Civic",
        "year": 2020,
        "license_plate": "MH01AB1234",
        "health_score": 8.5
      }
    ]
  }
}
```

### Booking Endpoints

#### 1. **Create Booking**
```
POST /api/bookings
Headers: Authorization: Bearer <token>

Request Body:
{
  "vehicle_id": 1,
  "description": "Vehicle making strange noise"
}

Response (201):
{
  "success": true,
  "data": {
    "booking": {
      "id": 1,
      "vehicle_id": 1,
      "status": "pending",
      "description": "Vehicle making strange noise",
      "created_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### 2. **Get All Bookings**
```
GET /api/bookings
Headers: Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "bookings": [
      {
        "id": 1,
        "vehicle_id": 1,
        "status": "pending",
        "customer_name": "John Doe",
        "mechanic_id": null,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### Inspection Endpoints

#### 1. **Start Inspection**
```
POST /api/inspections/start
Headers: Authorization: Bearer <token>

Request Body:
{
  "booking_id": 1
}

Response (201):
{
  "success": true,
  "data": {
    "inspection": {
      "id": 1,
      "booking_id": 1,
      "status": "started",
      "started_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### 2. **Update Inspection Item**
```
PUT /api/inspections/:inspectionId/items/:itemId
Headers: Authorization: Bearer <token>

Request Body:
{
  "condition": "good",        // "good", "fair", or "poor"
  "notes": "Engine in excellent condition",
  "image_url": "https://..."
}

Response (200):
{
  "success": true,
  "data": {
    "item": {
      "id": 1,
      "inspection_id": 1,
      "category": "engine",
      "condition": "good",
      "notes": "Engine in excellent condition"
    }
  }
}
```

#### 3. **Complete Inspection**
```
POST /api/inspections/:inspectionId/complete
Headers: Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "inspection": {
      "id": 1,
      "booking_id": 1,
      "status": "completed",
      "health_score": 8.5,
      "completed_at": "2024-01-15T11:30:00Z"
    }
  }
}
```

---

## Authentication

All endpoints (except register and login) require a valid JWT token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### Token Structure

The JWT token contains:
- User ID
- Email
- Role (customer, mechanic, admin)
- Expiration time

### Example: Using Token in Requests

```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` or `production` |
| `SUPABASE_URL` | Supabase project URL | `https://xxxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJhbGc...` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key` |
| `JWT_EXPIRES_IN` | Token expiration time | `7d` |

**⚠️ Important**: Never commit `.env` file to git. It's included in `.gitignore` by default.

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'customer',
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Vehicles Table
```sql
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  make VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  year INTEGER,
  license_plate VARCHAR(20),
  vin VARCHAR(50),
  health_score DECIMAL(3,1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE CASCADE,
  mechanic_id INTEGER REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Inspections Table
```sql
CREATE TABLE inspections (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'started',
  health_score DECIMAL(3,1),
  started_at TIMESTAMP,
  completed_at TIMESTAMP
);
```

---

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field": "Specific error details"
  }
}
```

### Common HTTP Status Codes

| Status | Meaning |
|--------|---------|
| `200` | OK - Request successful |
| `201` | Created - Resource created |
| `400` | Bad Request - Invalid input |
| `401` | Unauthorized - Missing/invalid token |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `500` | Internal Server Error |

---

## Development

### Running Tests
```bash
npm test
```

### Code Style
- Use ES6+ features
- Follow Express.js best practices
- Use async/await for asynchronous operations
- Validate all inputs using Joi

### Debugging
Enable detailed logging by setting:
```
NODE_ENV=development
```

### Hot Reload
During development, nodemon automatically restarts the server on file changes:
```bash
npm run dev
```

---

## Production Deployment

### Before Going Live

1. **Change JWT Secret**
   ```env
   JWT_SECRET=your-extremely-secure-random-key-min-32-chars
   ```

2. **Set NODE_ENV**
   ```env
   NODE_ENV=production
   ```

3. **Use HTTPS** - Configure reverse proxy (nginx/Apache) with SSL

4. **Database** - Use production Supabase instance

5. **Environment Variables** - Store securely (not in git)

### Deployment Platforms

- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repo and auto-deploy
- **Render**: Similar to Railway
- **AWS/GCP/Azure**: Deploy to containers or VMs

---

## Troubleshooting

### Issue: `Cannot find module '@supabase/supabase-js'`
**Solution**: Run `npm install`

### Issue: `Error: connect ECONNREFUSED`
**Solution**: Check SUPABASE_URL and SUPABASE_ANON_KEY in `.env`

### Issue: `Invalid token`
**Solution**: Verify token is in Authorization header: `Bearer <token>`

### Issue: `CORS errors`
**Solution**: CORS is enabled for all origins in development. Configure in `src/app.js` for production.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

ISC

---

## Support

For issues or questions, please open an issue on [GitHub](https://github.com/mksuresh9/mechcheck_backend/issues)

---

**Made with ❤️ for mechanics and vehicle owners**
