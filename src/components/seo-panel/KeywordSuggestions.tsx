import React from 'react';

interface KeywordSuggestionsProps {
  suggestions: string[];
  isGenerating: boolean;
  showSuggestions: boolean;
  onGenerate: () => void;
  onAdd: (keyword: string) => void;
}

export const KeywordSuggestions: React.FC<KeywordSuggestionsProps> = ({ 
  suggestions, 
  isGenerating, 
  showSuggestions, 
  onGenerate, 
  onAdd 
}) => {
  return (
    <div className="p-5 border-b border-border-dark/50 bg-[#161b22]/30">
      <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-purple-400 text-sm">auto_awesome</span>
              <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">AI Suggestions</p>
          </div>
          {suggestions.length > 0 && (
              <button 
                  onClick={onGenerate} 
                  disabled={isGenerating}
                  className="text-[10px] text-primary hover:text-white transition-colors"
              >
                  Refresh
              </button>
          )}
      </div>

      {!showSuggestions ? (
          <button 
              onClick={onGenerate}
              disabled={isGenerating}
              className="w-full py-2 border border-dashed border-[#30363d] rounded-lg text-xs text-slate-400 hover:text-white hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2 group"
          >
                {isGenerating ? (
                    <span className="size-3 border-2 border-slate-500 border-t-white rounded-full animate-spin"></span>
                ) : (
                    <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">lightbulb</span>
                )}
                {isGenerating ? 'Analyzing...' : 'Generate Suggestions'}
          </button>
      ) : (
          <div className="flex flex-wrap gap-2 animate-in fade-in zoom-in-95 duration-200">
              {suggestions.map((kw) => (
                  <button 
                      key={kw} 
                      onClick={() => onAdd(kw)}
                      className="px-2.5 py-1 rounded border border-[#30363d] hover:border-primary hover:text-primary text-xs text-slate-400 transition-all flex items-center gap-1 group bg-transparent"
                  >
                      {kw}
                      <span className="material-symbols-outlined text-[14px] opacity-0 group-hover:opacity-100 -mr-1 transition-opacity">add</span>
                  </button>
              ))}
          </div>
      )}
    </div>
  );
};
