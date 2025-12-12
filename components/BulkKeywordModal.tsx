import React, { useState } from 'react';
import { X, Layers } from 'lucide-react';

interface BulkKeywordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (keywords: string[]) => void;
}

const BulkKeywordModal: React.FC<BulkKeywordModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [text, setText] = useState('');

  if (!isOpen) return null;

  const handleAdd = () => {
    if (!text.trim()) {
      onClose();
      return;
    }

    // Split by newlines or commas, filter empty and trim
    const keywords = text
      .split(/[\n,]/)
      .map(k => k.trim())
      .filter(k => k.length > 0);

    onAdd(keywords);
    setText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-700 bg-gray-800/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Bulk Add Keywords
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Paste keywords below (separated by commas or new lines)
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Reddit stories,&#10;Coding fails,&#10;Marketing tips..."
            className="w-full h-48 bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-2">
            Each valid line or comma-separated item will be added as a separate keyword.
          </p>
        </div>

        <div className="p-6 border-t border-gray-700 bg-gray-800/50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleAdd}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-all shadow-lg shadow-indigo-900/20"
          >
            Add Keywords
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkKeywordModal;