/*
  # Add certificates and testimonials tables

  1. New Tables
    - `certificates`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `issuer` (text, not null)
      - `date` (text, not null)
      - `link` (text)
      - `badge` (text, not null)
      - `description` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `testimonials`
      - `id` (uuid, primary key)
      - `quote` (text, not null)
      - `author` (text, not null)
      - `role` (text, not null)
      - `image` (text)
      - `approved` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage certificates and testimonials
    - Add policies for anonymous users to read certificates and testimonials
    - Add policies for anonymous users to submit testimonials
*/

-- Create certificates table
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

-- Create testimonials table
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote text NOT NULL,
  author text NOT NULL,
  role text NOT NULL,
  image text,
  approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Create policies for certificates
CREATE POLICY "Authenticated users can read certificates"
  ON certificates
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert certificates"
  ON certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can update certificates"
  ON certificates
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can delete certificates"
  ON certificates
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Anonymous users can read certificates"
  ON certificates
  FOR SELECT
  TO anon
  USING (true);

-- Create policies for testimonials
CREATE POLICY "Authenticated users can read testimonials"
  ON testimonials
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert testimonials"
  ON testimonials
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can update testimonials"
  ON testimonials
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL))
  WITH CHECK (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

CREATE POLICY "Authenticated users can delete testimonials"
  ON testimonials
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT auth.uid() FROM auth.users WHERE auth.uid() IS NOT NULL));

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

-- Insert sample certificates
INSERT INTO certificates (title, issuer, date, badge, description)
VALUES 
  ('Data Science Professional Certificate', 'Coursera', '2023', 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&q=80&w=300', 'Comprehensive data science program covering Python, statistics, machine learning, and data visualization'),
  ('Machine Learning Specialization', 'Kaggle', '2023', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=300', 'Advanced machine learning techniques and algorithms with practical applications')
ON CONFLICT DO NOTHING;

-- Insert sample testimonials
INSERT INTO testimonials (quote, author, role, image, approved)
VALUES 
  ('Nahim is a highly motivated data analyst with exceptional skills in Python and an eagerness to learn. His problem-solving approach is outstanding.', 'John Doe', 'Mentor at XYZ School', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300', true),
  ('His ability to tackle complex data challenges and create meaningful visualizations is impressive. A true asset to any data science team.', 'Jane Smith', 'Professor at Paris-Saclay', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300', true),
  ('Working with Nahim on our data pipeline project was a pleasure. His attention to detail and innovative approaches helped us solve problems we''d been stuck on for months.', 'Robert Johnson', 'Data Science Lead at Tech Corp', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300', true)
ON CONFLICT DO NOTHING;