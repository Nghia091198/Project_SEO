import React from 'react';

interface SeoActionsProps {
  onGenerate: () => void;
  isGenerating: boolean;
}

export const SeoActions: React.FC<SeoActionsProps> = ({ onGenerate, isGenerating }) => {
  return (
    <div className="p-5 border-t border-border-dark bg-[#0d1117]">
        <p className="text-[#9dabb9] text-[10px] font-bold uppercase tracking-wider mb-3">AI Actions</p>
        <div className="space-y-3">
            <button 
              onClick={onGenerate}
              disabled={isGenerating}
              className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
            >
              {isGenerating ? (
                  <>
                      <div className="size-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Writing content...</span>
                  </>
              ) : (
                  <>
                      <span className="material-symbols-outlined text-base">edit_note</span>
                      <span>Generate SEO Description</span>
                  </>
              )}
            </button>
            
            <button 
              className="w-full py-2.5 bg-transparent border border-[#30363d] hover:bg-[#283039] hover:text-white text-[#9dabb9] text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">tune</span>
              <span>Optimize Current Content</span>
            </button>
        </div>
    </div>
  );
};
