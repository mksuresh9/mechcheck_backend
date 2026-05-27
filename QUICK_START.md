# MechCheck Backend - Quick Start Guide

## ⚡ Get Running in 5 Minutes

### Step 1: Install Dependencies
```bash
cd d:\mech_check\meckcheck-backend
npm install
```

### Step 2: Verify Environment
Check that `.env` file exists with:
```env
PORT=3000
SUPABASE_URL=https://vdqbtxoyugpsyxpnfltr.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345
JWT_EXPIRES_IN=7d
```

### Step 3: Setup Database (First Time Only)
1. Go to: https://app.supabase.co
2. Open your project
3. SQL Editor → New Query
4. Copy-paste entire `schema.sql` file
5. Click "Run"

### Step 4: Start Server
```bash
npm start
```

You should see:
```
✅ MechCheck Backend running on http://localhost:3000
```

---

## 🧪 Test API Immediately

### 1. Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "9876543210",
    "password": "password123",
    "role": "customer",
    "city": "Mumbai"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {"id": 1, "name": "Test User", ...},
    "token": "eyJhbGc..."
  }
}
```

### 2. Save Token
Copy the `token` from response and use in next requests

### 3. Get Current User
```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Add Vehicle
```bash
curl -X POST http://localhost:3000/vehicles \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "vehicle_type": "car",
    "brand": "Maruti",
    "model": "Swift",
    "year": 2022,
    "registration_number": "DL01AB1234"
  }'
```

### 5. Create Booking
```bash
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "vehicle_id": 1,
    "inspection_type": "detailed",
    "description": "Engine inspection needed"
  }'
```

---

## 📊 Use Postman (Recommended)

1. Open Postman
2. File → Import → `POSTMAN_COLLECTION.json`
3. Set `token` variable after login
4. Click through requests

---

## 📁 File Structure Quick Reference

```
meckcheck-backend/
├── src/
│   ├── app.js           ← Main entry point
│   ├── config/          ← Database config
│   ├── middleware/      ← Auth, errors
│   ├── routes/          ← API endpoints
│   ├── controllers/     ← Request handlers
│   ├── services/        ← Business logic
│   ├── utils/           ← JWT, error utils
│   └── validators/      ← Input validation
├── schema.sql           ← Database schema
├── .env                 ← Configuration
├── package.json         ← Dependencies
└── API_DOCUMENTATION.md ← Full API docs
```

---

## 🔗 Useful Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/register` | POST | Register new user |
| `/auth/login` | POST | Login user |
| `/auth/me` | GET | Get current user |
| `/vehicles` | POST | Add vehicle |
| `/vehicles` | GET | List user vehicles |
| `/bookings` | POST | Create booking |
| `/bookings` | GET | List bookings |
| `/inspections/:id/start` | POST | Start inspection |
| `/inspections/:id/items` | POST | Add item to checklist |
| `/inspections/:id/complete` | POST | Complete inspection |

---

## 🐛 Troubleshooting

### Connection Error
```
Error: SUPABASE_URL and SUPABASE_ANON_KEY are required
```
**Solution**: Check `.env` file has correct Supabase credentials

### Invalid Token
```
Error: Invalid or expired token
```
**Solution**: Get new token by logging in again

### Database Error
```
Error: relation "app_users" does not exist
```
**Solution**: Run schema.sql in Supabase SQL editor

### Port Already in Use
```
Error: listen EADDRINUSE :::3000
```
**Solution**: Change PORT in .env or kill process on 3000

---

## 📝 Next Steps

1. **Setup Frontend**: Connect React app to backend
2. **Create Admin Panel**: Build management dashboard
3. **Mobile Apps**: Develop React Native apps
4. **Payments**: Integrate Razorpay
5. **Notifications**: Setup Firebase
6. **Deployment**: Deploy to Heroku/AWS

---

## 🎯 Demo Credentials (Development Only)

For quick testing without registration:

```
Email: admin@test.com
Password: admin123
Role: admin

Email: mechanic@test.com
Password: mechanic123
Role: mechanic

Email: customer@test.com
Password: customer123
Role: customer
```

Register with `/auth/register` endpoint first

---

## ✅ Verification Checklist

After starting server, verify:

- [ ] Server running on http://localhost:3000
- [ ] `GET http://localhost:3000/health` returns `{"status":"ok"}`
- [ ] Can register new user
- [ ] Can login and get token
- [ ] Can add vehicle with token
- [ ] Can create booking
- [ ] Can start inspection

If all pass ✅ → Backend is ready!

---

## 💡 Tips

- **Keep terminal open** to see logs
- **Use Postman** for easier testing
- **Save token** after login for subsequent requests
- **Check .env** if getting connection errors
- **Run schema.sql** only once (first setup)

---

**Questions?** Check API_DOCUMENTATION.md for detailed endpoint info.
