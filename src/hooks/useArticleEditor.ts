import React, { useState, useRef, useEffect } from 'react';
import { HaravanArticle } from '../types/article';
import { insertLinkIntoEditor, insertImageIntoEditor, buildTableHtml } from '../components/editor/editorInsertUtils';
import type { FormatDocOptions } from './usePageEditor';

function saveSelectionToRef(ref: React.MutableRefObject<Range | null>) {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) ref.current = sel.getRangeAt(0).cloneRange();
  else ref.current = null;
}

function restoreSelectionFromRef(ref: React.MutableRefObject<Range | null>, contentEl: HTMLDivElement | null) {
  if (!contentEl || !ref.current) return;
  const sel = window.getSelection();
  if (!sel) return;
  try {
    sel.removeAllRanges();
    sel.addRange(ref.current);
  } catch (_) {}
  ref.current = null;
}

export const useArticleEditor = (article?: HaravanArticle | null) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [content, setContent] = useState('');
  const [viewSource, setViewSource] = useState(false);

  useEffect(() => {
    if (article) {
      const htmlContent = article.body_html || '<p>Chưa có nội dung.</p>';
      setContent(htmlContent);
      if (contentRef.current) {
        contentRef.current.innerHTML = htmlContent;
      }
    } else if (contentRef.current) {
      contentRef.current.innerHTML = '<p>Đang tải...</p>';
    }
  }, [article]);

  const saveSelection = () => saveSelectionToRef(savedRangeRef);

  const formatDoc = (cmd: string, value: string | undefined = undefined, options?: FormatDocOptions) => {
    const el = contentRef.current ?? (document.querySelector('[data-content-editable-root]') as HTMLDivElement | null);
    if (!el) return;
    if (cmd === 'createLink' && value?.trim()) {
      insertLinkIntoEditor(el, value, savedRangeRef.current, handleInput, options?.target);
      savedRangeRef.current = null;
      return;
    }
    if (cmd === 'insertImage' && value?.trim()) {
      insertImageIntoEditor(el, value, savedRangeRef.current, handleInput, options?.alt);
      savedRangeRef.current = null;
      return;
    }
    if (cmd === 'insertTable') {
      el.focus();
      restoreSelectionFromRef(savedRangeRef, el);
      const [r, c] = (value || '3,3').split(',').map((n) => parseInt(n, 10) || 3);
      document.execCommand('insertHTML', false, buildTableHtml(r, c));
      handleInput();
      return;
    }
    if (cmd === 'foreColor' && value) {
      el.focus();
      restoreSelectionFromRef(savedRangeRef, el);
      document.execCommand('foreColor', false, value);
      handleInput();
      return;
    }
    el.focus();
    restoreSelectionFromRef(savedRangeRef, el);
    document.execCommand(cmd, false, value ?? undefined);
    handleInput();
  };

  const handleInput = () => {
    if (contentRef.current) setContent(contentRef.current.innerHTML);
  };

  const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const toggleViewSource = () => {
    if (viewSource && contentRef.current) {
      contentRef.current.innerHTML = content;
    }
    setViewSource(!viewSource);
  };

  const getArticleImage = () => {
    if (!article?.image?.src) return '';
    return article.image.src;
  };

  return {
    contentRef,
    content,
    setContent,
    viewSource,
    formatDoc,
    saveSelection,
    handleInput,
    handleSourceChange,
    toggleViewSource,
    getArticleImage,
  };
};
