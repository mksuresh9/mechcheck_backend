-- Enhanced Inspection Workflow Migration
-- Extends the existing inspection system with comprehensive vehicle inspection capabilities

-- ==================== ALTER INSPECTION_ITEMS TABLE ====================
-- Add more detailed fields for comprehensive inspection tracking
ALTER TABLE inspection_items ADD COLUMN IF NOT EXISTS 
  item_type VARCHAR(50) NOT NULL DEFAULT 'general' 
  CHECK (item_type IN ('engine', 'brakes', 'tyres', 'battery', 'oil', 'lights', 'general'));

ALTER TABLE inspection_items ADD COLUMN IF NOT EXISTS severity_level VARCHAR(20);
ALTER TABLE inspection_items ADD COLUMN IF NOT EXISTS recommended_action TEXT;
ALTER TABLE inspection_items ADD COLUMN IF NOT EXISTS parts_needed TEXT;

-- Add multiple image support
ALTER TABLE inspection_items ADD COLUMN IF NOT EXISTS image_urls TEXT[];

-- ==================== CREATE INSPECTION_IMAGES TABLE ====================
-- Track multiple images per inspection item
CREATE TABLE IF NOT EXISTS inspection_images (
  id SERIAL PRIMARY KEY,
  inspection_item_id INTEGER NOT NULL REFERENCES inspection_items(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type VARCHAR(50), -- before, after, closeup, etc.
  description TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_inspection_item (inspection_item_id)
);

-- ==================== ALTER INSPECTION_REPORTS TABLE ====================
-- Enhance inspection reports with comprehensive data
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS overall_condition VARCHAR(50);
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS safety_score INTEGER DEFAULT 0;
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS performance_score INTEGER DEFAULT 0;
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS maintenance_urgency VARCHAR(20);
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS estimated_repair_cost DECIMAL(10, 2);
ALTER TABLE inspection_reports ADD COLUMN IF NOT EXISTS inspection_categories JSONB;

-- ==================== CREATE INSPECTION_RECOMMENDATIONS TABLE ====================
-- Structured recommendations system
CREATE TABLE IF NOT EXISTS inspection_recommendations (
  id SERIAL PRIMARY KEY,
  inspection_report_id INTEGER NOT NULL REFERENCES inspection_reports(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL, -- engine, brakes, tyres, etc.
  priority VARCHAR(20) NOT NULL CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  recommendation TEXT NOT NULL,
  estimated_cost DECIMAL(10, 2),
  parts_required JSONB, -- array of parts needed
  urgency_days INTEGER, -- days until action needed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_report_id (inspection_report_id),
  INDEX idx_priority (priority),
  INDEX idx_category (category)
);

-- ==================== UPDATE VEHICLES TABLE ====================
-- Add health score tracking
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS overall_health_score INTEGER DEFAULT 0;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS last_inspection_health_score INTEGER;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS inspection_count INTEGER DEFAULT 0;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS next_service_date DATE;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS mileage_km INTEGER;

-- ==================== CREATE INSPECTION_TEMPLATES TABLE ====================
-- Store inspection templates for different vehicle types
CREATE TABLE IF NOT EXISTS inspection_templates (
  id SERIAL PRIMARY KEY,
  vehicle_type VARCHAR(20) NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  checklist_items JSONB NOT NULL, -- array of inspection items to check
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_vehicle_type (vehicle_type)
);

-- ==================== INSERT DEFAULT TEMPLATES ====================
-- Car inspection template
INSERT INTO inspection_templates (vehicle_type, name, description, checklist_items) VALUES
('car', 'Comprehensive Car Inspection', 'Full vehicle inspection for cars', 
  '[
    {"category": "Engine", "type": "engine", "subchecks": ["Engine oil level", "Engine coolant level", "Engine noise", "Smoke/emissions"]},
    {"category": "Brakes", "type": "brakes", "subchecks": ["Brake pads thickness", "Brake fluid level", "Brake response", "Brake noise"]},
    {"category": "Tyres", "type": "tyres", "subchecks": ["Tyre pressure", "Tyre tread depth", "Tyre wear pattern", "Wheel damage"]},
    {"category": "Battery", "type": "battery", "subchecks": ["Battery voltage", "Battery terminal condition", "Battery age"]},
    {"category": "Oil Condition", "type": "oil", "subchecks": ["Oil color", "Oil viscosity", "Oil change interval"]},
    {"category": "Lights", "type": "lights", "subchecks": ["Headlights", "Tail lights", "Brake lights", "Turn signals"]}
  ]'::jsonb)
ON CONFLICT DO NOTHING;

-- Bike inspection template  
INSERT INTO inspection_templates (vehicle_type, name, description, checklist_items) VALUES
('bike', 'Comprehensive Bike Inspection', 'Full vehicle inspection for bikes',
  '[
    {"category": "Engine", "type": "engine", "subchecks": ["Engine oil level", "Engine cooling", "Engine noise", "Smoke/emissions"]},
    {"category": "Brakes", "type": "brakes", "subchecks": ["Front brake pads", "Rear brake pads", "Brake fluid level", "Brake response"]},
    {"category": "Tyres", "type": "tyres", "subchecks": ["Front tyre pressure", "Rear tyre pressure", "Tyre tread depth", "Tyre condition"]},
    {"category": "Battery", "type": "battery", "subchecks": ["Battery voltage", "Battery terminal condition"]},
    {"category": "Lights", "type": "lights", "subchecks": ["Headlight", "Tail light", "Brake light", "Indicators"]},
    {"category": "Chain", "type": "general", "subchecks": ["Chain tension", "Chain lubrication", "Chain wear"]}
  ]'::jsonb)
ON CONFLICT DO NOTHING;

-- ==================== CREATE HEALTH_SCORE_HISTORY TABLE ====================
-- Track health score changes over time
CREATE TABLE IF NOT EXISTS health_score_history (
  id SERIAL PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  inspection_report_id INTEGER NOT NULL REFERENCES inspection_reports(id) ON DELETE CASCADE,
  health_score INTEGER NOT NULL,
  safety_score INTEGER,
  performance_score INTEGER,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  INDEX idx_vehicle_id (vehicle_id),
  INDEX idx_recorded_at (recorded_at)
);

-- ==================== INDEXES FOR PERFORMANCE ====================
CREATE INDEX IF NOT EXISTS idx_inspection_items_type ON inspection_items(item_type);
CREATE INDEX IF NOT EXISTS idx_inspection_items_status ON inspection_items(status);
CREATE INDEX IF NOT EXISTS idx_inspection_reports_health ON inspection_reports(health_score);
CREATE INDEX IF NOT EXISTS idx_vehicles_health ON vehicles(overall_health_score);

-- ==================== TRIGGER FOR HEALTH SCORE UPDATE ====================
-- Auto-update health score when inspection completed
CREATE OR REPLACE FUNCTION update_vehicle_health_score()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE vehicles 
  SET 
    overall_health_score = NEW.health_score,
    last_inspection_health_score = NEW.health_score,
    last_inspection_date = NOW(),
    inspection_count = inspection_count + 1,
    updated_at = NOW()
  WHERE id = (
    SELECT vehicle_id FROM inspection_requests WHERE id = NEW.inspection_request_id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF NOT EXISTS trigger_update_health_score ON inspection_reports;
CREATE TRIGGER trigger_update_health_score
AFTER INSERT ON inspection_reports
FOR EACH ROW
EXECUTE FUNCTION update_vehicle_health_score();
