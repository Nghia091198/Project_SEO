import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HaravanPage } from '../../types/page';
import { API_CONFIG } from '../../config/api';
import { usePageEditor } from '../../hooks/usePageEditor';
import { useSeoAnalysis } from '../../hooks/useSeoAnalysis';
import { useRewriteEngine } from '../../hooks/useRewriteEngine';
import { EditorToolbar } from '../../components/editor/EditorToolbar';
import { DescriptionEditorUI } from '../../components/editor/DescriptionEditor';
import { SeoAnalysisPanel } from '../../components/seo-panel/SeoAnalysisPanel';
import { CompareVersionsModal, type CompareVersionsContent } from '../../components/seo-panel/CompareVersionsModal';
import { InsertImageModal } from '../../components/editor/InsertImageModal';

interface PageEditorProps {
  page?: HaravanPage | null;
  haravanStoreDomain?: string;
  onSaveToHaravan?: (payload: { title?: string; body_html?: string }) => Promise<{ success: boolean; error?: string }>;
  onUploadImage?: (file: File) => Promise<string>;
  onBack?: () => void;
  onSeoStatusUpdate?: (pageId: number, data: { seo_score: string; status: string }) => void;
}

function deriveStatus(score: number): string {
  if (score >= 80) return 'Optimized';
  if (score >= 50) return 'Pending';
  return 'High Priority';
}

