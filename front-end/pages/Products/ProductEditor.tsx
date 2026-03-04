import React, { useState } from 'react';

// UI Components (Pure View)
import { EditorToolbar } from '../../components/editor/EditorToolbar';
import { DescriptionEditorUI } from '../../components/editor/DescriptionEditor';
import { SeoAnalysisPanel } from '../../components/seo-panel/SeoAnalysisPanel';

// MOCK DATA for UI Visualization
const MOCK_PRODUCT = {
  id: 1001,
  title: "Premium Organic Cotton T-Shirt",
  image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
  body_html: `
    <h2>The Ultimate Cotton T-Shirt</h2>
    <p>Experience the perfect blend of style and comfort with our Premium Organic Cotton T-Shirt. Made from 100% GOTS-certified organic cotton, this tee is breathable, soft, and durable.</p>
    <ul>
        <li>100% Organic Cotton</li>
        <li>Relaxed Fit</li>
        <li>Pre-shrunk fabric</li>
    </ul>
    <p>Perfect for daily wear or layering.</p>
  `
};

const MOCK_ANALYSIS_RESULT = {
    overview: {
        score: 65,
        completeness: 'Medium' as 'Medium',
        clarity: "Dựa trên body_html: Các câu văn tương đối rõ nghĩa nhưng thiếu tính liên kết chặt chẽ.",
        intentMatch: "Phù hợp mục đích 'Cung cấp thông tin'. Chưa tối ưu cho mục đích 'Bán hàng'."
    },
    issues: [
        "Phần mở đầu trong body_html đi thẳng vào thông số kỹ thuật, thiếu đoạn dẫn dắt tạo nhu cầu.",
        "Các tính năng được liệt kê nhưng chưa giải thích rõ 'tại sao khách hàng cần nó' (Benefit).",
        "Không tìm thấy đoạn kết luận hoặc lời kêu gọi mua hàng trong nội dung hiện tại."
    ],
    keywordsContext: {
        main: ["Cotton", "Organic", "T-Shirt"],
        potential: ["Sustainable", "Comfort", "Breathable"],
        missing: ["Không có trong nội dung: Hướng dẫn bảo quản", "Không có trong nội dung: Chính sách đổi trả"]
    },
    strategy: {
        improvements: [
            "Viết lại đoạn mở đầu: Tập trung vào vấn đề của khách hàng.",
            "Chuyển đổi thông tin: Biến các thông số khô khan thành lợi ích thực tế."
        ],
        structureSuggestions: [
            "Sử dụng thẻ H2/H3 để phân chia rõ các phần.",
            "Thêm lời kêu gọi hành động (CTA) ở cuối bài."
        ]
    },
    timestamp: new Date().toISOString()
};

export const ProductEditor: React.FC = () => {
  // Simple State for UI
  const [content, setContent] = useState(MOCK_PRODUCT.body_html);
  const [viewSource, setViewSource] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null); // Start null to show empty state

  // Mock Handlers (No Logic)
  const handleFormatDoc = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    // Note: In a real app, you'd sync the content ref here
  };

  const toggleViewSource = () => setViewSource(!viewSource);
  
  const handleAnalyze = () => {
      setIsAnalyzing(true);
      setTimeout(() => {
          setAnalysisResult(MOCK_ANALYSIS_RESULT);
          setIsAnalyzing(false);
      }, 1500); // Fake delay
  };

  return (
    <div className="bg-background-dark text-white min-h-screen flex flex-col overflow-hidden h-full">
      {/* Header */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-border-dark px-6 py-3 bg-background-dark sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 text-white">
            <div className="size-6 text-primary">
              <span className="material-symbols-outlined text-3xl">edit_square</span>
            </div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">Haravan Editor</h2>
          </div>
          <div className="h-6 w-px bg-border-dark"></div>
          <div className="flex items-center gap-2 px-3 py-1 bg-surface-dark rounded-full border border-border-dark">
             <span className="text-xs font-mono text-[#9dabb9]">ID: {MOCK_PRODUCT.id}</span>
          </div>
        </div>
        <div className="flex flex-1 justify-end gap-6 items-center">
          <div className="flex items-center gap-4">
            <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-surface-dark text-[#9dabb9] hover:text-white text-sm font-bold hover:bg-[#283039] transition-all border border-border-dark">
              <span>Preview</span>
            </button>
            <button className="flex items-center justify-center rounded-lg h-10 px-6 bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left: Product Context */}
        <aside className="w-64 border-r border-border-dark bg-background-dark flex flex-col overflow-y-auto hidden xl:flex shrink-0">
          <div className="p-6 space-y-6">
            <div className="aspect-square w-full bg-surface-dark rounded-xl overflow-hidden border border-border-dark relative group">
                <img src={MOCK_PRODUCT.image} className="w-full h-full object-cover" alt="Product" />
            </div>
            <div>
                <h3 className="text-[#9dabb9] text-xs font-bold uppercase mb-2">Editing Product</h3>
                <h1 className="text-white text-sm font-bold leading-relaxed">{MOCK_PRODUCT.title}</h1>
            </div>
          </div>
        </aside>

        {/* Center: Editor */}
        <section className="flex-1 bg-background-dark flex flex-col relative min-w-0">
            <EditorToolbar 
                formatDoc={handleFormatDoc} 
                toggleViewSource={toggleViewSource} 
                viewSource={viewSource} 
            />
            {/* Direct UI Component usage without logic wrapper */}
            <DescriptionEditorUI 
                content={content}
                setContent={setContent}
                viewSource={viewSource}
            />
             <div className="bg-[#161b22] border-t border-border-dark px-4 py-2 flex justify-between items-center text-xs text-[#9dabb9]">
                <div className="flex gap-4">
                    <span>Paragraph</span>
                    <span>Words: {content.replace(/<[^>]*>/g, '').trim().split(/\s+/).length}</span>
                </div>
            </div>
        </section>

        {/* Right: Expert SEO Analysis Panel */}
        <aside className="w-[360px] border-l border-border-dark bg-[#111418] flex flex-col overflow-hidden shrink-0 shadow-2xl z-20">
            <SeoAnalysisPanel 
                analysis={analysisResult} 
                isAnalyzing={isAnalyzing} 
                onAnalyze={handleAnalyze} 
            />
        </aside>
      </main>
    </div>
  );
};