import React, { useRef, useEffect } from 'react';

interface DescriptionEditorUIProps {
  content: string;
  setContent: (val: string) => void;
  viewSource: boolean;
}

export const DescriptionEditorUI: React.FC<DescriptionEditorUIProps> = ({ 
  content, 
  setContent, 
  viewSource
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  // Sync content when it changes externally (e.g. initial load or view switch)
  useEffect(() => {
    if (contentRef.current && !viewSource) {
      if (contentRef.current.innerHTML !== content) {
        contentRef.current.innerHTML = content;
      }
    }
  }, [content, viewSource]);

  const handleInput = () => {
    if (contentRef.current) {
      setContent(contentRef.current.innerHTML);
    }
  };

  const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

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
            className="wysiwyg-content outline-none min-h-full p-8 lg:px-12 text-slate-200" 
            contentEditable="true"
            onInput={handleInput}
            onBlur={handleInput}
            spellCheck="false"
          />
      )}
    </div>
  );
};