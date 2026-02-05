/*
  # Create Chat History Table

  1. New Tables
    - `chat_history`
      - `id` (uuid, primary key) - Chat entry unique identifier
      - `user_id` (uuid, foreign key) - User who asked the question
      - `repo_id` (uuid, foreign key) - Repository being queried
      - `question` (text) - User's question
      - `answer` (text) - AI-generated answer
      - `retrieved_snippets` (jsonb) - Code snippets retrieved from RAG
      - `model` (text) - Model used for generation (e.g., 'codellama:7b')
      - `created_at` (timestamptz) - Question timestamp

  2. Security
    - Enable RLS on `chat_history` table
    - Add policy for users to read their own chat history
    - Add policy for users to insert their own chat entries
    - Add policy for users to delete their own chat history
*/

CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  repo_id uuid NOT NULL REFERENCES repositories(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text NOT NULL,
  retrieved_snippets jsonb DEFAULT '[]'::jsonb,
  model text DEFAULT 'codellama:7b',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_repo_id ON chat_history(repo_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_created_at ON chat_history(created_at);

ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own chat history"
  ON chat_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat entries"
  ON chat_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own chat history"
  ON chat_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
