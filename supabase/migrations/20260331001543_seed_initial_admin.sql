/*
  # Seed Initial Admin Accounts

  ## Overview
  Creates initial admin accounts for the Grab Hub Puchong system to allow immediate access

  ## Accounts Created
  1. Boss Account
    - Username: boss
    - Password: boss123
    - Role: boss
    - Full access to all features including analytics and admin management

  2. IT Tech Account
    - Username: ittech
    - Password: ittech123
    - Role: it_tech
    - Access to admin account management

  3. Admin Account
    - Username: hafiz
    - Password: hafiz123
    - Role: admin
    - In-charge of: Klang Valley, GrabCar, New Accounts

  ## Security Note
  These are default credentials for initial setup.
  Users should change these passwords immediately after first login.
*/

-- Insert boss admin
DO $$
DECLARE
  boss_id uuid;
BEGIN
  INSERT INTO admins (username, password_hash, role, location_incharge, service_incharge, account_status_incharge)
  VALUES ('boss', 'boss123', 'boss', ARRAY[]::text[], ARRAY[]::text[], ARRAY[]::text[])
  RETURNING id INTO boss_id;

  INSERT INTO admin_bio (admin_id, theme)
  VALUES (boss_id, 'light');
END $$;

-- Insert IT tech admin
DO $$
DECLARE
  it_id uuid;
BEGIN
  INSERT INTO admins (username, password_hash, role, location_incharge, service_incharge, account_status_incharge)
  VALUES ('ittech', 'ittech123', 'it_tech', ARRAY[]::text[], ARRAY[]::text[], ARRAY[]::text[])
  RETURNING id INTO it_id;

  INSERT INTO admin_bio (admin_id, theme)
  VALUES (it_id, 'light');
END $$;

-- Insert regular admin (hafiz)
DO $$
DECLARE
  admin_id uuid;
BEGIN
  INSERT INTO admins (username, password_hash, role, location_incharge, service_incharge, account_status_incharge)
  VALUES ('hafiz', 'hafiz123', 'admin', ARRAY['Klang Valley'], ARRAY['GrabCar'], ARRAY['new'])
  RETURNING id INTO admin_id;

  INSERT INTO admin_bio (admin_id, theme)
  VALUES (admin_id, 'light');
END $$;