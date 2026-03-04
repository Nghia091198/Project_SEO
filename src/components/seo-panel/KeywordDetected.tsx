import React from 'react';
import { DetectedKeyword } from '../../types/product';

interface KeywordDetectedProps {
  keywords: DetectedKeyword[];
}

export const KeywordDetected: React.FC<KeywordDetectedProps> = ({ keywords }) => {
  return (
    <div className="p-5 border-b border-border-dark/50">
      <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-[#9dabb9] text-sm">find_in_page</span>
          <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">Detected in Content</p>
      </div>
      
      {keywords.length > 0 ? (
          <div className="flex flex-wrap gap-2">
              {keywords.map((k) => (
                  <span key={k.word} className="inline-flex items-center px-2 py-1 rounded bg-[#283039] border border-border-dark text-xs text-slate-300 select-none">
                      {k.word}
                      <span className="ml-1.5 text-[10px] text-slate-500 font-mono bg-black/20 px-1 rounded">{k.count}</span>
                  </span>
              ))}
          </div>
      ) : (
          <p className="text-xs text-slate-600 italic">Start writing to see detected keywords...</p>
      )}
    </div>
  );
};
