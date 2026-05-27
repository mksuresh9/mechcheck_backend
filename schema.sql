-- MechCheck Database Schema (PostgreSQL)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== USERS TABLE ====================
CREATE TABLE app_users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'mechanic', 'admin')),
  city VARCHAR(50) NOT NULL,
  
  -- Mechanic specific fields
  is_approved BOOLEAN DEFAULT FALSE,
  specialization VARCHAR(100),
  years_experience INTEGER,
  average_rating DECIMAL(3, 2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  
  -- Profile fields
  profile_image_url TEXT,
  bio TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  last_active_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active)
);

-- ==================== VEHICLES TABLE ====================
CREATE TABLE vehicles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  year INTEGER NOT NULL,
  registration_number VARCHAR(20) NOT NULL UNIQUE,
  
  -- Optional vehicle details
  color VARCHAR(50),
  fuel_type VARCHAR(20),
  transmission VARCHAR(20),
  vin VARCHAR(50) UNIQUE,
  
  -- Health tracking
  health_score INTEGER DEFAULT 0,
  last_inspection_date TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_registration (registration_number)
);

-- ==================== INSPECTION REQUESTS (BOOKINGS) TABLE ====================
CREATE TABLE inspection_requests (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  mechanic_id INTEGER REFERENCES app_users(id) ON DELETE SET NULL,
  
  -- Inspection details
  inspection_type VARCHAR(20) NOT NULL CHECK (inspection_type IN ('quick', 'detailed', 'premium')),
  description TEXT,
  booking_reference VARCHAR(10) UNIQUE,
  
  -- Status
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'in-progress', 'completed', 'cancelled')),
  rejection_reason TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  inspection_started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  rejected_at TIMESTAMP WITH TIME ZONE,
  
  -- Estimated completion
  estimated_completion_time INTEGER, -- in minutes
  
  INDEX idx_vehicle_id (vehicle_id),
  INDEX idx_user_id (user_id),
  INDEX idx_mechanic_id (mechanic_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- ==================== INSPECTION ITEMS (CHECKLIST) TABLE ====================
CREATE TABLE inspection_items (
  id SERIAL PRIMARY KEY,
  inspection_request_id INTEGER NOT NULL REFERENCES inspection_requests(id) ON DELETE CASCADE,
  
  -- Item details
  category VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('good', 'fair', 'poor', 'not-checked')),
  comments TEXT,
  image_url TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_inspection_id (inspection_request_id),
  INDEX idx_category (category)
);

-- ==================== INSPECTION REPORTS TABLE ====================
CREATE TABLE inspection_reports (
  id SERIAL PRIMARY KEY,
  inspection_request_id INTEGER NOT NULL UNIQUE REFERENCES inspection_requests(id) ON DELETE CASCADE,
  
  -- Report data
  health_score INTEGER,
  recommendations TEXT,
  notes TEXT,
  items_count INTEGER,
  
  -- Report details
  pdf_url TEXT,
  
  -- Timestamps
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_inspection_id (inspection_request_id)
);

-- ==================== PAYMENTS TABLE ====================
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  inspection_request_id INTEGER NOT NULL REFERENCES inspection_requests(id) ON DELETE CASCADE,
  
  -- Payment details
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  
  -- Razorpay integration
  razorpay_order_id VARCHAR(50),
  razorpay_payment_id VARCHAR(50),
  razorpay_signature VARCHAR(100),
  
  -- Status
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  
  INDEX idx_inspection_id (inspection_request_id),
  INDEX idx_status (status),
  INDEX idx_razorpay_id (razorpay_payment_id)
);

-- ==================== REVIEWS TABLE ====================
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  inspection_request_id INTEGER NOT NULL REFERENCES inspection_requests(id) ON DELETE CASCADE,
  customer_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  mechanic_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  
  -- Review data
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_mechanic_id (mechanic_id),
  INDEX idx_customer_id (customer_id),
  INDEX idx_inspection_id (inspection_request_id)
);

-- ==================== NOTIFICATIONS TABLE ====================
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  related_id INTEGER,
  
  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
);

-- ==================== AVAILABILITY TABLE (for mechanics) ====================
CREATE TABLE mechanic_availability (
  id SERIAL PRIMARY KEY,
  mechanic_id INTEGER NOT NULL UNIQUE REFERENCES app_users(id) ON DELETE CASCADE,
  
  -- Working days (JSON or separate table)
  working_days VARCHAR(100), -- e.g., "1,2,3,4,5" (1=Mon, 7=Sun)
  start_time VARCHAR(5), -- HH:MM format
  end_time VARCHAR(5), -- HH:MM format
  
  -- Status
  is_available BOOLEAN DEFAULT TRUE,
  
  -- Timestamps
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_mechanic_id (mechanic_id)
);

-- ==================== DISPUTES TABLE ====================
CREATE TABLE disputes (
  id SERIAL PRIMARY KEY,
  inspection_request_id INTEGER NOT NULL REFERENCES inspection_requests(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES app_users(id),
  
  -- Dispute details
  reason TEXT NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'escalated')),
  resolution TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  
  INDEX idx_inspection_id (inspection_request_id),
  INDEX idx_status (status)
);

-- ==================== TRANSACTIONS TABLE ====================
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES app_users(id),
  type VARCHAR(20) NOT NULL CHECK (type IN ('debit', 'credit')),
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  reference_id VARCHAR(100),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- ==================== ANALYTICS TABLE ====================
CREATE TABLE analytics (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  total_bookings INTEGER DEFAULT 0,
  completed_bookings INTEGER DEFAULT 0,
  total_revenue DECIMAL(15, 2) DEFAULT 0,
  average_rating DECIMAL(3, 2) DEFAULT 0,
  active_mechanics INTEGER DEFAULT 0,
  active_customers INTEGER DEFAULT 0,
  
  UNIQUE (date)
);

-- ==================== INDEXES FOR PERFORMANCE ====================
CREATE INDEX idx_users_email_phone ON app_users(email, phone);
CREATE INDEX idx_bookings_status_date ON inspection_requests(status, created_at);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_reviews_mechanic ON reviews(mechanic_id, rating);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- ==================== TRIGGERS ====================
-- Update app_users timestamp
CREATE OR REPLACE FUNCTION update_user_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_user_timestamp
BEFORE UPDATE ON app_users
FOR EACH ROW
EXECUTE FUNCTION update_user_timestamp();

-- Update vehicle timestamp
CREATE OR REPLACE FUNCTION update_vehicle_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_vehicle_timestamp
BEFORE UPDATE ON vehicles
FOR EACH ROW
EXECUTE FUNCTION update_vehicle_timestamp();

-- Update inspection item timestamp
CREATE OR REPLACE FUNCTION update_item_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_item_timestamp
BEFORE UPDATE ON inspection_items
FOR EACH ROW
EXECUTE FUNCTION update_item_timestamp();

-- Update review timestamp
CREATE OR REPLACE FUNCTION update_review_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_review_timestamp
BEFORE UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_review_timestamp();
