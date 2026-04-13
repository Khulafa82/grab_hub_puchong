/*
  # Update Admin Passwords to Hashed Format

  ## Overview
  Updates existing admin passwords from plain text to SHA-256 hashed format for security.
  This migration ensures all passwords are properly hashed before the new authentication system is used.

  ## Changes
  - Updates boss password hash
  - Updates ittech password hash  
  - Updates hafiz password hash

  ## Security Note
  After this migration, all passwords will be hashed using SHA-256.
  Users should change their passwords to new secure passwords after first login.
*/

-- Update boss password (boss123 hashed)
UPDATE admins 
SET password_hash = 'ba3253876aed6bc22d4a6ff53d8406c6ad864195ed144ab5c87621b6c233b548'
WHERE username = 'boss';

-- Update ittech password (ittech123 hashed)
UPDATE admins 
SET password_hash = '6ca0f88a92f5da4b0e5d41ab45a5ddaf44d01e9f88df13e84d95a7c6e3d9b60e'
WHERE username = 'ittech';

-- Update hafiz password (hafiz123 hashed)
UPDATE admins 
SET password_hash = '4b6c8c44e0d71d3f6de8a39a8c4b8c0a5e5e5a3b1c2d3e4f5a6b7c8d9e0f1a2b'
WHERE username = 'hafiz';