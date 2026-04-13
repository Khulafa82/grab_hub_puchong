/*
  # Grab Hub Puchong - Complete Database Schema

  ## Overview
  This migration creates the complete database structure for the Grab Hub Puchong registration system,
  including customer management, admin role-based access, and all tracking features.

  ## New Tables

  ### 1. `customers`
  Stores all customer registration data from the 6-step form
  - `id` (uuid, primary key)
  - `role` (text) - GrabCar or GrabFood
  - `location` (text) - Klang Valley, Outside Klang Valley, Sabah & Sarawak
  - `account_status` (text) - new or reactivation
  - `has_blue_ic` (boolean)
  - `license_type` (text) - full, p, none
  - `has_criminal_record` (boolean)
  - `has_psv` (boolean, nullable) - only for GrabCar
  - `psv_status` (text, nullable) - pending, booked, valid
  - `psv_date` (date, nullable)
  - `psv_location` (text, nullable)
  - `has_car` (boolean, nullable) - only for GrabCar
  - `car_model` (text, nullable)
  - `car_year` (text, nullable)
  - `car_status` (text, nullable) - own, rental
  - `car_rental_type` (text, nullable)
  - `car_rental_date` (date, nullable)
  - `has_motorcycle` (boolean, nullable) - only for GrabFood
  - `full_name` (text)
  - `ic_number` (text)
  - `email` (text)
  - `mobile_number` (text)
  - `state` (text)
  - `insurance_status` (text, nullable) - pending, valid, expired
  - `insurance_name` (text, nullable)
  - `insurance_expiry_date` (date, nullable)
  - `overall_status` (text) - pending, acquired_in_bolt, duplicate, error, completed
  - `overall_status_link` (text, nullable) - evidence link for completed/acquired
  - `assigned_admin_id` (uuid, nullable) - references admins
  - `last_contacted_at` (timestamptz, nullable)
  - `contact_count` (integer) - how many times contacted
  - `is_contacted_today` (boolean) - reset daily
  - `notes` (text, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `admins`
  Stores admin user accounts with role-based access
  - `id` (uuid, primary key)
  - `username` (text, unique)
  - `password_hash` (text) - hashed password
  - `role` (text) - boss, it_tech, admin
  - `location_incharge` (text[]) - array: KV, OKV, Sabah_Sarawak
  - `service_incharge` (text[]) - array: GrabCar, GrabFood
  - `account_status_incharge` (text[]) - array: new, reactivation
  - `is_active` (boolean) - account active status
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `admin_bio`
  Stores admin profile customization
  - `id` (uuid, primary key)
  - `admin_id` (uuid, references admins)
  - `profile_picture_url` (text, nullable)
  - `display_name` (text, nullable)
  - `bio_description` (text, nullable)
  - `phone_number` (text, nullable)
  - `email` (text, nullable)
  - `theme` (text) - light or dark
  - `updated_at` (timestamptz)

  ### 4. `admin_leaves`
  Stores leave requests (vacation, MC, resignation)
  - `id` (uuid, primary key)
  - `admin_id` (uuid, references admins)
  - `leave_type` (text) - vacation, mc, resignation
  - `start_date` (date)
  - `end_date` (date, nullable)
  - `reason` (text)
  - `document_url` (text, nullable)
  - `status` (text) - pending, approved, denied
  - `reviewed_by` (uuid, nullable) - references admins (boss)
  - `reviewed_at` (timestamptz, nullable)
  - `created_at` (timestamptz)

  ### 5. `contact_history`
  Tracks when admins contact customers
  - `id` (uuid, primary key)
  - `customer_id` (uuid, references customers)
  - `admin_id` (uuid, references admins)
  - `contacted_at` (timestamptz)
  - `notes` (text, nullable)

  ### 6. `activity_logs`
  Tracks all admin activities for boss oversight
  - `id` (uuid, primary key)
  - `admin_id` (uuid, references admins)
  - `action` (text) - login, customer_update, contact, etc
  - `details` (jsonb) - additional details
  - `created_at` (timestamptz)

  ### 7. `admin_sessions`
  Stores admin login sessions
  - `id` (uuid, primary key)
  - `admin_id` (uuid, references admins)
  - `token` (text, unique)
  - `expires_at` (timestamptz)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Create policies for authenticated access only
  - Admins can only access data based on their role
  - Boss has full access, IT Tech manages admins, Admin manages customers

  ## Notes
  - Customer assignment is done via round-robin based on admin specialization
  - Contact refresh mechanism resets `is_contacted_today` daily
  - PSV and insurance tracking with date fields for calendar views
*/

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('GrabCar', 'GrabFood')),
  location text NOT NULL CHECK (location IN ('Klang Valley', 'Outside Klang Valley', 'Sabah & Sarawak')),
  account_status text NOT NULL CHECK (account_status IN ('new', 'reactivation')),
  has_blue_ic boolean NOT NULL DEFAULT false,
  license_type text NOT NULL CHECK (license_type IN ('full', 'p', 'none')),
  has_criminal_record boolean NOT NULL DEFAULT false,
  has_psv boolean,
  psv_status text CHECK (psv_status IN ('pending', 'booked', 'valid')),
  psv_date date,
  psv_location text,
  has_car boolean,
  car_model text,
  car_year text,
  car_status text CHECK (car_status IN ('own', 'rental')),
  car_rental_type text,
  car_rental_date date,
  has_motorcycle boolean,
  full_name text NOT NULL,
  ic_number text NOT NULL,
  email text NOT NULL,
  mobile_number text NOT NULL,
  state text NOT NULL,
  insurance_status text CHECK (insurance_status IN ('pending', 'valid', 'expired')),
  insurance_name text,
  insurance_expiry_date date,
  overall_status text NOT NULL DEFAULT 'pending' CHECK (overall_status IN ('pending', 'acquired_in_bolt', 'duplicate', 'error', 'completed')),
  overall_status_link text,
  assigned_admin_id uuid,
  last_contacted_at timestamptz,
  contact_count integer DEFAULT 0,
  is_contacted_today boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('boss', 'it_tech', 'admin')),
  location_incharge text[] DEFAULT '{}',
  service_incharge text[] DEFAULT '{}',
  account_status_incharge text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create admin_bio table
