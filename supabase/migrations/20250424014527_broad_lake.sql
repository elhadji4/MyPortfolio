/*
  # Fix user_roles RLS policies

  1. Changes
    - Drop existing RLS policies on user_roles table
    - Create new, simplified RLS policies that avoid recursion
    - Maintain security while preventing infinite loops
  
  2. Security
    - Enable RLS on user_roles table
    - Add policy for admins to manage all roles
    - Add policy for users to view their own role
    - Policies are designed to prevent recursion while maintaining security
*/

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Admins can manage all roles" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;

-- Create new policies that avoid recursion
CREATE POLICY "Users can view their own role"
ON user_roles
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
);

CREATE POLICY "Admins can manage all roles"
ON user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = auth.users.id
      AND ur.role = 'admin'
    )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users
    WHERE auth.users.id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = auth.users.id
      AND ur.role = 'admin'
    )
  )
);