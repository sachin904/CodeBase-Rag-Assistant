import axios from 'axios';
import { supabase } from '../config/supabase.js';

const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:8000';

export const indexGithubRepo = async (req, res) => {
  try {
    const { repoUrl } = req.body;
    const userId = req.userId;

    if (!repoUrl) {
      return res.status(400).json({ error: 'Repository URL is required' });
    }

    const { data: repo, error } = await supabase
      .from('repositories')
      .insert([
        {
          user_id: userId,
          repo_url: repoUrl,
          repo_type: 'github',
          status: 'indexing',
        },
      ])
      .select()
      .single();

    if (error) throw error;

    try {
      const response = await axios.post(`${RAG_SERVICE_URL}/index`, {
        repo_id: repo.id,
        repo_url: repoUrl,
        repo_type: 'github',
      });

      await supabase
        .from('repositories')
        .update({ status: 'indexed', indexed_at: new Date().toISOString() })
        .eq('id', repo.id);

      res.json({
        message: 'Repository indexed successfully',
        repo: { ...repo, status: 'indexed' },
        indexingData: response.data,
      });
    } catch (ragError) {
      await supabase
        .from('repositories')
        .update({ status: 'failed' })
        .eq('id', repo.id);

      throw ragError;
    }
  } catch (error) {
    console.error('Index GitHub repo error:', error);
    res.status(500).json({ error: 'Failed to index repository' });
  }
};

export const indexLocalRepo = async (req, res) => {
  try {
    const { repoPath } = req.body;
    const userId = req.userId;

    if (!repoPath) {
      return res.status(400).json({ error: 'Repository path is required' });
    }

    const { data: repo, error } = await supabase
      .from('repositories')
      .insert([
        {
          user_id: userId,
          repo_url: repoPath,
          repo_type: 'local',
          status: 'indexing',
        },
      ])
      .select()
      .single();

    if (error) throw error;

    try {
      const response = await axios.post(`${RAG_SERVICE_URL}/index`, {
        repo_id: repo.id,
        repo_path: repoPath,
        repo_type: 'local',
      });

      await supabase
        .from('repositories')
        .update({ status: 'indexed', indexed_at: new Date().toISOString() })
        .eq('id', repo.id);

      res.json({
        message: 'Repository indexed successfully',
        repo: { ...repo, status: 'indexed' },
        indexingData: response.data,
      });
    } catch (ragError) {
      await supabase
        .from('repositories')
        .update({ status: 'failed' })
        .eq('id', repo.id);

      throw ragError;
    }
  } catch (error) {
    console.error('Index local repo error:', error);
    res.status(500).json({ error: 'Failed to index repository' });
  }
};

export const getRepositories = async (req, res) => {
  try {
    const userId = req.userId;

    const { data: repos, error } = await supabase
      .from('repositories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ repositories: repos });
  } catch (error) {
    console.error('Get repositories error:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
};