export const PageEditor: React.FC<PageEditorProps> = ({
  page,
  haravanStoreDomain,
  onSaveToHaravan,
  onUploadImage,
  onBack,
  onSeoStatusUpdate,
}) => {
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [pendingCompare, setPendingCompare] = useState<{
    before: CompareVersionsContent;
    after: CompareVersionsContent;
    flagged?: boolean;
  } | null>(null);
  const beforeSnapshotRef = useRef<CompareVersionsContent | null>(null);

  const {
    contentRef,
    content,
    setContent,
    viewSource,
    formatDoc,
    saveSelection,
    handleInput,
    handleSourceChange,
    toggleViewSource,
  } = usePageEditor(page);

  const { isAnalyzing, analysisResult, analyzeContent } = useSeoAnalysis(content, title || page?.title || '', {
    urlSlug: page?.handle ?? '',
    contentType: 'page',
  });

  const { rewrite, isRewriting, rewriteResult, error: rewriteError } = useRewriteEngine(
    content,
    title || page?.title || '',
    undefined,
    analysisResult,
    { targetKeyword: title || page?.title, contentType: 'page', allowedRewritePercentage: 30 }
  );

  useEffect(() => {
    if (rewriteResult?.success && rewriteResult.output?.bodyHtml != null && beforeSnapshotRef.current) {
      setPendingCompare({
        before: beforeSnapshotRef.current,
        after: {
          title: rewriteResult.output.title,
          bodyHtml: rewriteResult.output.bodyHtml,
        },
        flagged: rewriteResult.flagged,
      });
      beforeSnapshotRef.current = null;
    }
  }, [rewriteResult]);
  useEffect(() => {
    if (rewriteError) showToast('error', rewriteError);
  }, [rewriteError]);

  const handleImprove = useCallback(async () => {
    beforeSnapshotRef.current = { title: title || page?.title || '', bodyHtml: content };
    await rewrite();
  }, [content, title, page?.title, rewrite]);

  const handleApplyCompare = useCallback(() => {
    if (!pendingCompare) return;
    setContent(pendingCompare.after.bodyHtml);
    if (contentRef.current) contentRef.current.innerHTML = pendingCompare.after.bodyHtml;
    if (pendingCompare.after.title != null) setTitle(pendingCompare.after.title);
    setPendingCompare(null);
    showToast('success', 'Đã áp dụng phiên bản cải thiện.');
  }, [pendingCompare]);

  useEffect(() => {
    if (page) setTitle(page.title ?? '');
  }, [page]);

  useEffect(() => {
    if (page && analysisResult && onSeoStatusUpdate) {
      const score = analysisResult.overview?.score ?? 0;
      onSeoStatusUpdate(page.id, {
        seo_score: String(score),
        status: deriveStatus(score),
      });
    }
  }, [page?.id, analysisResult, onSeoStatusUpdate]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  if (!page) {
    return (
      <div className="bg-background-dark text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="size-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#9dabb9]">Đang tải trang...</p>
        </div>
      </div>
    );
  }

  const adminUrl = API_CONFIG.getHaravanAdminPageUrl(haravanStoreDomain, page.id);

  return (
    <div className="bg-background-dark text-white min-h-screen flex flex-col overflow-hidden h-full">
      <header className="flex items-center justify-between whitespace-nowrap border-b border-border-dark px-6 py-3 bg-background-dark sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center justify-center rounded-lg h-10 px-3 bg-surface-dark text-[#9dabb9] hover:text-white text-sm font-bold hover:bg-[#283039] transition-all border border-border-dark"
            >
              <span className="material-symbols-outlined text-xl">arrow_back</span>
            </button>
          )}
          <div className="flex items-center gap-4 text-white">
            <span className="material-symbols-outlined text-3xl text-primary">description</span>
            <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">Chỉnh sửa Trang nội dung</h2>
          </div>
          <div className="h-6 w-px bg-border-dark" />
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-dark rounded-full border border-border-dark">
            <span className="text-xs font-mono text-[#9dabb9]">ID: {page.id}</span>
          </div>
        </div>
        <div className="flex flex-1 justify-end gap-4 items-center">
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-lg h-10 px-4 bg-surface-dark text-[#9dabb9] hover:text-white text-sm font-bold hover:bg-[#283039] transition-all border border-border-dark"
          >
            <span className="material-symbols-outlined text-lg mr-1">open_in_new</span>
            Mở Admin Haravan
          </a>
          <button
            disabled={saving || !onSaveToHaravan}
            onClick={async () => {
              if (!onSaveToHaravan) {
                showToast('error', 'Vào Dashboard → nhập Haravan Access Token để đẩy thay đổi lên store.');
                return;
              }
              setSaving(true);
              setToast(null);
              try {
                const result = await onSaveToHaravan({ title, body_html: content });
                if (result.success) showToast('success', 'Đã đẩy nội dung lên Haravan thành công.');
                else showToast('error', result.error || 'Push thất bại.');
              } catch (e: any) {
                showToast('error', e?.message || 'Push thất bại.');
              } finally {
                setSaving(false);
              }
            }}
            className="flex items-center justify-center rounded-lg h-10 px-6 bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Đang đẩy lên Haravan...' : 'Save & push lên Haravan'}
          </button>
        </div>
      </header>

      {toast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-[200] px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          <span className="material-symbols-outlined">{toast.type === 'success' ? 'check_circle' : 'error'}</span>
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      <main className="flex-1 flex overflow-hidden">
        <aside className="w-64 border-r border-border-dark bg-background-dark flex flex-col overflow-y-auto hidden xl:flex shrink-0">
          <div className="p-6 space-y-6">
            <div className="aspect-square w-full bg-surface-dark rounded-xl overflow-hidden border border-border-dark relative flex items-center justify-center text-[#9dabb9]">
              <span className="material-symbols-outlined text-6xl">description</span>
            </div>
            <div>
              <h3 className="text-[#9dabb9] text-xs font-bold uppercase mb-2">Tiêu đề</h3>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-dark border border-border-dark rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                placeholder="Tiêu đề trang"
              />
            </div>
            {analysisResult?.overview && (
              <div className="pt-4 border-t border-border-dark">
                <p className="text-[10px] text-[#9dabb9] font-bold uppercase mb-2">SEO Score</p>
                <p className="text-2xl font-bold text-primary">{analysisResult.overview.score}/100</p>
                <p className="text-xs text-[#9dabb9] mt-1">{analysisResult.overview.completeness}</p>
              </div>
            )}
          </div>
        </aside>

        <section className="flex-1 bg-background-dark flex flex-col relative min-w-0">
          <EditorToolbar
            formatDoc={formatDoc}
            saveSelection={saveSelection}
            toggleViewSource={toggleViewSource}
            viewSource={viewSource}
            onInsertImageClick={() => setImageModalOpen(true)}
          />
          <DescriptionEditorUI
            contentRef={contentRef}
            content={content}
            viewSource={viewSource}
            handleInput={handleInput}
            handleSourceChange={handleSourceChange}
          />
          <div className="bg-[#161b22] border-t border-border-dark px-4 py-2 flex justify-between items-center text-xs text-[#9dabb9]">
            <span>Words: {content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length}</span>
          </div>
        </section>

        <aside className="w-[360px] border-l border-border-dark bg-[#111418] flex flex-col overflow-hidden shrink-0 shadow-2xl z-20">
          <SeoAnalysisPanel
            analysis={analysisResult}
            isAnalyzing={isAnalyzing}
            onAnalyze={analyzeContent}
            onImprove={handleImprove}
            isImproving={isRewriting}
          />
        </aside>
      </main>

      <InsertImageModal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        onInsert={(url, alt) => { formatDoc('insertImage', url, { alt }); setImageModalOpen(false); }}
        onUploadImage={onUploadImage}
      />

      <CompareVersionsModal
        open={Boolean(pendingCompare)}
        before={pendingCompare?.before ?? { bodyHtml: '' }}
        after={pendingCompare?.after ?? { bodyHtml: '' }}
        onApply={handleApplyCompare}
        onClose={() => setPendingCompare(null)}
        flagged={pendingCompare?.flagged}
      />
    </div>
  );
};
