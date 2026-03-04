import { useState } from 'react';
import { generateSeoContent } from '../services/seoService';

interface UseAiSeoProps {
  productTitle: string;
  focusKeywords: string[];
  onContentUpdate: (newContent: string) => void;
}

/**
 * Hook for AI-powered SEO content generation
 * Uses seoService to generate SEO-optimized content
 */
export const useAiSeo = ({ productTitle, focusKeywords, onContentUpdate }: UseAiSeoProps) => {
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSeoDescription = async () => {
    setIsGeneratingDesc(true);
    setError(null);
    
    try {
      const newContent = await generateSeoContent(productTitle, focusKeywords);
      onContentUpdate(newContent);
    } catch (err: any) {
      setError(err.message || 'Failed to generate content');
      console.error('AI Generation Error:', err);
    } finally {
      setIsGeneratingDesc(false);
    }
  };

  return {
    isGeneratingDesc,
    error,
    generateSeoDescription
  };
};
