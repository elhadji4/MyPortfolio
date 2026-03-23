/*
  # Add CV URL to profile table

  1. Changes
    - Add cv_url column to profile table
*/

-- Add cv_url column to profile table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile' AND column_name = 'cv_url'
  ) THEN
    ALTER TABLE profile ADD COLUMN cv_url TEXT DEFAULT '';
  END IF;
END $$;