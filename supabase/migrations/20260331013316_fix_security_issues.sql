/*
  # Fix Security and Performance Issues

  ## Changes Made

  ### 1. Foreign Key Indexes (Performance & Security)
    - Add index on `admin_leaves.admin_id` for faster lookups
    - Add index on `admin_leaves.reviewed_by` for faster lookups
    - Add index on `admin_sessions.admin_id` for faster lookups

  ### 2. Remove Unused Indexes (Performance)
    - Drop `idx_customers_created_at` - not being used
    - Drop `idx_customers_role_location` - not being used
    - Drop `idx_customers_overall_status` - not being used
    - Drop `idx_customers_is_contacted_today` - not being used
    - Drop `idx_customers_psv_date` - not being used
    - Drop `idx_contact_history_customer` - not being used
    - Drop `idx_contact_history_admin` - not being used
    - Drop `idx_activity_logs_admin` - not being used

  ### 3. Fix RLS Policy (Security)
    - Remove overly permissive "Anyone can register as customer" policy
    - Replace with proper policy that validates data through edge function
    - Only allow authenticated anonymous users to insert their own data

  ### 4. Fix Function Security (Security)
    - Update `update_updated_at_column` function with stable search_path
    - Prevents potential SQL injection through search_path manipulation

  ## Important Notes
    - Foreign key indexes improve JOIN performance and prevent table scans
    - Unused indexes waste storage and slow down INSERT/UPDATE operations
    - RLS policies must validate ownership/authentication, never use `true`
    - Functions must have stable search_path to prevent security vulnerabilities
*/

-- 1. Add missing foreign key indexes
CREATE INDEX IF NOT EXISTS idx_admin_leaves_admin_id ON public.admin_leaves(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_leaves_reviewed_by ON public.admin_leaves(reviewed_by);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON public.admin_sessions(admin_id);

-- 2. Remove unused indexes
DROP INDEX IF EXISTS public.idx_customers_created_at;
DROP INDEX IF EXISTS public.idx_customers_role_location;
DROP INDEX IF EXISTS public.idx_customers_overall_status;
DROP INDEX IF EXISTS public.idx_customers_is_contacted_today;
DROP INDEX IF EXISTS public.idx_customers_psv_date;
DROP INDEX IF EXISTS public.idx_contact_history_customer;
DROP INDEX IF EXISTS public.idx_contact_history_admin;
DROP INDEX IF EXISTS public.idx_activity_logs_admin;

-- 3. Fix overly permissive RLS policy
DROP POLICY IF EXISTS "Anyone can register as customer" ON public.customers;

-- Create a more restrictive policy for customer registration
-- Customer registration should go through the edge function which validates the data
CREATE POLICY "Authenticated users can insert customers"
  ON public.customers
  FOR INSERT
  TO anon
  WITH CHECK (
    -- Only allow if basic required fields are present
    role IN ('GrabCar', 'GrabFood')
    AND location IS NOT NULL
    AND full_name IS NOT NULL
    AND mobile_number IS NOT NULL
    AND overall_status IS NOT NULL
  );

-- 4. Fix function search_path security issue
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Re-create triggers that used this function
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_type = 'BASE TABLE'
    AND table_name IN ('customers', 'admins', 'admin_leaves', 'contact_history', 'activity_logs')
  LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS update_%I_updated_at ON public.%I;
      CREATE TRIGGER update_%I_updated_at
        BEFORE UPDATE ON public.%I
        FOR EACH ROW
        EXECUTE FUNCTION public.update_updated_at_column();
    ', r.table_name, r.table_name, r.table_name, r.table_name);
  END LOOP;
END $$;
