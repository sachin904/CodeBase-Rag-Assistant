import { useState, useEffect, useRef } from 'react';
import { Send, ChevronDown, ChevronUp, Code, RefreshCw, PlusCircle, Trash2 } from 'lucide-react';
import { chatAPI } from '../services/api';

export default function ChatInterface({ selectedRepo, model, kValue }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedSnippets, setExpandedSnippets] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (selectedRepo) loadChatHistory();
    else setMessages([]);
  }, [selectedRepo]);

  // 🔵 Load history
  const loadChatHistory = async () => {
    try {
      const response = await chatAPI.getHistory(selectedRepo.id);
      const history = response.data.history.map((entry) => ({
        question: entry.question,
        answer: entry.answer,
        snippets: entry.retrieved_snippets || [],
      }));
      setMessages(history);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  // 🔵 NEW CHAT
  const startNewChat = () => {
    setMessages([]);
    setExpandedSnippets({});
  };

  // 🔵 RESET EVERYTHING
  const resetChat = () => {
    if (window.confirm('Clear entire chat?')) {
      setMessages([]);
      setExpandedSnippets({});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedRepo || loading) return;

    const question = input.trim();
    setInput('');
    setLoading(true);

    setMessages((prev) => [...prev, { question, answer: null, snippets: [] }]);

    try {
      const response = await chatAPI.ask({
        question,
        repoId: selectedRepo.id,
        model,
        k: kValue,
      });

      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = {
          question,
          answer: response.data.answer,
          snippets: response.data.snippets || [],
        };
        return newMessages;
      });
    } catch (error) {
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = {
          question,
          answer: 'Error: Failed to get answer.',
          snippets: [],
        };
        return newMessages;
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleSnippet = (messageIndex, snippetIndex) => {
    const key = `${messageIndex}-${snippetIndex}`;
    setExpandedSnippets((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  if (!selectedRepo) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Code size={64} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No Repository Selected
          </h3>
          <p className="text-gray-500">
            Please select or index repository
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">

      {/* HEADER */}
      <div className="bg-white border-b p-4 flex items-center justify-between">
        <div>
          <h2 className="font-semibold">{selectedRepo.repo_url}</h2>
          <p className="text-sm text-gray-500">
            Model: {model} | Top {kValue} chunks
          </p>
        </div>

        {/* 🔥 ACTION BUTTONS */}
        <div className="flex gap-2">
          <button
            onClick={startNewChat}
            className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded-md text-sm"
          >
            <PlusCircle size={16} /> New Chat
          </button>

          <button
            onClick={loadChatHistory}
            className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-md text-sm"
          >
            <RefreshCw size={16} /> Reload
          </button>

          <button
            onClick={resetChat}
            className="flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-md text-sm"
          >
            <Trash2 size={16} /> Reset
          </button>
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400 mt-20">
            Ask questions about your codebase 🚀
          </div>
        ) : (
          messages.map((message, messageIndex) => (
            <div key={messageIndex} className="space-y-3">

              {/* USER */}
              <div className="flex justify-end">
                <div className="bg-blue-600 text-white px-4 py-2 rounded-xl max-w-2xl">
                  {message.question}
                </div>
              </div>

              {/* AI */}
              {message.answer ? (
                <div className="flex justify-start">
                  <div className="bg-white px-4 py-3 rounded-xl shadow max-w-2xl">
                    <p className="whitespace-pre-wrap">{message.answer}</p>

                    {message.snippets?.length > 0 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-sm font-semibold">Code Context:</p>

                        {message.snippets.map((snippet, snippetIndex) => {
                          const key = `${messageIndex}-${snippetIndex}`;
                          const isExpanded = expandedSnippets[key];

                          return (
                            <div key={snippetIndex} className="border rounded-lg">
                              <button
                                onClick={() => toggleSnippet(messageIndex, snippetIndex)}
                                className="w-full flex justify-between p-2 bg-gray-100"
                              >
                                <span className="text-sm font-mono">
                                  {snippet.file_path}
                                </span>
                                {isExpanded ? <ChevronUp /> : <ChevronDown />}
                              </button>

                              {isExpanded && (
                                <pre className="p-3 bg-black text-green-400 text-sm overflow-x-auto">
                                  <code>{snippet.code}</code>
                                </pre>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-gray-400 animate-pulse">Thinking...</div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT */}
      <div className="bg-white border-t p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about code..."
            className="flex-1 border rounded-lg px-4 py-2"
            disabled={loading || selectedRepo.status !== 'indexed'}
          />

          <button
            type="submit"
            disabled={loading || !input.trim() || selectedRepo.status !== 'indexed'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg"
          >
            <Send size={18} />
          </button>
        </form>

        {selectedRepo.status !== 'indexed' && (
          <p className="text-sm text-orange-600 mt-2">
            Repo indexing in progress...
          </p>
        )}
      </div>
    </div>
  );
}
