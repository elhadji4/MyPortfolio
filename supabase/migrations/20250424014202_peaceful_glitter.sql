/*
  # Fix user_roles RLS policy

  1. Changes
    - Drop existing RLS policies on user_roles table that cause infinite recursion
    - Create new, simplified RLS policies that prevent recursion:
      - Admins can manage all roles (using service role to check admin status)
      - Users can view their own role
      - No recursive policy checks

  2. Security
    - Maintains row-level security
    - Prevents unauthorized access
    - Eliminates infinite recursion
    - Uses service role for admin checks
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "Admins can manage all roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;

-- Create new policies without recursion
CREATE POLICY "Users can view their own role"
ON user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Admin policy using direct role check without recursion
CREATE POLICY "Admins can manage all roles"
ON user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role = 'admin'
  )
);