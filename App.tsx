import React, { useState, useEffect, useCallback } from 'react';
import { Search, Youtube, Settings, Plus, X, Loader2, Sparkles, Filter, AlertTriangle, Layers } from 'lucide-react';
import ApiKeyModal from './components/ApiKeyModal';
import BulkKeywordModal from './components/BulkKeywordModal';
import VideoCard from './components/VideoCard';
import { findViralVideos } from './services/youtubeService';
import { generateRelatedKeywords } from './services/geminiService';
import { ViralVideoResult } from './types';

const App: React.FC = () => {
  // Config State
  const [youtubeApiKey, setYoutubeApiKey] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Search State
  const [days, setDays] = useState(5);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>([
    "Reddit Relationship Advice",
    "Cheating Story Real",
    "Small Business Fail",
    "Coding Interview Gone Wrong"
  ]);
  
  // Results State
  const [results, setResults] = useState<ViralVideoResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Load keys from local storage on mount (optional convenience)
  useEffect(() => {
    const savedY = localStorage.getItem('yt_api_key');
    const savedG = localStorage.getItem('gem_api_key');
    if (savedY) setYoutubeApiKey(savedY);
    if (savedG) setGeminiApiKey(savedG);
    
    // Open settings if no key
    if (!savedY) setIsSettingsOpen(true);
  }, []);

  const handleSaveKeys = (yKey: string, gKey: string) => {
    setYoutubeApiKey(yKey);
    setGeminiApiKey(gKey);
    localStorage.setItem('yt_api_key', yKey);
    localStorage.setItem('gem_api_key', gKey);
    setIsSettingsOpen(false);
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const handleBulkAdd = (newKeywords: string[]) => {
    // Merge and deduplicate
    const merged = Array.from(new Set([...keywords, ...newKeywords]));
    setKeywords(merged);
  };

  const removeKeyword = (kToRemove: string) => {
    setKeywords(keywords.filter(k => k !== kToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') addKeyword();
  };

  const handleGenerateKeywords = async () => {
    if (!geminiApiKey) {
      setError("Please configure a Gemini API Key in settings to use AI features.");
      setIsSettingsOpen(true);
      return;
    }
    if (!keywordInput && keywords.length === 0) {
      setError("Please enter a topic or add a keyword first.");
      return;
    }

    const topic = keywordInput || keywords[0];
    setGenerating(true);
    setError(null);

    try {
      const suggestions = await generateRelatedKeywords(geminiApiKey, topic);
      // Add unique suggestions
      const newKeywords = Array.from(new Set([...keywords, ...suggestions]));
      setKeywords(newKeywords);
      setKeywordInput(''); // Clear input
    } catch (err: any) {
      setError(err.message || "Failed to generate keywords");
    } finally {
      setGenerating(false);
    }
  };

  const handleSearch = async () => {
    if (!youtubeApiKey) {
      setIsSettingsOpen(true);
      return;
    }
    if (keywords.length === 0) {
      setError("Please add at least one keyword.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);
    setHasSearched(true);

    try {
      const { results: data, errors } = await findViralVideos(youtubeApiKey, keywords, days);
      setResults(data);
      if (errors.length > 0) {
        console.warn("Some keywords failed:", errors);
        // We show results even if some failed, but maybe show a toast or small alert
      }
    } catch (err: any) {
      setError("A critical error occurred while fetching data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-gray-100 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-md border-b border-gray-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-red-600 to-red-700 p-2 rounded-lg shadow-lg shadow-red-900/20">
              <Youtube className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Viral<span className="text-red-500">Finder</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className={`p-2 rounded-lg transition-all ${!youtubeApiKey ? 'bg-indigo-600 text-white animate-pulse' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Controls Section */}
        <section className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Input & Keywords */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter a topic (e.g., 'Van Life Fail')"
                    className="block w-full pl-10 pr-3 py-3 border border-gray-600 rounded-xl leading-5 bg-gray-900 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
                <button
                  onClick={addKeyword}
                  className="inline-flex items-center justify-center px-4 py-3 border border-gray-600 text-sm font-medium rounded-xl text-gray-300 bg-gray-800 hover:bg-gray-700 hover:text-white transition-all"
                  title="Add Keyword"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsBulkModalOpen(true)}
                  className="inline-flex items-center justify-center px-4 py-3 border border-gray-600 text-sm font-medium rounded-xl text-gray-300 bg-gray-800 hover:bg-gray-700 hover:text-white transition-all"
                  title="Bulk Add Keywords"
                >
                  <Layers className="w-5 h-5" />
                  <span className="ml-2 hidden sm:inline">Bulk</span>
                </button>
                <button
                  onClick={handleGenerateKeywords}
                  disabled={generating}
                  className="inline-flex items-center justify-center px-4 py-3 border border-indigo-500/30 text-sm font-medium rounded-xl text-indigo-300 bg-indigo-900/20 hover:bg-indigo-900/40 transition-all disabled:opacity-50"
                  title="Use AI to generate related keywords"
                >
                  {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  <span className="ml-2 hidden sm:inline">AI Suggest</span>
                </button>
              </div>

              {/* Chips */}
              <div className="flex flex-wrap gap-2 min-h-[40px]">
                {keywords.length === 0 && (
                  <span className="text-gray-500 text-sm italic py-1">Add keywords to start searching...</span>
                )}
                {keywords.map((k, idx) => (
                  <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-200 border border-gray-600 animate-fade-in">
                    {k}
                    <button onClick={() => removeKeyword(k)} className="ml-2 text-gray-400 hover:text-red-400 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Filters & Action */}
            <div className="lg:col-span-4 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-gray-700 pt-4 lg:pt-0 lg:pl-6">
              <div>
                <label className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Published in last: <span className="text-white font-bold">{days} days</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 day</span>
                  <span>30 days</span>
                </div>
              </div>

              <div className="mt-auto">
                <button
                  onClick={handleSearch}
                  disabled={loading || keywords.length === 0}
                  className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing YouTube...
                    </>
                  ) : (
                    "Find Viral Videos"
                  )}
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-800/50 rounded-xl flex items-center gap-3 text-red-200 animate-fade-in">
            <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Results Section */}
        <section>
          {!hasSearched && !loading && (
            <div className="text-center py-20 opacity-50">
              <Youtube className="w-20 h-20 mx-auto mb-4 text-gray-600" />
              <p className="text-xl text-gray-400">Enter keywords and click search to find hidden gems.</p>
              <p className="text-sm text-gray-500 mt-2">Looking for channels with &lt; 3,000 subscribers.</p>
            </div>
          )}

          {hasSearched && results.length === 0 && !loading && !error && (
            <div className="text-center py-20 bg-gray-800/30 rounded-2xl border border-dashed border-gray-700">
              <p className="text-xl text-gray-400">No viral videos found for these keywords.</p>
              <p className="text-sm text-gray-500 mt-2">Try increasing the date range or adding more specific keywords.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </section>

      </main>

      <ApiKeyModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSave={handleSaveKeys}
        existingYoutubeKey={youtubeApiKey}
        existingGeminiKey={geminiApiKey}
      />

      <BulkKeywordModal 
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onAdd={handleBulkAdd}
      />
    </div>
  );
};

export default App;