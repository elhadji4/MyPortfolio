/*
  # Initial schema setup for portfolio

  1. New Tables
    - `profile` - Stores personal information
    - `projects` - Stores project information
    - `skills` - Stores skills and expertise
    - `education` - Stores education history
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
*/

-- Profile table
CREATE TABLE IF NOT EXISTS profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tagline text,
  bio text,
  email text,
  location text,
  github text,
  linkedin text,
  avatar text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image text,
  github text,
  demo text,
  tech text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  level integer,
  level_text text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Education table
CREATE TABLE IF NOT EXISTS education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  degree text NOT NULL,
  school text NOT NULL,
  location text,
  start_date text,
  end_date text,
  period text,
  courses text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Authenticated users can read profile"
  ON profile
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update profile"
  ON profile
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can read projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can delete projects"
  ON projects
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can read skills"
  ON skills
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert skills"
  ON skills
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can update skills"
  ON skills
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can delete skills"
  ON skills
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can read education"
  ON education
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert education"
  ON education
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can update education"
  ON education
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can delete education"
  ON education
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

-- Create policies for anonymous users (public read access)
CREATE POLICY "Anonymous users can read profile"
  ON profile
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anonymous users can read projects"
  ON projects
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anonymous users can read skills"
  ON skills
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anonymous users can read education"
  ON education
  FOR SELECT
  TO anon
  USING (true);