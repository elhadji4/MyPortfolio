-- This migration fixes any issues with the certificates table and its policies

-- First, ensure the certificates table exists with the correct structure
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  issuer text NOT NULL,
  date text NOT NULL,
  link text,
  badge text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can read certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can insert certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can update certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can delete certificates" ON certificates;
DROP POLICY IF EXISTS "Anonymous users can read certificates" ON certificates;

-- Enable Row Level Security if not already enabled
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Create new simplified policies with more permissive settings
CREATE POLICY "Authenticated users can read certificates"
  ON certificates
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert certificates"
  ON certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update certificates"
  ON certificates
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete certificates"
  ON certificates
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read certificates"
  ON certificates
  FOR SELECT
  TO anon
  USING (true);