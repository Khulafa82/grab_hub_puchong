/*
  # Fix Admin Password Hashes

  ## Overview
  Corrects the SHA-256 password hashes for admin accounts to match the authentication system.

  ## Changes
  - Updates boss password hash to correct SHA-256 hash of "boss123"
  - Updates ittech password hash to correct SHA-256 hash of "ittech123"  
  - Updates hafiz password hash to correct SHA-256 hash of "hafiz123"

  ## Security Note
  These hashes are generated using SHA-256 and match the server-side authentication logic.
*/

-- Update boss password (boss123 -> correct SHA-256 hash)
UPDATE admins 
SET password_hash = '13929b448b649474f5cb3cae0a776afa94b28b53d96edf9d28862d70389b11f8'
WHERE username = 'boss';

-- Update ittech password (ittech123 -> correct SHA-256 hash)
UPDATE admins 
SET password_hash = '06bc3ed5672cc27133a7c8f731932e76ac5f3d7ec6e560670538943b01e5af0b'
WHERE username = 'ittech';

-- Update hafiz password (hafiz123 -> correct SHA-256 hash)
UPDATE admins 
SET password_hash = '16b75bda73bdbff75fcde2fc39cf2be5c8b504761c760069028a1b6a434e33c8'
WHERE username = 'hafiz';