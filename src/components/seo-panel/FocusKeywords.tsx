import React from 'react';

interface FocusKeywordsProps {
  keywords: string[];
  inputValue: string;
  onInputChange: (val: string) => void;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}

export const FocusKeywords: React.FC<FocusKeywordsProps> = ({ 
  keywords, 
  inputValue, 
  onInputChange, 
  onAdd, 
  onRemove 
}) => {
  return (
    <div className="p-5 border-b border-border-dark/50">
      <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-primary text-sm">target</span>
          <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">Your Focus Keywords</p>
      </div>

      <div className="flex gap-2 mb-3">
          <input 
              type="text" 
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAdd(inputValue)}
              placeholder="Add keyword..."
              className="flex-1 bg-[#1a2026] border border-[#30363d] rounded text-xs text-white placeholder:text-slate-600 px-3 py-1.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
          <button 
              onClick={() => onAdd(inputValue)}
              className="px-3 bg-[#283039] hover:bg-[#30363d] text-white rounded border border-[#30363d] flex items-center justify-center transition-colors"
          >
              <span className="material-symbols-outlined text-lg">add</span>
          </button>
      </div>
      
      <div className="flex flex-wrap gap-2">
          {keywords.length > 0 ? keywords.map(kw => (
              <span key={kw} className="inline-flex items-center px-2.5 py-1 rounded bg-primary/10 border border-primary/20 text-xs text-primary font-medium group cursor-default">
                  {kw}
                  <button 
                      onClick={() => onRemove(kw)}
                      className="ml-2 text-primary/50 hover:text-primary transition-colors flex items-center"
                  >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
              </span>
          )) : (
              <p className="text-xs text-slate-600 italic">No focus keywords added yet.</p>
          )}
      </div>
    </div>
  );
};
