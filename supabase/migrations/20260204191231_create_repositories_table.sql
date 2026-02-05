/*
  # Create Repositories Table

  1. New Tables
    - `repositories`
      - `id` (uuid, primary key) - Repository unique identifier
      - `user_id` (uuid, foreign key) - Owner of the repository
      - `repo_url` (text) - GitHub URL or local path
      - `repo_type` (text) - Type: 'github' or 'local'
      - `status` (text) - Indexing status: 'indexing', 'indexed', 'failed'
      - `indexed_at` (timestamptz) - When indexing completed
      - `created_at` (timestamptz) - Repository added timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `repositories` table
    - Add policy for users to read their own repositories
    - Add policy for users to insert their own repositories
    - Add policy for users to update their own repositories
    - Add policy for users to delete their own repositories
*/

CREATE TABLE IF NOT EXISTS repositories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  repo_url text NOT NULL,
  repo_type text NOT NULL CHECK (repo_type IN ('github', 'local')),
  status text DEFAULT 'indexing' CHECK (status IN ('indexing', 'indexed', 'failed')),
  indexed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_repositories_user_id ON repositories(user_id);
CREATE INDEX IF NOT EXISTS idx_repositories_status ON repositories(status);

ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own repositories"
  ON repositories
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own repositories"
  ON repositories
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own repositories"
  ON repositories
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own repositories"
  ON repositories
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
