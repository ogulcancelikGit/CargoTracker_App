-- CargoTracker Database Schema
-- PostgreSQL Database Setup

-- Drop existing tables (for development)
DROP TABLE IF EXISTS tracking_history CASCADE;
DROP TABLE IF EXISTS shipments CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Create shipments table
CREATE TABLE shipments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tracking_number VARCHAR(100) NOT NULL,
  carrier VARCHAR(50) NOT NULL,
  description VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending',
  estimated_delivery DATE,
  origin VARCHAR(255),
  destination VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT unique_user_tracking UNIQUE(user_id, tracking_number)
);

-- Create tracking_history table
CREATE TABLE tracking_history (
  id SERIAL PRIMARY KEY,
  shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  status VARCHAR(100) NOT NULL,
  location VARCHAR(255),
  description TEXT,
  timestamp TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_shipments_user_id ON shipments(user_id);
CREATE INDEX idx_shipments_tracking_number ON shipments(tracking_number);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_tracking_history_shipment_id ON tracking_history(shipment_id);
CREATE INDEX idx_tracking_history_timestamp ON tracking_history(timestamp DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_last_updated()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to shipments table
CREATE TRIGGER set_shipments_last_updated
  BEFORE UPDATE ON shipments
  FOR EACH ROW
  EXECUTE FUNCTION update_last_updated();

-- Sample data for testing (optional)
-- Uncomment to add a demo user
-- Password is "demo123" (hashed with bcrypt)
-- INSERT INTO users (email, password, name) VALUES
--   ('demo@example.com', '$2a$10$YourHashedPasswordHere', 'Demo User');

-- Comments for documentation
COMMENT ON TABLE users IS 'Registered users of the CargoTracker system';
COMMENT ON TABLE shipments IS 'Tracked shipments for each user';
COMMENT ON TABLE tracking_history IS 'Historical tracking checkpoints for each shipment';
COMMENT ON COLUMN users.password IS 'Bcrypt hashed password (salt rounds: 10)';
COMMENT ON COLUMN shipments.status IS 'Current shipment status: pending, in_transit, delivered, etc.';
