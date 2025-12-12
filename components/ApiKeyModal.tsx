import React, { useState, useEffect } from 'react';
import { Key, X, ExternalLink } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (youtubeKey: string, geminiKey: string) => void;
  existingYoutubeKey: string;
  existingGeminiKey: string;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, existingYoutubeKey, existingGeminiKey }) => {
  const [yKey, setYKey] = useState(existingYoutubeKey);
  const [gKey, setGKey] = useState(existingGeminiKey);

  useEffect(() => {
    setYKey(existingYoutubeKey);
    setGKey(existingGeminiKey);
  }, [existingYoutubeKey, existingGeminiKey, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
        <div className="flex justify-between items-center p-6 border-b border-gray-700 bg-gray-800/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-indigo-400" />
            API Configuration
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* YouTube Key Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              YouTube Data API Key <span className="text-red-400">*</span>
            </label>
            <input
              type="password"
              value={yKey}
              onChange={(e) => setYKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
            <p className="text-xs text-gray-500 flex items-center gap-1">
              Required for search. 
              <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline flex items-center gap-1">
                Get Key <ExternalLink className="w-3 h-3"/>
              </a>
            </p>
          </div>

          {/* Gemini Key Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              Gemini API Key <span className="text-gray-500">(Optional)</span>
            </label>
            <input
              type="password"
              value={gKey}
              onChange={(e) => setGKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
            />
             <p className="text-xs text-gray-500 flex items-center gap-1">
              Required for keyword suggestions. 
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline flex items-center gap-1">
                Get Key <ExternalLink className="w-3 h-3"/>
              </a>
            </p>
          </div>

        </div>

        <div className="p-6 border-t border-gray-700 bg-gray-800/50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onSave(yKey, gKey)}
            disabled={!yKey}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-900/20"
          >
            Save Keys
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;