import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import IndexRepository from '../components/IndexRepository';
import ChatInterface from '../components/ChatInterface';
import { repoAPI } from '../services/api';

export default function Dashboard() {
  const [repositories, setRepositories] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [model, setModel] = useState('codellama:7b');
  const [kValue, setKValue] = useState(5);
  const [showIndexForm, setShowIndexForm] = useState(false);

  useEffect(() => {
    loadRepositories();
  }, []);

  const loadRepositories = async () => {
    try {
      const response = await repoAPI.getRepositories();
      setRepositories(response.data.repositories);

      if (response.data.repositories.length > 0 && !selectedRepo) {
        setSelectedRepo(response.data.repositories[0]);
      }
    } catch (error) {
      console.error('Failed to load repositories:', error);
    }
  };

  const handleRepositoryIndexed = (newRepo) => {
    setRepositories((prev) => [newRepo, ...prev]);
    setSelectedRepo(newRepo);
    setShowIndexForm(false);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar
        model={model}
        setModel={setModel}
        kValue={kValue}
        setKValue={setKValue}
        repositories={repositories}
        selectedRepo={selectedRepo}
        setSelectedRepo={setSelectedRepo}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {repositories.length === 0 || showIndexForm ? (
          <div className="flex-1 overflow-y-auto p-6">
            <IndexRepository onRepositoryIndexed={handleRepositoryIndexed} />
          </div>
        ) : (
          <>
            <div className="p-4 bg-white border-b border-gray-200">
              <button
                onClick={() => setShowIndexForm(!showIndexForm)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Index New Repository
              </button>
            </div>
            <ChatInterface selectedRepo={selectedRepo} model={model} kValue={kValue} />
          </>
        )}
      </div>
    </div>
  );
}
