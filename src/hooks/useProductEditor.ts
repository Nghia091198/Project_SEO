import React, { useState, useRef, useEffect } from 'react';
import { HaravanProduct } from '../types/product';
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

export const useProductEditor = (product?: HaravanProduct) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [content, setContent] = useState('');
  const [viewSource, setViewSource] = useState(false);

  // Sync product content to editable div
  useEffect(() => {
    if (product) {
      const htmlContent = product.body_html || '<p>No description content available.</p>';
      setContent(htmlContent);
      if (contentRef.current) {
        contentRef.current.innerHTML = htmlContent;
      }
    } else {
        if (contentRef.current) contentRef.current.innerHTML = '<p>Waiting for data...</p>';
    }
  }, [product]);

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
      if (contentRef.current) {
          setContent(contentRef.current.innerHTML);
      }
  };
  
  const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setContent(e.target.value);
  };

  const toggleViewSource = () => {
      if (viewSource) {
          if (contentRef.current) {
              contentRef.current.innerHTML = content;
          }
      }
      setViewSource(!viewSource);
  };

  const getProductImage = () => {
    if (!product) return '';
    if (product.image && typeof product.image === 'object' && product.image.src) return product.image.src;
    if (Array.isArray(product.images) && product.images.length > 0) {
        const firstImg = product.images[0];
        return typeof firstImg === 'string' ? firstImg : firstImg.src;
    }
    return 'https://placehold.co/400x400/1a2026/white?text=No+Image';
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
    getProductImage
  };
};