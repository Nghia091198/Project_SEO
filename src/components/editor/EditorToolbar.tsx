import React, { useState, useRef, useEffect } from 'react';
import { InsertLinkModal } from './InsertLinkModal';
import type { FormatDocOptions } from '../../hooks/usePageEditor';

interface EditorToolbarProps {
  formatDoc: (cmd: string, value?: string, options?: FormatDocOptions) => void;
  saveSelection?: () => void;
  toggleViewSource: () => void;
  viewSource: boolean;
  onInsertImageClick?: () => void;
}

const TEXT_COLORS = [
  { label: 'Mặc định', value: '' },
  { label: 'Đen', value: '#111827' },
  { label: 'Trắng', value: '#f9fafb' },
  { label: 'Xám', value: '#9ca3af' },
  { label: 'Đỏ', value: '#ef4444' },
  { label: 'Cam', value: '#f97316' },
  { label: 'Vàng', value: '#eab308' },
  { label: 'Xanh lá', value: '#22c55e' },
  { label: 'Xanh dương', value: '#3b82f6' },
  { label: 'Tím', value: '#8b5cf6' },
  { label: 'Hồng', value: '#ec4899' },
];

const ToolbarButton = ({ icon, title, onClick, disabled }: { icon: string; title: string; onClick: (e: React.MouseEvent) => void; disabled?: boolean }) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); onClick(e); }}
    disabled={disabled}
    className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    title={title}
  >
    <span className="material-symbols-outlined text-[20px]">{icon}</span>
  </button>
);

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  formatDoc,
  saveSelection,
  toggleViewSource,
  viewSource,
  onInsertImageClick,
}) => {
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setColorOpen(false);
        setTableOpen(false);
      }
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const handleInsertLink = (url: string, target: '_self' | '_blank') => {
    formatDoc('createLink', url, { target });
    setLinkModalOpen(false);
  };

  return (
    <>
      <div ref={toolbarRef} className="flex flex-wrap items-center gap-1 p-2 border-b border-border-dark bg-[#161b22] sticky top-0 z-10">
        {/* History */}
        <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
          <ToolbarButton icon="undo" title="Undo" onClick={() => formatDoc('undo')} />
          <ToolbarButton icon="redo" title="Redo" onClick={() => formatDoc('redo')} />
        </div>

        {/* Format Block */}
        <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
          <select
            onChange={(e) => formatDoc('formatBlock', e.target.value)}
            className="bg-transparent border-none text-xs text-slate-300 focus:ring-0 p-1 cursor-pointer w-24 font-medium h-8 hover:bg-[#283039] rounded"
          >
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

        {/* Text color */}
        <div className="relative flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { setColorOpen(!colorOpen); setTableOpen(false); }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors"
            title="Màu chữ"
          >
            <span className="material-symbols-outlined text-[20px]">format_color_text</span>
          </button>
          {colorOpen && (
            <div className="absolute top-full left-0 mt-1 py-2 px-2 bg-[#161b22] border border-border-dark rounded-lg shadow-xl z-50 min-w-[140px]">
              {TEXT_COLORS.map(({ label, value }) => (
                <button
                  key={value || 'default'}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (value) formatDoc('foreColor', value);
                    setColorOpen(false);
                  }}
                  className="block w-full text-left py-1.5 px-2 text-xs text-slate-300 hover:bg-[#283039] hover:text-white rounded"
                >
                  {value ? <span className="inline-block w-4 h-4 rounded border border-slate-600 align-middle mr-2" style={{ backgroundColor: value }} /> : null}
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lists */}
        <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
          <ToolbarButton icon="format_list_bulleted" title="Bullet List" onClick={() => formatDoc('insertUnorderedList')} />
          <ToolbarButton icon="format_list_numbered" title="Numbered List" onClick={() => formatDoc('insertOrderedList')} />
        </div>

        {/* Insert */}
        <div className="flex items-center gap-0.5 px-1 border-r border-border-dark mr-1">
          <button
            type="button"
            disabled={viewSource}
            onMouseDown={(e) => { e.preventDefault(); if (!viewSource) saveSelection?.(); }}
            onClick={() => { if (!viewSource) setLinkModalOpen(true); }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={viewSource ? 'Chuyển sang chế độ soạn thảo để chèn link' : 'Chèn link'}
          >
            <span className="material-symbols-outlined text-[20px]">link</span>
          </button>
          <button
            type="button"
            disabled={viewSource}
            onMouseDown={(e) => { e.preventDefault(); if (!viewSource) saveSelection?.(); }}
            onClick={() => {
              if (viewSource) return;
              if (onInsertImageClick) onInsertImageClick();
              else {
                const url = prompt('Nhập URL ảnh:');
                if (url != null && url.trim()) formatDoc('insertImage', url.trim());
              }
            }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={viewSource ? 'Chuyển sang chế độ soạn thảo để chèn ảnh' : 'Chèn ảnh'}
          >
            <span className="material-symbols-outlined text-[20px]">image</span>
          </button>
          {/* Table */}
          <div className="relative">
            <button
              type="button"
              disabled={viewSource}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { if (!viewSource) { setTableOpen(!tableOpen); setColorOpen(false); } }}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-[#283039] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Chèn bảng"
            >
              <span className="material-symbols-outlined text-[20px]">table_chart</span>
            </button>
            {tableOpen && (
              <div className="absolute top-full left-0 mt-1 py-2 px-2 bg-[#161b22] border border-border-dark rounded-lg shadow-xl z-50">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-1.5 px-1">Chèn bảng</p>
                {[[2, 2], [3, 3], [4, 4], [3, 4], [4, 3]].map(([r, c]) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { formatDoc('insertTable', `${r},${c}`); setTableOpen(false); }}
                    className="block w-full text-left py-1.5 px-2 text-xs text-slate-300 hover:bg-[#283039] hover:text-white rounded"
                  >
                    {r} × {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* HTML */}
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

      <InsertLinkModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        onInsert={handleInsertLink}
      />
    </>
  );
};
