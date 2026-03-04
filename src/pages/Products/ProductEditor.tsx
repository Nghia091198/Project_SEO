import React from 'react';
import { HaravanProduct } from '../../types/product';
import { API_CONFIG } from '../../config/api';

// Hooks
import { useProductEditor } from '../../hooks/useProductEditor';
import { useSeoAnalysis } from '../../hooks/useSeoAnalysis';
import { useAiSeo } from '../../hooks/useAiSeo';
import { useRewriteEngine } from '../../hooks/useRewriteEngine';

// Components
import { EditorToolbar } from '../../components/editor/EditorToolbar';
import { DescriptionEditorUI } from '../../components/editor/DescriptionEditor';
import { SeoAnalysisPanel } from '../../components/seo-panel/SeoAnalysisPanel';
import { CompareVersionsModal, type CompareVersionsContent } from '../../components/seo-panel/CompareVersionsModal';
import { InsertImageModal } from '../../components/editor/InsertImageModal';

interface ProductEditorProps {
  product?: HaravanProduct;
  haravanStoreDomain?: string;
  /** When set, "Save Changes" pushes body_html to Haravan. Returns { success, error } for toast. */
  onSaveToHaravan?: (payload: { body_html: string; title?: string }) => Promise<{ success: boolean; error?: string }>;
  /** Upload image to Haravan (product images / Files). Returns image URL. */
  onUploadImage?: (file: File) => Promise<string>;
  onBack?: () => void;
}

export const ProductEditor: React.FC<ProductEditorProps> = ({ product, haravanStoreDomain, onSaveToHaravan, onUploadImage, onBack }) => {
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [imageModalOpen, setImageModalOpen] = React.useState(false);
  const [pendingCompare, setPendingCompare] = React.useState<{
    before: CompareVersionsContent;
    after: CompareVersionsContent;
    flagged?: boolean;
  } | null>(null);
  const beforeSnapshotRef = React.useRef<CompareVersionsContent | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };
  // 1. Editor Logic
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
    getProductImage
  } = useProductEditor(product);

  // 2. SEO Analysis (13 mục Google Search Essentials + Image SEO)
  const {
    isAnalyzing,
    analysisResult,
    analyzeContent,
  } = useSeoAnalysis(content, product?.title || '', {
    urlSlug: (product as { handle?: string })?.handle ?? '',
    contentType: 'product',
  });

  // 3. Rewrite Engine: hiển thị so sánh Trước/Sau, chỉ áp dụng khi user bấm "Áp dụng"
  const { rewrite, isRewriting, rewriteResult, error: rewriteError } = useRewriteEngine(
    content,
    product?.title ?? '',
    undefined,
    analysisResult,
    { targetKeyword: product?.title, contentType: 'product', allowedRewritePercentage: 30 }
  );
  React.useEffect(() => {
    if (rewriteResult?.success && rewriteResult.output?.bodyHtml != null && beforeSnapshotRef.current) {
      setPendingCompare({
        before: beforeSnapshotRef.current,
        after: rewriteResult.output,
        flagged: rewriteResult.flagged,
      });
      beforeSnapshotRef.current = null;
    }
  }, [rewriteResult]);
  React.useEffect(() => {
    if (rewriteError) showToast('error', rewriteError);
  }, [rewriteError]);
  const handleImprove = React.useCallback(async () => {
    beforeSnapshotRef.current = { title: product?.title ?? '', bodyHtml: content };
    await rewrite();
  }, [content, product?.title, rewrite]);
  const handleApplyCompare = React.useCallback(() => {
    if (!pendingCompare) return;
    setContent(pendingCompare.after.bodyHtml);
    if (contentRef.current) contentRef.current.innerHTML = pendingCompare.after.bodyHtml;
    setPendingCompare(null);
    showToast('success', 'Đã áp dụng phiên bản cải thiện.');
  }, [pendingCompare, setContent]);

  // 4. AI Generation (Apply Fixes - legacy)
  const { isGeneratingDesc, generateSeoDescription } = useAiSeo({
    productTitle: product?.title || '',
    focusKeywords: analysisResult?.keywordsContext.main || [],
    onContentUpdate: (newContent) => {
      setContent(newContent);
      if (contentRef.current) contentRef.current.innerHTML = newContent;
    },
  });

  if (!product) {
    return (
      <div className="bg-background-dark text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="size-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#9dabb9]">Waiting for product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-dark text-white min-h-screen flex flex-col overflow-hidden h-full">
      {/* Header */}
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
            <div className="size-6 text-primary">
              <span className="material-symbols-outlined text-3xl">edit_square</span>
            </div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">Haravan Editor</h2>
          </div>
          <div className="h-6 w-px bg-border-dark"></div>
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-dark rounded-full border border-border-dark">
             <span className="text-xs font-mono text-[#9dabb9]">ID: {product.id}</span>
          </div>
        </div>
        <div className="flex flex-1 justify-end gap-4 items-center">
          <a
            href={API_CONFIG.getHaravanAdminProductUrl(haravanStoreDomain, product.id)}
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
                const result = await onSaveToHaravan({ body_html: content });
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
            <span>{saving ? 'Đang đẩy lên Haravan...' : 'Save & push lên Haravan'}</span>
          </button>
        </div>
      </header>

      {/* Toast */}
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
        {/* Left: Product Context */}
        <aside className="w-64 border-r border-border-dark bg-background-dark flex flex-col overflow-y-auto hidden xl:flex shrink-0">
          <div className="p-6 space-y-6">
            <div className="aspect-square w-full bg-surface-dark rounded-xl overflow-hidden border border-border-dark relative group">
                {getProductImage() ? (
                    <img src={getProductImage()} className="w-full h-full object-contain bg-[#111418]" alt="Product" />
                ) : (
                    <div className="flex items-center justify-center w-full h-full text-[#9dabb9]">No Image</div>
                )}
            </div>
            <div>
                <h3 className="text-[#9dabb9] text-xs font-bold uppercase mb-2">Editing Product</h3>
                <h1 className="text-white text-sm font-bold leading-relaxed">{product.title}</h1>
            </div>
             
             {/* Mini Actions for Quick Fixes */}
             {analysisResult && (
                 <div className="pt-4 border-t border-border-dark">
                     <p className="text-[10px] text-[#9dabb9] font-bold uppercase mb-3">Quick Actions</p>
                     <button 
                        onClick={generateSeoDescription}
                        disabled={isGeneratingDesc}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-surface-dark hover:bg-[#283039] border border-border-dark rounded text-xs text-white transition-colors"
                     >
                        <span className="material-symbols-outlined text-sm text-primary">auto_fix</span>
                        {isGeneratingDesc ? 'Applying Fixes...' : 'Apply AI Suggestions'}
                     </button>
                 </div>
             )}
          </div>
        </aside>

        {/* Center: Editor */}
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
                <div className="flex gap-4">
                    <span>p</span>
                    <span>Words: {content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length}</span>
                </div>
            </div>
        </section>

        {/* Right: Expert SEO Analysis Panel */}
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
