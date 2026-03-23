-- Add quick_facts column to profile table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile' AND column_name = 'quick_facts'
  ) THEN
    ALTER TABLE profile ADD COLUMN quick_facts JSONB DEFAULT '{
      "experience": "5+ Years Coding Experience",
      "education": "Master''s in Data Science",
      "coffee": "Coffee Enthusiast",
      "languages": "Speaks 3 Languages"
    }'::JSONB;
  END IF;
END $$;

-- Simplify RLS policies for all tables to ensure they work properly
-- Profile table policies
DROP POLICY IF EXISTS "Authenticated users can read profile" ON profile;
DROP POLICY IF EXISTS "Authenticated users can update profile" ON profile;
DROP POLICY IF EXISTS "Authenticated users can insert profile" ON profile;
DROP POLICY IF EXISTS "Anonymous users can read profile" ON profile;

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

-- Projects table policies
DROP POLICY IF EXISTS "Authenticated users can read projects" ON projects;
DROP POLICY IF EXISTS "Authenticated users can insert projects" ON projects;
DROP POLICY IF EXISTS "Authenticated users can update projects" ON projects;
DROP POLICY IF EXISTS "Authenticated users can delete projects" ON projects;
DROP POLICY IF EXISTS "Anonymous users can read projects" ON projects;

CREATE POLICY "Authenticated users can read projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete projects"
  ON projects
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read projects"
  ON projects
  FOR SELECT
  TO anon
  USING (true);

-- Skills table policies
DROP POLICY IF EXISTS "Authenticated users can read skills" ON skills;
DROP POLICY IF EXISTS "Authenticated users can insert skills" ON skills;
DROP POLICY IF EXISTS "Authenticated users can update skills" ON skills;
DROP POLICY IF EXISTS "Authenticated users can delete skills" ON skills;
DROP POLICY IF EXISTS "Anonymous users can read skills" ON skills;

CREATE POLICY "Authenticated users can read skills"
  ON skills
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert skills"
  ON skills
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update skills"
  ON skills
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete skills"
  ON skills
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read skills"
  ON skills
  FOR SELECT
  TO anon
  USING (true);

-- Education table policies
DROP POLICY IF EXISTS "Authenticated users can read education" ON education;
DROP POLICY IF EXISTS "Authenticated users can insert education" ON education;
DROP POLICY IF EXISTS "Authenticated users can update education" ON education;
DROP POLICY IF EXISTS "Authenticated users can delete education" ON education;
DROP POLICY IF EXISTS "Anonymous users can read education" ON education;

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

-- Certificates table policies
DROP POLICY IF EXISTS "Authenticated users can read certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can insert certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can update certificates" ON certificates;
DROP POLICY IF EXISTS "Authenticated users can delete certificates" ON certificates;
DROP POLICY IF EXISTS "Anonymous users can read certificates" ON certificates;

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

-- Testimonials table policies
DROP POLICY IF EXISTS "Authenticated users can read testimonials" ON testimonials;
DROP POLICY IF EXISTS "Authenticated users can insert testimonials" ON testimonials;
DROP POLICY IF EXISTS "Authenticated users can update testimonials" ON testimonials;
DROP POLICY IF EXISTS "Authenticated users can delete testimonials" ON testimonials;
DROP POLICY IF EXISTS "Anonymous users can read approved testimonials" ON testimonials;
DROP POLICY IF EXISTS "Anonymous users can insert testimonials" ON testimonials;

CREATE POLICY "Authenticated users can read testimonials"
  ON testimonials
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert testimonials"
  ON testimonials
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update testimonials"
  ON testimonials
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete testimonials"
  ON testimonials
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read approved testimonials"
  ON testimonials
  FOR SELECT
  TO anon
  USING (approved = true);

CREATE POLICY "Anonymous users can insert testimonials"
  ON testimonials
  FOR INSERT
  TO anon
  WITH CHECK (true);