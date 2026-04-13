/*
  # Enhanced System Features Schema

  ## Overview
  This migration adds comprehensive features for:
  - Round-robin admin assignment tracking
  - PSV calendar and class management
  - Enhanced leave management with file uploads
  - Customer progress tracking

  ## New Tables

  ### 1. `admin_assignment_queue`
  Tracks the round-robin admin assignment sequence
  - `id` (uuid, primary key)
  - `last_assigned_admin_id` (uuid, foreign key to admins)
  - `assignment_count` (integer) - total assignments made
  - `updated_at` (timestamptz)

  ### 2. `psv_classes`
  Manages PSV class schedules
  - `id` (uuid, primary key)
  - `class_date` (date) - date of the PSV class
  - `class_time` (text) - time of the class
  - `location` (text) - venue/location
  - `max_capacity` (integer) - maximum students
  - `current_capacity` (integer) - current enrolled count
  - `instructor_name` (text, nullable)
  - `notes` (text, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `psv_class_enrollments`
  Tracks customer enrollments in PSV classes
  - `id` (uuid, primary key)
  - `psv_class_id` (uuid, foreign key to psv_classes)
  - `customer_id` (uuid, foreign key to customers)
  - `enrolled_at` (timestamptz)
  - `status` (text) - 'enrolled', 'attended', 'missed', 'cancelled'

  ## Modified Tables

  ### `admin_leaves`
  - Add `document_file_name` (text, nullable) - original filename
  - Add `document_file_type` (text, nullable) - MIME type
  - Add `document_file_size` (integer, nullable) - file size in bytes
  - Keep `document_url` for backward compatibility

  ### `customers`
  - Add `trips_completed` (integer, default 0) - track completed trips
  - Add `bolt_url` (text, nullable) - link to Grab Alpha system

  ## Security
  - Enable RLS on all new tables
  - Add appropriate policies for admin, IT tech, and boss roles
  - Ensure customers cannot access admin-only data

  ## Important Notes
  - Round-robin logic will be implemented in edge functions
  - PSV calendar supports multiple classes per day
  - File uploads for leaves will be stored in Supabase Storage
  - Backward compatible with existing data
*/

-- 1. Create admin assignment queue table
CREATE TABLE IF NOT EXISTS public.admin_assignment_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  last_assigned_admin_id uuid REFERENCES public.admins(id) ON DELETE SET NULL,
  assignment_count integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.admin_assignment_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only IT tech and boss can view assignment queue"
  ON public.admin_assignment_queue
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      JOIN public.admins a ON s.admin_id = a.id
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND a.role IN ('it_tech', 'boss')
      AND s.expires_at > now()
    )
  );

CREATE POLICY "Only IT tech can update assignment queue"
  ON public.admin_assignment_queue
  FOR UPDATE
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      JOIN public.admins a ON s.admin_id = a.id
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND a.role = 'it_tech'
      AND s.expires_at > now()
    )
  );

-- 2. Create PSV classes table
CREATE TABLE IF NOT EXISTS public.psv_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_date date NOT NULL,
  class_time text NOT NULL,
  location text NOT NULL,
  max_capacity integer DEFAULT 20,
  current_capacity integer DEFAULT 0,
  instructor_name text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.psv_classes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view PSV classes"
  ON public.psv_classes
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND s.expires_at > now()
    )
  );

CREATE POLICY "IT tech and boss can manage PSV classes"
  ON public.psv_classes
  FOR ALL
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      JOIN public.admins a ON s.admin_id = a.id
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND a.role IN ('it_tech', 'boss')
      AND s.expires_at > now()
    )
  );

-- 3. Create PSV class enrollments table
CREATE TABLE IF NOT EXISTS public.psv_class_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  psv_class_id uuid NOT NULL REFERENCES public.psv_classes(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  enrolled_at timestamptz DEFAULT now(),
  status text DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'attended', 'missed', 'cancelled')),
  UNIQUE(psv_class_id, customer_id)
);

ALTER TABLE public.psv_class_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view PSV enrollments"
  ON public.psv_class_enrollments
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND s.expires_at > now()
    )
  );

CREATE POLICY "IT tech and boss can manage PSV enrollments"
  ON public.psv_class_enrollments
  FOR ALL
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_sessions s
      JOIN public.admins a ON s.admin_id = a.id
      WHERE s.token = current_setting('request.headers', true)::json->>'authorization'
      AND a.role IN ('it_tech', 'boss')
      AND s.expires_at > now()
    )
  );

-- 4. Add new columns to admin_leaves for file uploads
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_leaves' AND column_name = 'document_file_name'
  ) THEN
    ALTER TABLE public.admin_leaves ADD COLUMN document_file_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_leaves' AND column_name = 'document_file_type'
  ) THEN
    ALTER TABLE public.admin_leaves ADD COLUMN document_file_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_leaves' AND column_name = 'document_file_size'
  ) THEN
    ALTER TABLE public.admin_leaves ADD COLUMN document_file_size integer;
  END IF;
END $$;

-- 5. Add new columns to customers table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'customers' AND column_name = 'trips_completed'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN trips_completed integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'customers' AND column_name = 'bolt_url'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN bolt_url text;
  END IF;
END $$;

-- 6. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_psv_classes_date ON public.psv_classes(class_date);
CREATE INDEX IF NOT EXISTS idx_psv_enrollments_class ON public.psv_class_enrollments(psv_class_id);
CREATE INDEX IF NOT EXISTS idx_psv_enrollments_customer ON public.psv_class_enrollments(customer_id);
CREATE INDEX IF NOT EXISTS idx_customers_trips_completed ON public.customers(trips_completed);

-- 7. Create triggers for updated_at
DROP TRIGGER IF EXISTS update_psv_classes_updated_at ON public.psv_classes;
CREATE TRIGGER update_psv_classes_updated_at
  BEFORE UPDATE ON public.psv_classes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_admin_assignment_queue_updated_at ON public.admin_assignment_queue;
CREATE TRIGGER update_admin_assignment_queue_updated_at
  BEFORE UPDATE ON public.admin_assignment_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Initialize admin assignment queue with first entry
INSERT INTO public.admin_assignment_queue (assignment_count)
VALUES (0)
ON CONFLICT DO NOTHING;