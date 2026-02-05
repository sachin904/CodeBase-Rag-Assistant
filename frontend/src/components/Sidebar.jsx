import { Settings, Database, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Sidebar({ model, setModel, kValue, setKValue, repositories, selectedRepo, setSelectedRepo }) {
  const { user, logout } = useAuth();

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">Codebase RAG</h2>
        <p className="text-sm text-gray-600 mt-1">Welcome, {user?.name}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Database size={18} className="text-gray-600" />
            <h3 className="font-semibold text-gray-800">Repositories</h3>
          </div>
          <div className="space-y-2">
            {repositories.length === 0 ? (
              <p className="text-sm text-gray-500">No repositories indexed yet</p>
            ) : (
              repositories.map((repo) => (
                <button
                  key={repo.id}
                  onClick={() => setSelectedRepo(repo)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedRepo?.id === repo.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium truncate">{repo.repo_url}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Status: {repo.status}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Settings size={18} className="text-gray-600" />
            <h3 className="font-semibold text-gray-800">Settings</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="codellama:7b">CodeLlama 7B</option>
                <option value="deepseek-coder">DeepSeek Coder</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Retrieval Count (k): {kValue}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={kValue}
                onChange={(e) => setKValue(parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1</span>
                <span>10</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
}
