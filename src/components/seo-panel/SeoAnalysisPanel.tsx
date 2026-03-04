import React from 'react';
import { SeoAnalysisResult } from '../../types/seo';

interface SeoAnalysisPanelProps {
  analysis: SeoAnalysisResult | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onImprove?: () => void | Promise<void>;
  isImproving?: boolean;
}

const SEVERITY_LABEL: Record<string, string> = {
  critical: 'Nghiêm trọng',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
};

export const SeoAnalysisPanel: React.FC<SeoAnalysisPanelProps> = ({
  analysis,
  isAnalyzing,
  onAnalyze,
  onImprove,
  isImproving = false,
}) => {
  if (!analysis && !isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-[#111418]">
        <div className="size-20 bg-surface-dark rounded-full flex items-center justify-center mb-6 border border-border-dark shadow-2xl shadow-black/50">
          <span className="material-symbols-outlined text-4xl text-primary animate-pulse">policy</span>
        </div>
        <h3 className="text-white font-bold text-lg mb-2">Kiểm toán SEO (Google Search Essentials)</h3>
        <p className="text-[#9dabb9] text-sm mb-8 leading-relaxed">
          13 mục đánh giá theo chuẩn Google (gồm Image SEO & ALT). Chấm 0–10 từng mục, tổng 0–100, kết luận Đạt / Chưa đạt.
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

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-[#111418]">
        <div className="relative size-16 mb-6">
          <div className="absolute inset-0 border-4 border-border-dark rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-white text-lg font-bold">Đang phân tích 13 mục...</p>
      </div>
    );
  }

  const structured = analysis?.structured;
  const score = analysis?.overview?.score ?? 0;
  const conclusion = analysis?.overview?.conclusion ?? 'fail';
  const scoreColor = score >= 80 ? 'text-green-400' : score >= 50 ? 'text-amber-400' : 'text-rose-400';
  const completenessText: Record<string, string> = {
    Short: 'Ngắn',
    Medium: 'Trung bình',
    Good: 'Đầy đủ',
  };
  const errorsBySeverity = analysis?.errorsBySeverity ?? structured?.errorsBySeverity ?? [];

  return (
    <div className="flex flex-col h-full bg-[#111418] border-l border-border-dark">
      <div className="px-5 py-4 border-b border-border-dark bg-[#161b22] flex items-center justify-between sticky top-0 z-10">
        <div>
          <h3 className="text-white text-sm font-bold">Kết quả Kiểm toán SEO</h3>
          <p className="text-[10px] text-[#9dabb9]">13 mục · Google Search Essentials + Image SEO</p>
        </div>
        <div className="flex flex-col items-end">
          <div className={`flex items-baseline gap-1 ${scoreColor}`}>
            <span className="text-3xl font-black">{score}</span>
            <span className="text-sm font-medium opacity-70">/100</span>
          </div>
          <span
            className={`text-[10px] font-bold mt-0.5 ${
              conclusion === 'pass' ? 'text-green-400' : 'text-rose-400'
            }`}
          >
            {conclusion === 'pass' ? 'Đạt chuẩn Google' : 'Chưa đạt chuẩn'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-4 space-y-4">
          {/* Bảng điểm 12 mục (0-10) */}
          {structured?.sections && structured.sections.length > 0 && (
            <div className="bg-[#161b22] border border-border-dark rounded-lg p-3">
              <p className="text-[10px] text-[#9dabb9] font-bold uppercase mb-2">Bảng chấm điểm từng mục (0–10, 13 mục)</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">
                {structured.sections.map((section) => (
                  <div key={section.id} className="flex items-center justify-between gap-2">
                    <span className="text-slate-300 truncate" title={section.title}>
                      {section.id}. {section.title}
                    </span>
                    <span
                      className={`shrink-0 font-bold ${
                        section.score >= 8 ? 'text-green-400' : section.score >= 5 ? 'text-amber-400' : 'text-rose-400'
                      }`}
                    >
                      {section.score}/10
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Lỗi ưu tiên theo mức độ */}
          {errorsBySeverity.length > 0 && (
            <div className="bg-[#161b22] border border-border-dark rounded-lg p-3">
              <p className="text-[10px] text-rose-400 font-bold uppercase mb-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">error_outline</span>
                Lỗi cần sửa (theo mức độ)
              </p>
              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                {errorsBySeverity.slice(0, 15).map((err, idx) => (
                  <li
                    key={idx}
                    className="text-[11px] text-slate-300 flex gap-2 border-b border-border-dark/50 pb-1.5 last:border-0 last:pb-0"
                  >
                    <span
                      className={`shrink-0 font-bold ${
                        err.severity === 'critical' ? 'text-rose-400' :
                        err.severity === 'high' ? 'text-orange-400' :
                        err.severity === 'medium' ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    >
                      [{SEVERITY_LABEL[err.severity] ?? err.severity}]
                    </span>
                    <span>{err.message}</span>
                  </li>
                ))}
              </ul>
              {errorsBySeverity.length > 15 && (
                <p className="text-[10px] text-[#9dabb9] mt-1">+{errorsBySeverity.length - 15} lỗi khác (xem từng mục bên dưới)</p>
              )}
            </div>
          )}

          {/* 13 mục chi tiết: Vấn đề + Gợi ý */}
          {structured?.sections?.map((section) => (
            <div key={section.id} className="bg-[#161b22] border border-border-dark rounded-lg p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex items-center justify-center size-6 rounded bg-primary/20 text-primary text-[10px] font-bold shrink-0">
                    {section.id}
                  </span>
                  <h4 className="text-white text-xs font-bold truncate">{section.title}</h4>
                </div>
                <span
                  className={`shrink-0 text-sm font-bold ${
                    section.score >= 8 ? 'text-green-400' : section.score >= 5 ? 'text-amber-400' : 'text-rose-400'
                  }`}
                >
                  {section.score}/10
                </span>
              </div>
              {section.currentMetric && (
                <p className="text-[10px] text-[#9dabb9] mb-2">Hiện tại: {section.currentMetric}</p>
              )}
              <div className="space-y-2">
                {section.issues.length > 0 && (
                  <div>
                    <p className="text-[10px] text-rose-400 font-bold uppercase mb-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">error_outline</span>
                      Vấn đề
                    </p>
                    <ul className="space-y-1">
                      {section.issues.map((issue, idx) => (
                        <li key={idx} className="text-xs text-slate-300 pl-5 flex gap-2">
                          <span className="text-rose-400">•</span>
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {section.suggestions.length > 0 && (
                  <div>
                    <p className="text-[10px] text-green-400 font-bold uppercase mb-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Gợi ý sửa
                    </p>
                    <ul className="space-y-1">
                      {section.suggestions.map((sug, idx) => (
                        <li key={idx} className="text-xs text-slate-300 pl-5 flex gap-2">
                          <span className="text-green-400">✓</span>
                          {sug}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Fallback khi không có structured (giữ tương thích) */}
          {(!structured?.sections || structured.sections.length === 0) && analysis && (
            <>
              <div className="p-5 border border-border-dark rounded-lg">
                <p className="text-[#9dabb9] text-[11px] font-bold uppercase mb-2">Tổng quan</p>
                <p className="text-xs text-slate-300">{analysis.overview.clarity}</p>
                <p className="text-xs text-slate-400 mt-1">{analysis.overview.intentMatch}</p>
              </div>
              {analysis.issues?.length > 0 && (
                <div className="p-5 border border-border-dark rounded-lg">
                  <p className="text-rose-400 text-[11px] font-bold uppercase mb-2">Vấn đề</p>
                  <ul className="space-y-1">
                    {analysis.issues.slice(0, 10).map((issue, idx) => (
                      <li key={idx} className="text-xs text-slate-300">• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-border-dark bg-[#0d1117] sticky bottom-0 z-10 space-y-2">
        {onImprove && (
          <button
            type="button"
            onClick={() => void onImprove()}
            disabled={isImproving}
            className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white border border-primary rounded-lg transition-all flex items-center justify-center gap-2 text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-base">
              {isImproving ? 'hourglass_empty' : 'auto_fix_high'}
            </span>
            {isImproving ? 'Đang cải thiện...' : 'Cải thiện theo gợi ý'}
          </button>
        )}
        <button
          type="button"
          onClick={onAnalyze}
          className="w-full py-2.5 bg-[#1a2026] hover:bg-[#283039] text-[#9dabb9] hover:text-white border border-border-dark rounded-lg transition-all flex items-center justify-center gap-2 text-xs font-bold"
        >
          <span className="material-symbols-outlined text-base">refresh</span>
          Chạy lại Kiểm toán
        </button>
      </div>
    </div>
  );
};
