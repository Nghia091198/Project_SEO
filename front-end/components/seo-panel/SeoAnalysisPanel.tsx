import React from 'react';

// Simplified Interface for UI
interface SeoAnalysisPanelProps {
  analysis: any; // Using any to avoid dependency on removed types folder
  isAnalyzing: boolean;
  onAnalyze: () => void;
}

export const SeoAnalysisPanel: React.FC<SeoAnalysisPanelProps> = ({ analysis, isAnalyzing, onAnalyze }) => {
  // State 1: Idle / Welcome
  if (!analysis && !isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[#111418]">
        <div className="size-20 bg-surface-dark rounded-full flex items-center justify-center mb-6 border border-border-dark shadow-2xl shadow-black/50">
          <span className="material-symbols-outlined text-4xl text-primary animate-pulse">policy</span>
        </div>
        <h3 className="text-white font-bold text-lg mb-2">Kiểm toán Nội dung (Body HTML)</h3>
        <p className="text-[#9dabb9] text-sm mb-8 leading-relaxed">
          Chuyên gia SEO sẽ phân tích <strong>chính xác những gì có trong nội dung</strong> (body_html). Không suy đoán, không giả định thông tin bên ngoài.
        </p>
        <button 
          onClick={onAnalyze}
          className="w-full py-3 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group"
        >
          <span className="material-symbols-outlined text-xl group-hover:rotate-12 transition-transform">search_check</span>
          Bắt đầu Phân tích
        </button>
      </div>
    );
  }

  // State 2: Loading
  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-[#111418]">
        <div className="relative size-16 mb-6">
           <div className="absolute inset-0 border-4 border-border-dark rounded-full"></div>
           <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-white text-lg font-bold">Đang đọc Body HTML...</p>
        <div className="flex flex-col gap-2 mt-4 w-full max-w-[200px]">
           <div className="flex items-center gap-3 text-xs text-[#9dabb9]">
              <span className="material-symbols-outlined text-sm text-green-400">check_circle</span>
              Trích xuất dữ liệu
           </div>
           <div className="flex items-center gap-3 text-xs text-[#9dabb9]">
              <span className="material-symbols-outlined text-sm text-green-400">check_circle</span>
              Kiểm tra bằng chứng
           </div>
           <div className="flex items-center gap-3 text-xs text-white animate-pulse">
              <span className="size-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
              Đánh giá khách quan
           </div>
        </div>
      </div>
    );
  }

  // State 3: Results
  const scoreColor = (analysis?.overview.score || 0) >= 80 ? 'text-green-400' : (analysis?.overview.score || 0) >= 50 ? 'text-amber-400' : 'text-rose-400';

  const completenessText: Record<string, string> = {
      'Short': 'Ngắn (Sơ sài)',
      'Medium': 'Trung bình',
      'Good': 'Đầy đủ'
  };

  return (
    <div className="flex flex-col h-full bg-[#111418] border-l border-border-dark">
      {/* Header Result */}
      <div className="px-5 py-4 border-b border-border-dark bg-[#161b22] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h3 className="text-white text-sm font-bold">Kết quả Kiểm toán</h3>
          <p className="text-[10px] text-[#9dabb9]">Phạm vi: Chỉ Body HTML</p>
        </div>
        <div className={`flex items-baseline gap-1 ${scoreColor}`}>
             <span className="text-3xl font-black">{analysis?.overview.score}</span>
             <span className="text-sm font-medium opacity-70">/100</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        
        {/* 1. Overview Cards */}
        <div className="p-5 border-b border-border-dark/50">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-blue-400 text-sm">wysiwyg</span>
            <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">1. Đánh giá Tổng quan</p>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-4">
             <div className="bg-[#1a2026] p-3 rounded-lg border border-border-dark flex flex-col items-center text-center">
                <span className="text-[10px] text-[#9dabb9] uppercase font-bold mb-1">Dung lượng</span>
                <span className={`text-sm font-bold px-2 py-0.5 rounded ${
                    analysis?.overview.completeness === 'Good' ? 'bg-green-500/10 text-green-400' : 
                    analysis?.overview.completeness === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 
                    'bg-rose-500/10 text-rose-400'
                }`}>{analysis?.overview.completeness ? completenessText[analysis.overview.completeness] : 'N/A'}</span>
             </div>
             <div className="bg-[#1a2026] p-3 rounded-lg border border-border-dark flex flex-col items-center text-center">
                <span className="text-[10px] text-[#9dabb9] uppercase font-bold mb-1">Mục đích</span>
                <span className="text-[10px] font-bold text-white leading-tight mt-1 line-clamp-2">{analysis?.overview.intentMatch.split('.')[0]}</span>
             </div>
          </div>

          <div className="bg-[#1a2026] p-3 rounded-lg border border-border-dark space-y-3">
             <div>
                <p className="text-[10px] text-[#9dabb9] uppercase font-bold mb-1">Mức độ Rõ ràng & Mạch lạc</p>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{analysis?.overview.clarity}"</p>
             </div>
             <div className="h-px bg-border-dark"></div>
             <div>
                <p className="text-[10px] text-[#9dabb9] uppercase font-bold mb-1">Phân tích Mục đích (Intent)</p>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{analysis?.overview.intentMatch}"</p>
             </div>
          </div>
        </div>

        {/* 2. Issues Detected */}
        {analysis?.issues && analysis.issues.length > 0 && (
            <div className="p-5 border-b border-border-dark/50">
            <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-rose-400 text-sm">gpp_bad</span>
                <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">2. Vấn đề trong Body HTML</p>
            </div>
            <ul className="space-y-2">
                {analysis.issues.map((issue: string, idx: number) => (
                    <li key={idx} className="flex gap-3 p-2.5 rounded bg-rose-500/5 border border-rose-500/10 text-xs text-slate-300">
                        <span className="material-symbols-outlined text-[16px] text-rose-400 shrink-0 mt-0.5">error_outline</span>
                        {issue}
                    </li>
                ))}
            </ul>
            </div>
        )}

        {/* 3. Keyword Context Analysis */}
        <div className="p-5 border-b border-border-dark/50 bg-[#161b22]/30">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-purple-400 text-sm">manage_search</span>
            <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">3. Ngữ cảnh Từ khóa</p>
          </div>
          
          <div className="space-y-4">
            {/* Well Optimized */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] text-green-400 font-bold flex items-center gap-1">
                        <span className="size-1.5 rounded-full bg-green-500"></span>
                        Đang được nhấn mạnh
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {analysis?.keywordsContext.main.map((k: string) => (
                        <span key={k} className="px-2.5 py-1 bg-[#1a2026] text-green-400 border border-green-500/20 text-[11px] rounded font-medium shadow-sm">
                            {k}
                        </span>
                    ))}
                </div>
            </div>

            {/* Potential */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] text-blue-400 font-bold flex items-center gap-1">
                        <span className="size-1.5 rounded-full bg-blue-500"></span>
                        Nhắc đến nhưng chưa sâu
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {analysis?.keywordsContext.potential.map((k: string) => (
                        <span key={k} className="px-2.5 py-1 bg-[#1a2026] text-blue-400 border border-blue-500/20 text-[11px] rounded font-medium shadow-sm">
                            {k}
                        </span>
                    ))}
                </div>
            </div>

            {/* Missing */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                        <span className="size-1.5 rounded-full bg-rose-500"></span>
                        KHÔNG XUẤT HIỆN TRONG BODY_HTML
                    </p>
                </div>
                <div className="flex flex-col gap-1.5">
                    {analysis?.keywordsContext.missing.map((k: string) => (
                        <span key={k} className="px-2.5 py-1.5 bg-rose-500/5 text-rose-400 border border-dashed border-rose-500/30 text-[11px] rounded font-medium block">
                             {k.replace('Không có trong nội dung: ', '')} <span className="text-rose-500/50 italic text-[10px] ml-1">(Thiếu)</span>
                        </span>
                    ))}
                </div>
            </div>
          </div>
        </div>

        {/* 4. Strategy */}
        <div className="p-5 pb-8">
           <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-primary text-sm">assistant_direction</span>
            <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">4. Hướng tối ưu (Dựa trên nội dung hiện tại)</p>
          </div>
          
          <div className="space-y-4">
             {analysis?.strategy.improvements.map((imp: string, idx: number) => (
                <div key={idx} className="flex gap-3">
                    <div className="size-5 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 border border-primary/20 text-[10px] font-bold">
                        {idx + 1}
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">{imp}</p>
                </div>
             ))}
             
             {analysis?.strategy.structureSuggestions.length && (
                 <div className="pt-3 border-t border-dashed border-border-dark mt-3">
                     <p className="text-[10px] text-[#9dabb9] font-bold mb-2 uppercase">Cải thiện Cấu trúc</p>
                     {analysis.strategy.structureSuggestions.map((str: string, idx: number) => (
                        <div key={'s'+idx} className="flex gap-2 items-center mb-1.5">
                             <span className="material-symbols-outlined text-[14px] text-slate-500">format_align_left</span>
                             <p className="text-xs text-slate-400">{str}</p>
                        </div>
                     ))}
                 </div>
             )}
          </div>
        </div>
      </div>
      
      {/* Footer Actions */}
      <div className="p-4 border-t border-border-dark bg-[#0d1117] sticky bottom-0 z-10">
         <button onClick={onAnalyze} className="w-full py-2.5 bg-[#1a2026] hover:bg-[#283039] text-[#9dabb9] hover:text-white border border-border-dark rounded-lg transition-all flex items-center justify-center gap-2 text-xs font-bold">
            <span className="material-symbols-outlined text-base">refresh</span>
            Chạy lại Kiểm toán
         </button>
      </div>
    </div>
  );
};