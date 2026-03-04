import { useState } from 'react';
import { SeoAnalysisResult } from '../types/seo';
import { analyzeSeoContent } from '../services/seoService';

export interface UseSeoAnalysisOptions {
  metaDesc?: string;
  urlSlug?: string;
  targetKeyword?: string;
  contentType?: 'product' | 'article' | 'page';
}

/**
 * Hook phân tích SEO: 13 mục (Google Search Essentials + Image SEO), chấm 0-10/mục, tổng 0-100, Đạt/Chưa đạt.
 */
export const useSeoAnalysis = (
  content: string,
  productTitle: string,
  options?: UseSeoAnalysisOptions
) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SeoAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeContent = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeSeoContent(content, productTitle, {
        metaDesc: options?.metaDesc,
        urlSlug: options?.urlSlug,
        targetKeyword: options?.targetKeyword,
        contentType: options?.contentType,
      });
      setAnalysisResult(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to analyze content');
      console.error('SEO Analysis Error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    isAnalyzing,
    analysisResult,
    error,
    analyzeContent,
  };
};