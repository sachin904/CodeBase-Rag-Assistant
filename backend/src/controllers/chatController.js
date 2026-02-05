import axios from 'axios';
import { supabase } from '../config/supabase.js';

const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:8000';

export const askQuestion = async (req, res) => {
  try {
    const { question, repoId, model, k } = req.body;
    const userId = req.userId;

    if (!question || !repoId) {
      return res.status(400).json({ error: 'Question and repository ID are required' });
    }

    const { data: repo } = await supabase
      .from('repositories')
      .select('*')
      .eq('id', repoId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!repo) {
      return res.status(404).json({ error: 'Repository not found' });
    }

    if (repo.status !== 'indexed') {
      return res.status(400).json({ error: 'Repository is not indexed yet' });
    }

    const response = await axios.post(`${RAG_SERVICE_URL}/ask`, {
      repo_id: repoId,
      question,
      model: model || 'codellama:7b',
      k: k || 5,
    });

    const { data: chatEntry, error } = await supabase
      .from('chat_history')
      .insert([
        {
          user_id: userId,
          repo_id: repoId,
          question,
          answer: response.data.answer,
          retrieved_snippets: response.data.snippets,
          model: model || 'codellama:7b',
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.json({
      answer: response.data.answer,
      snippets: response.data.snippets,
      chatId: chatEntry.id,
    });
  } catch (error) {
    console.error('Ask question error:', error);
    res.status(500).json({ error: 'Failed to process question' });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const { repoId } = req.params;
    const userId = req.userId;

    const { data: history, error } = await supabase
      .from('chat_history')
      .select('*')
      .eq('user_id', userId)
      .eq('repo_id', repoId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({ history });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

export const getStatus = async (req, res) => {
  try {
    const healthCheck = await axios.get(`${RAG_SERVICE_URL}/health`);

    res.json({
      backend: 'online',
      ragService: healthCheck.data.status || 'online',
    });
  } catch (error) {
    res.json({
      backend: 'online',
      ragService: 'offline',
    });
  }
};
