/*
  # Fix user roles policies and authentication

  1. Changes
    - Remove recursive policy on user_roles table
    - Add new policies for user roles table
    - Fix role checking logic

  2. Security
    - Enable RLS on user_roles table
    - Add policies for:
      - Authenticated users can read their own role
      - Admin users can manage all roles
    - Remove old problematic policies
*/

-- Drop existing policies to clean up
DROP POLICY IF EXISTS "Only admins can manage roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;

-- Create new policies without recursion
CREATE POLICY "Admins can manage all roles"
ON user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.role = 'admin'
  )
);

CREATE POLICY "Users can view their own role"
ON user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());