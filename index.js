const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Mech Check Backend API', status: 'running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Example route to test Supabase connection
app.get('/api/test-supabase', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('your_table_name')
      .select('*')
      .limit(1);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Supabase connection successful', data: data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /register route
app.post('/register', async (req, res) => {
  const { name, phone, email, role, city } = req.body;

  // Validate required fields
  if (!name || !phone || !email || !role || !city) {
    return res.status(400).json({ error: 'All fields (name, phone, email, role, city) are required' });
  }

  try {
    const { data, error } = await supabase
      .from('app_users')
      .insert([{ name, phone, email, role, city }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'User registered successfully', data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /users route to list all users
app.get('/users', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('app_users')
      .select('*');

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /add-vehicle route
const handleAddVehicle = async (req, res) => {
  const { user_id, vehicle_type, brand, model, year, registration_number } = req.body;
  console.log('POST /add-vehicle payload', req.body);

  if (!user_id || !vehicle_type || !brand || !model || !year || !registration_number) {
    return res.status(400).json({ error: 'All fields (user_id, vehicle_type, brand, model, year, registration_number) are required' });
  }

  const { data: existingUser, error: userError } = await supabase
    .from('app_users')
    .select('id')
    .eq('id', user_id)
    .maybeSingle();

  if (userError) {
    console.error('Supabase user lookup error', userError);
    return res.status(400).json({ error: userError.message });
  }

  console.log('existingUser', existingUser);

  if (!existingUser) {
    return res.status(400).json({ error: `user_id ${user_id} does not exist. Register the user first.` });
  }

  const insertPayload = { user_id, vehicle_type, brand, model, year, registration_number };

  try {
    const { data, error } = await supabase
      .from('vehicles')
      .insert([insertPayload])
      .select();

    if (error) {
      console.error('Supabase insert error', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Vehicle added successfully', data });
  } catch (error) {
    console.error('Vehicle add failed', error);
    res.status(500).json({ error: error.message });
  }
};

// GET /vehicles route to list all vehicles
app.get('/vehicles', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*');

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/add-vehicle', handleAddVehicle);
app.post('/api/add-vehicle', handleAddVehicle);

// POST /create-inspection-request route
app.post('/create-inspection-request', async (req, res) => {
  const { vehicle_id, user_id, inspection_type, description } = req.body;

  // Validate required fields
  if (!vehicle_id || !user_id || !inspection_type) {
    return res.status(400).json({ error: 'All fields (vehicle_id, user_id, inspection_type) are required' });
  }

  try {
    const { data, error } = await supabase
      .from('inspection_requests')
      .insert([{ vehicle_id, user_id, inspection_type, description, status: 'pending' }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Inspection request created successfully', data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /accept-inspection route
app.post('/accept-inspection', async (req, res) => {
  const { inspection_id, mechanic_id } = req.body;

  // Validate required fields
  if (!inspection_id || !mechanic_id) {
    return res.status(400).json({ error: 'Both inspection_id and mechanic_id are required' });
  }

  try {
    const { data, error } = await supabase
      .from('inspection_requests')
      .update({ status: 'accepted', mechanic_id, accepted_at: new Date().toISOString() })
      .eq('id', inspection_id)
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Inspection accepted successfully', data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /login route - Authentication endpoint
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validate required fields
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  // Static demo credentials for development
  const demoUsers = {
    admin: { password: 'admin123', token: 'demo-token-admin-12345' },
    mechanic: { password: 'mechanic123', token: 'demo-token-mechanic-12345' },
    user: { password: 'user123', token: 'demo-token-user-12345' },
  };

  const user = demoUsers[username];

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  res.json({
    token: user.token,
    accessToken: user.token,
    username: username,
    message: 'Login successful',
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Supabase connected to: ${supabaseUrl}`);
});
