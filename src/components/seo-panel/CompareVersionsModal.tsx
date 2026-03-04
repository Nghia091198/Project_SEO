/**
 * Modal so sánh 2 phiên bản: Trước cải thiện | Sau cải thiện.
 * User xem rồi chọn "Áp dụng" hoặc "Hủy".
 */

import React, { useState } from 'react';

export interface CompareVersionsContent {
  title?: string;
  bodyHtml: string;
}

interface CompareVersionsModalProps {
  open: boolean;
  before: CompareVersionsContent;
  after: CompareVersionsContent;
  onApply: () => void;
  onClose: () => void;
  /** Có cảnh báo semantic (một số đoạn chưa đạt ngưỡng) */
  flagged?: boolean;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

const ContentBlock: React.FC<{
  label: string;
  title?: string;
  bodyHtml: string;
  wordCount: number;
}> = ({ label, title, bodyHtml, wordCount }) => (
  <div className="flex flex-col min-w-0">
    <p className="text-[10px] text-[#9dabb9] uppercase font-bold mb-2">{label}</p>
    {title != null && (
      <div className="mb-2">
        <p className="text-[10px] text-[#9dabb9] mb-0.5">Tiêu đề</p>
        <p className="text-sm text-white">{title || '(Không có)'}</p>
      </div>
    )}
    <div className="flex-1 overflow-y-auto rounded-lg border border-border-dark bg-[#0d1117] p-4">
      <div
        className="text-sm text-slate-300 leading-relaxed prose prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: bodyHtml || '<p class="text-[#9dabb9]">(Trống)</p>' }}
      />
    </div>
    <p className="text-[10px] text-[#9dabb9] mt-1">{wordCount} từ</p>
  </div>
);

export const CompareVersionsModal: React.FC<CompareVersionsModalProps> = ({
  open,
  before,
  after,
  onApply,
  onClose,
  flagged,
}) => {
  const [viewMode, setViewMode] = useState<'tabs' | 'sideBySide'>('sideBySide');
  const [activeTab, setActiveTab] = useState<'before' | 'after'>('before');

  if (!open) return null;

  const beforePlain = stripHtml(before.bodyHtml);
  const afterPlain = stripHtml(after.bodyHtml);
  const hasTitle = Boolean(before.title || after.title);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-border-dark rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border-dark flex items-center justify-between shrink-0">
          <h3 className="text-white font-bold text-base">So sánh: Trước / Sau cải thiện</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'tabs' ? 'sideBySide' : 'tabs')}
              className="px-2 py-1.5 rounded text-xs font-medium text-[#9dabb9] hover:text-white border border-border-dark hover:bg-[#283039]"
            >
              {viewMode === 'tabs' ? 'Cạnh nhau' : 'Theo tab'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#9dabb9] hover:text-white hover:bg-[#283039] transition-colors"
              aria-label="Đóng"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        {flagged && (
          <div className="mx-5 mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
            Một số đoạn chưa đạt ngưỡng tương đồng ngữ nghĩa; nên đọc kỹ bản "Sau" trước khi áp dụng.
          </div>
        )}

        {viewMode === 'sideBySide' ? (
          <div className="flex-1 overflow-hidden flex gap-4 p-4 min-h-0">
            <div className="flex-1 overflow-hidden flex flex-col border border-border-dark rounded-lg p-4 bg-[#1a2026]/50">
              <ContentBlock
                label="Trước cải thiện"
                title={hasTitle ? before.title : undefined}
                bodyHtml={before.bodyHtml}
                wordCount={beforePlain.split(/\s+/).filter(Boolean).length}
              />
            </div>
            <div className="flex-1 overflow-hidden flex flex-col border border-primary/30 rounded-lg p-4 bg-[#1a2026]/50">
              <ContentBlock
                label="Sau cải thiện"
                title={hasTitle ? after.title : undefined}
                bodyHtml={after.bodyHtml}
                wordCount={afterPlain.split(/\s+/).filter(Boolean).length}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="flex border-b border-border-dark shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('before')}
                className={`flex-1 py-3 text-sm font-bold transition-colors ${
                  activeTab === 'before' ? 'text-primary border-b-2 border-primary bg-[#1a2026]' : 'text-[#9dabb9] hover:text-white'
                }`}
              >
                Trước cải thiện
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('after')}
                className={`flex-1 py-3 text-sm font-bold transition-colors ${
                  activeTab === 'after' ? 'text-primary border-b-2 border-primary bg-[#1a2026]' : 'text-[#9dabb9] hover:text-white'
                }`}
              >
                Sau cải thiện
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 min-h-0">
              {activeTab === 'before' && (
                <ContentBlock
                  label="Trước cải thiện"
                  title={hasTitle ? before.title : undefined}
                  bodyHtml={before.bodyHtml}
                  wordCount={beforePlain.split(/\s+/).filter(Boolean).length}
                />
              )}
              {activeTab === 'after' && (
                <ContentBlock
                  label="Sau cải thiện"
                  title={hasTitle ? after.title : undefined}
                  bodyHtml={after.bodyHtml}
                  wordCount={afterPlain.split(/\s+/).filter(Boolean).length}
                />
              )}
            </div>
          </>
        )}

        <div className="px-5 py-4 border-t border-border-dark flex gap-3 justify-end shrink-0 bg-[#0d1117]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-border-dark text-[#9dabb9] hover:text-white hover:bg-[#283039] text-sm font-bold transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={() => { onApply(); onClose(); }}
            className="px-4 py-2.5 rounded-lg bg-primary text-white hover:bg-primary/90 text-sm font-bold transition-colors"
          >
            Áp dụng phiên bản mới
          </button>
        </div>
      </div>
    </div>
  );
};
