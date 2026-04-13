/*
  # Add Customer Tracking Fields

  ## Overview
  Add additional fields for comprehensive customer tracking

  ## New Columns Added to `customers` table

  ### Registration Tracking
  - `registration_status` (text) - Track registration progress
  
  ## Notes
  - bolt_url and trips_completed were already added in previous migration
  - All new fields are nullable for backward compatibility
  - These fields help admins track customer progress comprehensively
*/

-- Add registration_status field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'customers' AND column_name = 'registration_status'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN registration_status text DEFAULT 'pending';
  END IF;
END $$;