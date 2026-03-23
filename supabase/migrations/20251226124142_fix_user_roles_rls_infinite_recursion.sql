/*
  # Fix infinite recursion in user_roles RLS policies

  1. Changes
    - Drop existing problematic policies on user_roles table
    - Create simple, non-recursive RLS policies
    - Users can read their own role
    - Service role can manage all roles (bypasses RLS anyway)
  
  2. Security
    - Enable RLS on user_roles table
    - Policy checks auth.uid() directly without querying user_roles
    - No circular dependencies
*/

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own role" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;
DROP POLICY IF EXISTS "Service role can manage user_roles" ON user_roles;
DROP POLICY IF EXISTS "Users can read their own user_roles" ON user_roles;

-- Create user_roles table if it doesn't exist
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL DEFAULT 'user',
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Create simple policy for users to read their own role
-- IMPORTANT: This policy must NOT query user_roles table to avoid infinite recursion
CREATE POLICY "Users can read their own role"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Note: Insert, update, and delete policies are intentionally not created
-- These operations should be done using the service role key or through secure functions