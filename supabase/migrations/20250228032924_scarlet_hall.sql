/*
  # Fix profile permissions

  1. Changes
    - Add explicit policies for profile table to ensure proper access
    - Fix any potential issues with profile table permissions
*/

-- Make sure RLS is enabled on profile table
ALTER TABLE IF EXISTS profile ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can read profile" ON profile;
DROP POLICY IF EXISTS "Authenticated users can update profile" ON profile;
DROP POLICY IF EXISTS "Anonymous users can read profile" ON profile;

-- Create new policies with proper permissions
CREATE POLICY "Authenticated users can read profile"
  ON profile
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert profile"
  ON profile
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update profile"
  ON profile
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anonymous users can read profile"
  ON profile
  FOR SELECT
  TO anon
  USING (true);