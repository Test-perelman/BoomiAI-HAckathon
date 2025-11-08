/*
  # Add Session Status Fields

  1. Changes to chat_sessions table
    - Add `is_active` (boolean, default true) - Tracks whether session is currently active
    - Add `ended_at` (timestamptz, nullable) - When the session was explicitly ended
  
  2. Notes
    - Existing sessions will default to is_active = true
    - ended_at is null for active sessions
    - Allows tracking of session lifecycle and preventing messages in ended sessions
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_sessions' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE chat_sessions ADD COLUMN is_active boolean DEFAULT true;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_sessions' AND column_name = 'ended_at'
  ) THEN
    ALTER TABLE chat_sessions ADD COLUMN ended_at timestamptz;
  END IF;
END $$;