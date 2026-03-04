import React, { useRef, useEffect } from 'react';

interface DescriptionEditorUIProps {
  contentRef: React.RefObject<HTMLDivElement>;
  content: string;
  viewSource: boolean;
  handleInput: () => void;
  handleSourceChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export const DescriptionEditorUI: React.FC<DescriptionEditorUIProps> = ({ 
  contentRef, 
  content, 
  viewSource, 
  handleInput, 
  handleSourceChange 
}) => {
  const prevViewSource = useRef(viewSource);

  // Khi chuyển từ chế độ HTML (textarea) về WYSIWYG, div contentEditable mới mount → ref lúc toggle trong hook là null. Sync innerHTML sau khi div đã mount.
  useEffect(() => {
    if (prevViewSource.current && !viewSource && contentRef.current) {
      contentRef.current.innerHTML = content;
    }
    prevViewSource.current = viewSource;
  }, [viewSource, content, contentRef]);

  return (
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
            data-content-editable-root
            className="wysiwyg-content outline-none min-h-full p-8 lg:px-12 text-slate-200" 
            contentEditable
            tabIndex={0}
            onInput={handleInput}
            onBlur={handleInput}
            spellCheck={false}
          />
      )}
    </div>
  );
};
