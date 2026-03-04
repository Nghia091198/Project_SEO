import React from 'react';
import { useDescriptionEditorLogic } from '../hooks/useDescriptionEditorLogic';

interface DescriptionEditorProps {
  product?: any;
}

export const DescriptionEditor: React.FC<DescriptionEditorProps> = ({ product }) => {
  const {
    contentRef,
    content,
    viewSource,
    isGeneratingDesc,
    isGeneratingKeywords,
    focusKeywords,
    customKeywordInput,
    setCustomKeywordInput,
    suggestedKeywords,
    showSuggestions,
    detectedKeywords,
    getProductImage,
    formatDoc,
    handleInput,
    handleSourceChange,
    toggleViewSource,
    addFocusKeyword,
    removeFocusKeyword,
    generateKeywordSuggestions,
    generateSeoDescription
  } = useDescriptionEditorLogic(product);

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
      {/* Top Header */}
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
             <span className="text-xs font-mono text-[#9dabb9]">ID: {product.id}</span>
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
        {/* Left Sidebar - Minimal Context */}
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
          </div>
        </aside>

        {/* Middle - Editor Area (Dark Theme) */}
        <section className="flex-1 bg-background-dark flex flex-col relative min-w-0">
          
          <div className="flex flex-col h-full w-full">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border-dark bg-[#161b22] sticky top-0 z-10">
                   {/* History */}
                   <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
                      <ToolbarButton icon="undo" title="Undo" onClick={() => formatDoc('undo')} />
                      <ToolbarButton icon="redo" title="Redo" onClick={() => formatDoc('redo')} />
                   </div>
                   
                   {/* Format Block */}
                   <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
                      <select onChange={(e) => formatDoc('formatBlock', e.target.value)} className="bg-transparent border-none text-xs text-slate-300 focus:ring-0 p-1 cursor-pointer w-24 font-medium h-8 hover:bg-[#283039] rounded">
                        <option className="bg-[#161b22]" value="p">Paragraph</option>
                        <option className="bg-[#161b22]" value="h2">Heading 2</option>
                        <option className="bg-[#161b22]" value="h3">Heading 3</option>
                        <option className="bg-[#161b22]" value="h4">Heading 4</option>
                        <option className="bg-[#161b22]" value="blockquote">Quote</option>
                      </select>
                   </div>

                   {/* Font Style */}
                   <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
                      <ToolbarButton icon="format_bold" title="Bold" onClick={() => formatDoc('bold')} />
                      <ToolbarButton icon="format_italic" title="Italic" onClick={() => formatDoc('italic')} />
                      <ToolbarButton icon="format_underlined" title="Underline" onClick={() => formatDoc('underline')} />
                   </div>

                   {/* Lists */}
                   <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
                      <ToolbarButton icon="format_list_bulleted" title="Bullet List" onClick={() => formatDoc('insertUnorderedList')} />
                      <ToolbarButton icon="format_list_numbered" title="Numbered List" onClick={() => formatDoc('insertOrderedList')} />
                   </div>

                   {/* Insert */}
                   <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
                      <ToolbarButton icon="link" title="Link" onClick={() => {
                          const url = prompt('Enter URL:');
                          if(url) formatDoc('createLink', url);
                      }} />
                      <ToolbarButton icon="image" title="Image" onClick={() => {
                          const url = prompt('Enter Image URL:');
                          if(url) formatDoc('insertImage', url);
                      }} />
                   </div>

                    {/* Tools */}
                   <div className="flex items-center gap-0.5 px-1 ml-auto">
                      <button 
                        onClick={toggleViewSource}
                        className={`p-1.5 rounded flex items-center gap-1 text-xs font-bold border transition-colors ${viewSource ? 'bg-primary text-white border-primary' : 'bg-transparent text-[#9dabb9] border-transparent hover:bg-[#283039] hover:text-white'}`}
                        title="View Source"
                      >
                         <span className="material-symbols-outlined text-lg">code</span>
                         <span className="hidden sm:inline">HTML</span>
                      </button>
                   </div>
                </div>

                {/* Editor Content Canvas - Dark */}
                <div className="flex-1 overflow-y-auto relative bg-background-dark">
                  {viewSource ? (
                      <textarea 
                        className="w-full h-full p-6 font-mono text-sm text-green-400 bg-[#0d1117] focus:outline-none resize-none border-none"
                        value={content}
                        onChange={handleSourceChange}
                        spellCheck="false"
                      ></textarea>
                  ) : (
                      <div 
                        ref={contentRef}
                        className="wysiwyg-content outline-none min-h-full p-8 lg:px-12 text-slate-200" 
                        contentEditable="true"
                        onInput={handleInput}
                        onBlur={handleInput}
                        spellCheck="false"
                      >
                        {/* Content injected via useEffect */}
                      </div>
                  )}
                </div>
                
                {/* Editor Footer Status */}
                <div className="bg-[#161b22] border-t border-border-dark px-4 py-2 flex justify-between items-center text-xs text-[#9dabb9]">
                    <div className="flex gap-4">
                        <span>p</span>
                        <span>Words: {content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length}</span>
                    </div>
                </div>
          </div>
        </section>
        
        {/* Right Sidebar - AI SEO Assistant Panel */}
        <aside className="w-[360px] border-l border-border-dark bg-[#111418] flex flex-col overflow-hidden shrink-0 shadow-2xl z-20">
          {/* Header */}
          <div className="p-4 border-b border-border-dark flex items-center justify-between bg-[#111418]">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">psychology</span>
                AI SEO Assistant
            </h3>
            <span className="text-[10px] bg-[#283039] text-[#9dabb9] px-2 py-0.5 rounded font-mono uppercase">Beta</span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-0 scrollbar-hide">
             
             {/* Section 1: Detected Keywords */}
             <div className="p-5 border-b border-border-dark/50">
                <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-[#9dabb9] text-sm">find_in_page</span>
                    <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">Detected in Content</p>
                </div>
                
                {detectedKeywords.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {detectedKeywords.map((k) => (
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

             {/* Section 2: AI Suggestions */}
             <div className="p-5 border-b border-border-dark/50 bg-[#161b22]/30">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-purple-400 text-sm">auto_awesome</span>
                        <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">AI Suggestions</p>
                    </div>
                    {suggestedKeywords.length > 0 && (
                        <button 
                            onClick={generateKeywordSuggestions} 
                            disabled={isGeneratingKeywords}
                            className="text-[10px] text-primary hover:text-white transition-colors"
                        >
                            Refresh
                        </button>
                    )}
                </div>

                {!showSuggestions ? (
                    <button 
                        onClick={generateKeywordSuggestions}
                        disabled={isGeneratingKeywords}
                        className="w-full py-2 border border-dashed border-[#30363d] rounded-lg text-xs text-slate-400 hover:text-white hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2 group"
                    >
                         {isGeneratingKeywords ? (
                             <span className="size-3 border-2 border-slate-500 border-t-white rounded-full animate-spin"></span>
                         ) : (
                             <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform">lightbulb</span>
                         )}
                         {isGeneratingKeywords ? 'Analyzing...' : 'Generate Suggestions'}
                    </button>
                ) : (
                    <div className="flex flex-wrap gap-2 animate-in fade-in zoom-in-95 duration-200">
                        {suggestedKeywords.map((kw) => (
                            <button 
                                key={kw} 
                                onClick={() => addFocusKeyword(kw)}
                                className="px-2.5 py-1 rounded border border-[#30363d] hover:border-primary hover:text-primary text-xs text-slate-400 transition-all flex items-center gap-1 group bg-transparent"
                            >
                                {kw}
                                <span className="material-symbols-outlined text-[14px] opacity-0 group-hover:opacity-100 -mr-1 transition-opacity">add</span>
                            </button>
                        ))}
                    </div>
                )}
             </div>

             {/* Section 3: Focus Keywords (User Intent) */}
             <div className="p-5 border-b border-border-dark/50">
                <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-primary text-sm">target</span>
                    <p className="text-[#9dabb9] text-[11px] font-bold uppercase tracking-wider">Your Focus Keywords</p>
                </div>

                <div className="flex gap-2 mb-3">
                    <input 
                        type="text" 
                        value={customKeywordInput}
                        onChange={(e) => setCustomKeywordInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addFocusKeyword(customKeywordInput)}
                        placeholder="Add keyword..."
                        className="flex-1 bg-[#1a2026] border border-[#30363d] rounded text-xs text-white placeholder:text-slate-600 px-3 py-1.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    />
                    <button 
                        onClick={() => addFocusKeyword(customKeywordInput)}
                        className="px-3 bg-[#283039] hover:bg-[#30363d] text-white rounded border border-[#30363d] flex items-center justify-center transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">add</span>
                    </button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                   {focusKeywords.length > 0 ? focusKeywords.map(kw => (
                       <span key={kw} className="inline-flex items-center px-2.5 py-1 rounded bg-primary/10 border border-primary/20 text-xs text-primary font-medium group cursor-default">
                           {kw}
                           <button 
                                onClick={() => removeFocusKeyword(kw)}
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
             
             {/* Spacer */}
             <div className="h-4"></div>
          </div>

          {/* Section 4: AI Actions (Footer) */}
          <div className="p-5 border-t border-border-dark bg-[#0d1117]">
              <p className="text-[#9dabb9] text-[10px] font-bold uppercase tracking-wider mb-3">AI Actions</p>
              <div className="space-y-3">
                  <button 
                    onClick={generateSeoDescription}
                    disabled={isGeneratingDesc}
                    className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
                 >
                    {isGeneratingDesc ? (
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
        </aside>
      </main>
    </div>
  );
};

// --- Toolbar Button Component (Dark Mode) ---
const ToolbarButton = ({ icon, title, onClick }: { icon: string, title: string, onClick: (e: any) => void }) => (
    <button 
        onMouseDown={(e) => { e.preventDefault(); onClick(e); }}
        className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors"
        title={title}
    >
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </button>
);