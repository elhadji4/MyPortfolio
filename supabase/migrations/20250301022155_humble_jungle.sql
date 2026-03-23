/*
  # Add Quick Facts to Profile Table

  1. Changes
    - Add JSONB column for quick_facts to profile table
  
  2. Security
    - No security changes
*/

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