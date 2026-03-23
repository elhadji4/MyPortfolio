/*
  # Add comments table

  1. New Tables
    - `comments`
      - `id` (uuid, primary key)
      - `content` (text)
      - `author` (text)
      - `page` (text)
      - `created_at` (timestamp)
      - `approved` (boolean)
  2. Security
    - Enable RLS on `comments` table
    - Add policies for authenticated and anonymous users
*/

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  author text NOT NULL,
  page text NOT NULL,
  approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create policies for comments
CREATE POLICY "Authenticated users can read comments"
  ON comments
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert comments"
  ON comments
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update comments"
  ON comments
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete comments"
  ON comments
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anonymous users can read approved comments"
  ON comments
  FOR SELECT
  TO anon
  USING (approved = true);

CREATE POLICY "Anonymous users can insert comments"
  ON comments
  FOR INSERT
  TO anon
  WITH CHECK (true);