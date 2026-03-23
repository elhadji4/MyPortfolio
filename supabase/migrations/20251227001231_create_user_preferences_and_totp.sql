/*
  # Create user preferences and TOTP tables

  1. New Tables
    - `user_preferences`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `language` (text, 'en' or 'fr', default 'fr')
      - `theme` (text, 'light' or 'dark', default 'light')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `user_2fa_secrets`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `totp_secret` (text, encrypted base32 secret)
      - `backup_codes` (text[], encrypted array of backup codes)
      - `enabled` (boolean, default false)
      - `method` (text, 'otp' or 'totp')
      - `phone_number` (text, for OTP method)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Users can read and update their own preferences
    - Users can read their own 2FA secrets
    - Insert/update/delete only via authenticated context

  3. Indexes
    - Index on user_id for faster queries
*/

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  language text DEFAULT 'fr' CHECK (language IN ('en', 'fr')),
  theme text DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_2fa_secrets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  totp_secret text,
  backup_codes text[],
  enabled boolean DEFAULT false,
  method text DEFAULT 'otp' CHECK (method IN ('otp', 'totp')),
  phone_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_2fa_secrets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own 2fa secrets"
  ON user_2fa_secrets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own 2fa secrets"
  ON user_2fa_secrets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own 2fa secrets"
  ON user_2fa_secrets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);
CREATE INDEX idx_user_2fa_secrets_user_id ON user_2fa_secrets(user_id);