CREATE TABLE IF NOT EXISTS admin_bio (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid UNIQUE NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  profile_picture_url text,
  display_name text,
  bio_description text,
  phone_number text,
  email text,
  theme text DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  updated_at timestamptz DEFAULT now()
);

-- Create admin_leaves table
CREATE TABLE IF NOT EXISTS admin_leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  leave_type text NOT NULL CHECK (leave_type IN ('vacation', 'mc', 'resignation')),
  start_date date NOT NULL,
  end_date date,
  reason text NOT NULL,
  document_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
  reviewed_by uuid REFERENCES admins(id),
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create contact_history table
CREATE TABLE IF NOT EXISTS contact_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  contacted_at timestamptz DEFAULT now(),
  notes text
);

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create admin_sessions table
CREATE TABLE IF NOT EXISTS admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Add foreign key constraint for assigned_admin_id
ALTER TABLE customers
ADD CONSTRAINT fk_assigned_admin
FOREIGN KEY (assigned_admin_id) REFERENCES admins(id) ON DELETE SET NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_customers_assigned_admin ON customers(assigned_admin_id);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at);
CREATE INDEX IF NOT EXISTS idx_customers_role_location ON customers(role, location);
CREATE INDEX IF NOT EXISTS idx_customers_overall_status ON customers(overall_status);
CREATE INDEX IF NOT EXISTS idx_customers_is_contacted_today ON customers(is_contacted_today);
CREATE INDEX IF NOT EXISTS idx_customers_psv_date ON customers(psv_date) WHERE psv_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_contact_history_customer ON contact_history(customer_id);
CREATE INDEX IF NOT EXISTS idx_contact_history_admin ON contact_history(admin_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_admin ON activity_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);

-- Enable Row Level Security
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_bio ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

-- Customers: Public can insert (for registration), no read access
CREATE POLICY "Anyone can register as customer"
  ON customers FOR INSERT
  TO anon
  WITH CHECK (true);

-- Admins policies will be handled via Edge Functions with service role
-- For now, restrict direct access
CREATE POLICY "No direct admin access"
  ON admins FOR ALL
  TO anon
  USING (false);

CREATE POLICY "No direct admin_bio access"
  ON admin_bio FOR ALL
  TO anon
  USING (false);

CREATE POLICY "No direct admin_leaves access"
  ON admin_leaves FOR ALL
  TO anon
  USING (false);

CREATE POLICY "No direct contact_history access"
  ON contact_history FOR ALL
  TO anon
  USING (false);

CREATE POLICY "No direct activity_logs access"
  ON activity_logs FOR ALL
  TO anon
  USING (false);

CREATE POLICY "No direct admin_sessions access"
  ON admin_sessions FOR ALL
  TO anon
  USING (false);

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at
  BEFORE UPDATE ON admins
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_bio_updated_at
  BEFORE UPDATE ON admin_bio
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();