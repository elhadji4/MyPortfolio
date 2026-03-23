/*
  # Add admin user

  1. User Creation
    - Creates a new admin user with the provided email
    - Sets up authentication for the portfolio admin panel
  
  2. Security
    - Password is hashed securely by Supabase Auth
    - User will be able to change password after login
*/

-- Insert a user into the auth.users table
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'elhadji4@live.com',
  crypt('Al_013579a_@djazir', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Admin User"}',
  now(),
  now(),
  '',
  '',
  '',
  ''
) ON CONFLICT DO NOTHING;

-- Create a profile entry for the admin user
-- First check if a profile with this ID already exists
DO $$
DECLARE
  profile_exists BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM profile WHERE email = 'elhadji4@live.com'
  ) INTO profile_exists;
  
  IF NOT profile_exists THEN
    INSERT INTO profile (
      name,
      email,
      tagline,
      bio,
      location
    ) VALUES (
      'Nahim Hadji',
      'elhadji4@live.com',
      'Contemplative coder and analyst. Inspired by tough problems.',
      'Hello! I''m Nahim, a passionate Data Scientist based in Paris, France. With a strong foundation in mathematics and computer science, I specialize in turning complex data into actionable insights.',
      'Paris, France'
    );
  END IF;
END $$;