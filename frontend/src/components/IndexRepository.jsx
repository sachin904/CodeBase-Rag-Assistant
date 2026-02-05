import { useState } from 'react';
import { Github, FolderOpen, Loader2 } from 'lucide-react';
import { repoAPI } from '../services/api';

export default function IndexRepository({ onRepositoryIndexed }) {
  const [repoType, setRepoType] = useState('github');
  const [repoUrl, setRepoUrl] = useState('');
  const [repoPath, setRepoPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response =
        repoType === 'github'
          ? await repoAPI.indexGithub(repoUrl)
          : await repoAPI.indexLocal(repoPath);

      setSuccess('Repository indexed successfully!');
      setRepoUrl('');
      setRepoPath('');

      if (onRepositoryIndexed) {
        onRepositoryIndexed(response.data.repo);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to index repository');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Index a Repository</h2>

      <div className="flex gap-4 mb-4">
        <button
          onClick={() => setRepoType('github')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            repoType === 'github'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Github size={18} />
          GitHub
        </button>
        <button
          onClick={() => setRepoType('local')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            repoType === 'local'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <FolderOpen size={18} />
          Local
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {repoType === 'github' ? (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              GitHub Repository URL
            </label>
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Local Repository Path
            </label>
            <input
              type="text"
              value={repoPath}
              onChange={(e) => setRepoPath(e.target.value)}
              placeholder="/path/to/local/repository"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-600 px-4 py-2 rounded-lg text-sm mb-4">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Indexing...
            </>
          ) : (
            'Index Repository'
          )}
        </button>
      </form>
    </div>
  );
}
