/*
  # Create Cloak AI Analytics Assistant Schema

  1. New Tables
    - `chat_sessions`
      - `id` (uuid, primary key) - Unique identifier for each database record
      - `session_id` (uuid, unique) - Session identifier used in frontend and API calls
      - `created_at` (timestamptz) - When the session was first created
      - `updated_at` (timestamptz) - Last time the session was modified
    
    - `chat_messages`
      - `id` (uuid, primary key) - Unique identifier for each message
      - `session_id` (uuid, foreign key) - References chat_sessions.session_id
      - `role` (text) - Either 'user' or 'assistant'
      - `message_text` (text) - The actual message content
      - `chart_data` (jsonb, nullable) - Chart configuration data from API (bar, line, pie)
      - `created_at` (timestamptz) - When the message was sent/received

  2. Security
    - Enable RLS on both tables
    - Add policies for public access (since sessions are identified by UUID only)
    - Index on session_id for fast message retrieval

  3. Important Notes
    - session_id is the UUID stored in localStorage and used throughout the app
    - chart_data stores the full Chart.js-compatible structure including chart_type, labels, and datasets
    - Messages are ordered by created_at for proper conversation flow
*/

CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  message_text text NOT NULL,
  chart_data jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated_at ON chat_sessions(updated_at);

ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create sessions"
  ON chat_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view sessions"
  ON chat_sessions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can update sessions"
  ON chat_sessions FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON chat_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view messages"
  ON chat_messages FOR SELECT
  USING (true);

CREATE POLICY "Anyone can update messages"
  ON chat_messages FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can delete messages"
  ON chat_messages FOR DELETE
  USING (true);