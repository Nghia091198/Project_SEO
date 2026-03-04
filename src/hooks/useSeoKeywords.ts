import { useState, useMemo } from 'react';
import { detectKeywords } from '../utils/keywordDetector';

export const useSeoKeywords = (content: string) => {
  const [focusKeywords, setFocusKeywords] = useState<string[]>(['Premium', 'Haravan']);
  const [customKeywordInput, setCustomKeywordInput] = useState('');
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  const [isGeneratingKeywords, setIsGeneratingKeywords] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Real-time analysis using utility
  const detectedKeywords = useMemo(() => detectKeywords(content), [content]);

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
          const newSuggestions = suggestions.filter(s => !focusKeywords.includes(s));
          setSuggestedKeywords(newSuggestions);
          setShowSuggestions(true);
          setIsGeneratingKeywords(false);
      }, 1000);
  };

  return {
    focusKeywords,
    customKeywordInput,
    setCustomKeywordInput,
    suggestedKeywords,
    isGeneratingKeywords,
    showSuggestions,
    detectedKeywords,
    addFocusKeyword,
    removeFocusKeyword,
    generateKeywordSuggestions
  };
};
