/**
 * Hook for SEO Controlled Rewrite: run section-based rewrite from analysis result.
 * Uses RewriteEngine (mock or n8n); applies rules: no new info, no factual change, semantic validation.
 */

import { useState, useCallback } from 'react';
import { API_CONFIG } from '../config/api';
import {
  createRewriteEngineWithMocks,
  createRewriteEngineWithN8n,
  createRewriteEngineWithOpenAI,
} from '../services/rewrite-engine';
import type { RewriteResult } from '../services/rewrite-engine';
import type { SeoAnalysisResult, StructuredSeoSection } from '../types/seo';

export interface UseRewriteEngineOptions {
  /** Target keyword for placement */
  targetKeyword?: string;
  /** Tone: professional | friendly | casual */
  toneOfVoice?: string;
  /** 0-100 max % content change */
  allowedRewritePercentage?: number;
  /** product | article | page */
  contentType?: 'product' | 'article' | 'page';
  /** Backend AI API base URL (OpenAI). If set, used before n8n/mock. */
  aiApiBaseUrl?: string;
  /** Optional n8n webhook URL; used if aiApiBaseUrl not set */
  rewriteWebhookUrl?: string;
  userId?: string;
  jobId?: string;
}

export function useRewriteEngine(
  content: string,
  title: string,
  metaDesc: string | undefined,
  analysis: SeoAnalysisResult | null,
  options?: UseRewriteEngineOptions
) {
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewriteResult, setRewriteResult] = useState<RewriteResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rewrite = useCallback(async (): Promise<RewriteResult | null> => {
    const seoIssues: StructuredSeoSection[] = analysis?.structured?.sections ?? (analysis?.issues?.length
      ? [
          { id: 1 as const, title: 'Search Intent', issues: analysis.issues, suggestions: analysis?.strategy?.improvements ?? [], score: 5 },
          { id: 2 as const, title: 'Title & Meta', issues: [], suggestions: [], score: 5 },
          { id: 4 as const, title: 'Heading', issues: [], suggestions: analysis?.strategy?.structureSuggestions ?? [], score: 5 },
          { id: 5 as const, title: 'Content Quality', issues: [], suggestions: [], score: 5 },
          { id: 6 as const, title: 'Keyword', issues: [], suggestions: [], score: 5 },
        ]
      : []);
    if (!seoIssues.length) {
      setError('Chạy phân tích SEO trước, sau đó bấm Cải thiện.');
      return null;
    }

    setIsRewriting(true);
    setError(null);
    setRewriteResult(null);
    try {
      const aiBase = options?.aiApiBaseUrl ?? (API_CONFIG as { AI_API_BASE_URL?: string }).AI_API_BASE_URL;
      const engine = aiBase
        ? createRewriteEngineWithOpenAI(aiBase, { userId: options?.userId, jobId: options?.jobId })
        : options?.rewriteWebhookUrl
          ? createRewriteEngineWithN8n(options.rewriteWebhookUrl)
          : createRewriteEngineWithMocks();
      const result = await engine.rewrite({
        originalContent: content,
        title: title || undefined,
        metaDescription: metaDesc || undefined,
        seoIssues,
        targetKeyword: options?.targetKeyword ?? title ?? '',
        toneOfVoice: options?.toneOfVoice,
        allowedRewritePercentage: options?.allowedRewritePercentage ?? 30,
        contentType: options?.contentType,
      });
      setRewriteResult(result);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi cải thiện nội dung';
      setError(msg);
      return null;
    } finally {
      setIsRewriting(false);
    }
  }, [content, title, metaDesc, analysis, options?.targetKeyword, options?.toneOfVoice, options?.allowedRewritePercentage, options?.contentType, options?.aiApiBaseUrl, options?.rewriteWebhookUrl, options?.userId, options?.jobId]);

  return {
    rewrite,
    isRewriting,
    rewriteResult,
    error,
  };
}
