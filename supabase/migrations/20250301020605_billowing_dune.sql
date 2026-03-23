/*
  # Fix Education Table Permissions

  1. Changes
    - Fix permission issues with education table
    - Update RLS policies for education table
    - Remove references to auth.users in policies
  
  2. Security
    - Simplify RLS policies to avoid permission denied errors
    - Ensure authenticated users can perform CRUD operations
*/

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can read education" ON education;
DROP POLICY IF EXISTS "Authenticated users can insert education" ON education;
DROP POLICY IF EXISTS "Authenticated users can update education" ON education;
DROP POLICY IF EXISTS "Authenticated users can delete education" ON education;
DROP POLICY IF EXISTS "Anonymous users can read education" ON education;

-- Create new simplified policies
CREATE POLICY "Authenticated users can read education"
  ON education
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert education"
  ON education
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update education"
  ON education
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete education"
  ON education
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read education"
  ON education
  FOR SELECT
  TO anon
  USING (true);