/*
  # Add Voice Input Support Fields

  1. Changes to chat_messages table
    - Add `input_type` (text, nullable) - Stores 'text' or 'voice_raw' to indicate input method
    - Add `transcribed_text` (text, nullable) - Stores the transcribed text from voice input
  
  2. Notes
    - These fields enable tracking of voice input and displaying transcriptions
    - Existing messages will have null values for these fields
    - No breaking changes to existing functionality
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'input_type'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN input_type text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'chat_messages' AND column_name = 'transcribed_text'
  ) THEN
    ALTER TABLE chat_messages ADD COLUMN transcribed_text text;
  END IF;
END $$;