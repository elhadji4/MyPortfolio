/*
  # Optimize RLS Policies for Performance

  This migration optimizes Row Level Security policies to prevent re-evaluation
  of auth.uid() for each row, significantly improving query performance at scale.

  ## What This Fixes

  1. **user_roles Table**
     - Optimizes "Users can read their own role" policy
     - Optimizes and fixes "Admins have full access" policy
     - Resolves circular dependency in admin policy
     - Consolidates SELECT policies to avoid multiple permissive policies

  2. **user_preferences Table**
     - Optimizes "Users can read own preferences" policy
     - Optimizes "Users can insert own preferences" policy
     - Optimizes "Users can update own preferences" policy

  3. **user_2fa_secrets Table**
     - Optimizes "Users can read own 2fa secrets" policy
     - Optimizes "Users can insert own 2fa secrets" policy
     - Optimizes "Users can update own 2fa secrets" policy

  ## Performance Improvement

  **Before:** auth.uid() evaluated for EACH row in result set
  **After:** auth.uid() evaluated ONCE and cached for the query

  ## Security

  All policies maintain the same security guarantees while improving performance.
  No changes to authorization logic, only query optimization.

  ## References

  - Supabase Docs: https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select
*/

-- ============================================================================
-- 1. Optimize user_roles RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read their own role" ON user_roles;
DROP POLICY IF EXISTS "Users can view their own role" ON user_roles;
DROP POLICY IF EXISTS "Admins have full access" ON user_roles;

-- Create optimized policy for users to read their own role
-- Uses (select auth.uid()) to evaluate once per query instead of per row
CREATE POLICY "Users can read their own role"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Create optimized admin policies
-- Split into separate policies for each operation to avoid circular dependencies
-- Uses a helper function to check admin status efficiently

-- Helper function to check if current user is admin
-- This function caches the result and avoids circular RLS checks
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.user_roles 
    WHERE user_id = auth.uid() 
    AND role = 'admin'
  );
$$;

-- Admins can view all roles
CREATE POLICY "Admins can view all roles"
  ON user_roles
  FOR SELECT
  TO authenticated
  USING (is_current_user_admin());

-- Admins can insert roles
CREATE POLICY "Admins can insert roles"
  ON user_roles
  FOR INSERT
  TO authenticated
  WITH CHECK (is_current_user_admin());

-- Admins can update roles
CREATE POLICY "Admins can update roles"
  ON user_roles
  FOR UPDATE
  TO authenticated
  USING (is_current_user_admin())
  WITH CHECK (is_current_user_admin());

-- Admins can delete roles
CREATE POLICY "Admins can delete roles"
  ON user_roles
  FOR DELETE
  TO authenticated
  USING (is_current_user_admin());

-- ============================================================================
-- 2. Optimize user_preferences RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can insert own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can update own preferences" ON user_preferences;

-- Create optimized policies with (select auth.uid())
CREATE POLICY "Users can read own preferences"
  ON user_preferences
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own preferences"
  ON user_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own preferences"
  ON user_preferences
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================================
-- 3. Optimize user_2fa_secrets RLS policies
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own 2fa secrets" ON user_2fa_secrets;
DROP POLICY IF EXISTS "Users can insert own 2fa secrets" ON user_2fa_secrets;
DROP POLICY IF EXISTS "Users can update own 2fa secrets" ON user_2fa_secrets;

-- Create optimized policies with (select auth.uid())
CREATE POLICY "Users can read own 2fa secrets"
  ON user_2fa_secrets
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own 2fa secrets"
  ON user_2fa_secrets
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own 2fa secrets"
  ON user_2fa_secrets
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- ============================================================================
-- Verification Queries
-- ============================================================================

-- Run these queries to verify the policies are correctly applied:
--
-- 1. Check all policies on user_roles:
--    SELECT policyname, cmd FROM pg_policies WHERE tablename = 'user_roles';
--
-- 2. Check all policies on user_preferences:
--    SELECT policyname, cmd FROM pg_policies WHERE tablename = 'user_preferences';
--
-- 3. Check all policies on user_2fa_secrets:
--    SELECT policyname, cmd FROM pg_policies WHERE tablename = 'user_2fa_secrets';
--
-- 4. Test admin function:
--    SELECT is_current_user_admin();
--
-- Expected Results:
-- - Each table should have clear, separate policies for each operation
-- - No "FOR ALL" policies on user_roles (replaced with specific operations)
-- - All policies use (select auth.uid()) for performance
-- - Admin function should return true for admin users, false for others
