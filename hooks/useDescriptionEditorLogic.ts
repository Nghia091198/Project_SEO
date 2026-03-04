import React, { useState, useRef, useEffect, useMemo } from 'react';

export const useDescriptionEditorLogic = (product: any) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState('');
  const [viewSource, setViewSource] = useState(false);
  
  // --- AI Assistant State ---
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isGeneratingKeywords, setIsGeneratingKeywords] = useState(false);
  
  // Keyword State
  const [focusKeywords, setFocusKeywords] = useState<string[]>(['Premium', 'Haravan']);
  const [customKeywordInput, setCustomKeywordInput] = useState('');
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

  // --- Logic: Detected Keywords (Real-time analysis) ---
  const detectedKeywords = useMemo(() => {
      if (!content) return [];
      
      // 1. Strip HTML tags
      const plainText = content.replace(/<[^>]*>/g, ' ').toLowerCase();
      // 2. Tokenize (split by non-word characters)
      const words = plainText.split(/[\s,.!?;:()"]+/).filter(w => w.length > 3); // Filter short words
      
      // 3. Simple stop words filter (EN/VN mix for demo)
      const stopWords = new Set(['this', 'that', 'with', 'from', 'have', 'những', 'của', 'và', 'là', 'các', 'được', 'với', 'trong', 'cho']);
      const filteredWords = words.filter(w => !stopWords.has(w) && !/^\d+$/.test(w));

      // 4. Count frequency
      const counts: Record<string, number> = {};
      filteredWords.forEach(w => {
          counts[w] = (counts[w] || 0) + 1;
      });

      // 5. Sort by frequency and take top 10
      return Object.entries(counts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 15)
          .map(([word, count]) => ({ word, count }));
  }, [content]);

  // --- Helper Functions ---
  const getProductImage = () => {
    if (!product) return '';
    if (product.image && product.image.src) return product.image.src;
    if (Array.isArray(product.images) && product.images.length > 0) {
        return product.images[0].src || product.images[0];
    }
    return 'https://placehold.co/400x400/1a2026/white?text=No+Image';
  };

  const formatDoc = (cmd: string, value: string | undefined = undefined) => {
    document.execCommand(cmd, false, value);
    if (contentRef.current) {
        contentRef.current.focus();
        handleInput(); 
    }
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

  // --- Actions: Keywords ---
  const addFocusKeyword = (keyword: string) => {
      const trimmed = keyword.trim();
      if (trimmed && !focusKeywords.includes(trimmed)) {
          setFocusKeywords([...focusKeywords, trimmed]);
      }
      setCustomKeywordInput('');
  };

  const removeFocusKeyword = (keyword: string) => {
      setFocusKeywords(focusKeywords.filter(k => k !== keyword));
  };

  const generateKeywordSuggestions = () => {
      setIsGeneratingKeywords(true);
      setTimeout(() => {
          const suggestions = ['Cotton', 'Sustainable', 'Eco-friendly', 'Men Fashion', 'Summer Wear', 'Breathable'];
          // Filter out ones already in focus
          const newSuggestions = suggestions.filter(s => !focusKeywords.includes(s));
          setSuggestedKeywords(newSuggestions);
          setShowSuggestions(true);
          setIsGeneratingKeywords(false);
      }, 1000);
  };

  // --- Actions: Content Generation ---
  const generateSeoDescription = () => {
      setIsGeneratingDesc(true);
      setTimeout(() => {
          // Mock generation
          const newContent = `
            <h2>${product?.title || 'Product'}</h2>
            <p>Discover the <strong>${product?.title}</strong>, a perfect blend of style and functionality. Designed for modern needs, it incorporates ${focusKeywords.join(', ')} to deliver an exceptional experience.</p>
            <ul>
                <li>High-quality materials tailored for longevity.</li>
                <li>Optimized for daily usage with ergonomic design.</li>
            </ul>
          `;
          setContent(newContent);
          if (contentRef.current) contentRef.current.innerHTML = newContent;
          setIsGeneratingDesc(false);
      }, 1500);
  };

  return {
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
  };
};