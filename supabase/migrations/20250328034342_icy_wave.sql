/*
  # Add phone number to user metadata

  1. Changes
    - Add phone number to user metadata
    - Update existing admin user with phone number
*/

-- Update the admin user's metadata to include phone number
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data || 
  jsonb_build_object(
    'phone_number', '+33605804582',
    'two_factor_enabled', true
  )
WHERE email = 'elhadji4@live.com';