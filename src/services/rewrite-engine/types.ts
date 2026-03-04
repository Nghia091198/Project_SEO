/**
 * SEO Controlled Rewrite Engine - Type definitions
 *
 * Designed for:
 * - Multi-tenant SaaS (userId, jobId for logging/cost)
 * - Pluggable AI + embedding providers
 * - Section-based rewrite (title, meta, intro, headings, body) with semantic safety
 */

import type { StructuredSeoSection } from '../../types/seo';

/** Section types for targeted rewrite (each handled separately to avoid full-article drift) */
export type SectionKind = 'title' | 'meta' | 'intro' | 'heading' | 'body';

export interface ContentSection {
  kind: SectionKind;
  /** Original text/HTML for this section */
  original: string;
  /** Index or id for ordering (e.g. heading order, block index) */
  index: number;
  /** Optional: which SEO section (1-8) suggests changes here */
  relatedSeoSectionIds?: number[];
  /** Plain text for similarity check (strip HTML) */
  plainText?: string;
}

/** Input to the rewrite engine: matches backend/API contract */
export interface RewriteRequest {
  /** Original full content (HTML for body; plain for title/meta) */
  originalContent: string;
  /** Current title (if any) */
  title?: string;
  /** Current meta description (if any) */
  metaDescription?: string;
  /** Structured SEO issues from analyzer (13 sections with issues + suggestions) */
  seoIssues: StructuredSeoSection[];
  /** Target keyword for placement/clarity */
  targetKeyword: string;
  /** Tone: professional, friendly, casual, etc. */
  toneOfVoice?: string;
  /** 0-100: max % of content that may be changed (safety cap) */
  allowedRewritePercentage: number;
  /** Optional: user/job id for logging and cost control */
  userId?: string;
  jobId?: string;
  /** Content type affects intro/body length hints */
  contentType?: 'product' | 'article' | 'page';
}

/** Result of rewriting a single section (with validation) */
export interface SectionRewriteResult {
  section: ContentSection;
  rewritten: string;
  validated: boolean;
  similarityScore?: number;
  attemptCount: number;
  flagged?: boolean;
  tokenUsage?: TokenUsage;
}

/** Full rewrite result: versioned, with history and token usage for SaaS */
export interface RewriteResult {
  success: boolean;
  /** Assembled output: title, meta, full body HTML */
  output: {
    title?: string;
    metaDescription?: string;
    bodyHtml: string;
  };
  /** Per-section results for audit */
  sectionResults: SectionRewriteResult[];
  /** Sections that were skipped (no issue or unchanged) */
  skippedSections: ContentSection[];
  /** Token usage for billing/cost control */
  tokenUsage?: TokenUsage;
  /** If validation failed and we returned flagged content */
  flagged?: boolean;
  /** Version for history (e.g. v1, v2) */
  version: number;
  timestamp: string;
  jobId?: string;
  error?: string;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  /** Optional: provider-specific (e.g. model name) */
  model?: string;
}

/** Logger for rewrite history + token usage (inject storage/API later) */
export interface IRewriteLogger {
  logRewrite?(params: {
    userId?: string;
    jobId?: string;
    request: RewriteRequest;
    result: RewriteResult;
    durationMs: number;
  }): void | Promise<void>;
  logTokenUsage?(usage: TokenUsage, context?: { userId?: string; jobId?: string }): void | Promise<void>;
}

/** Engine config: thresholds and limits (multi-tenant safe) */
export interface RewriteEngineConfig {
  /** Min cosine similarity to accept rewrite (0.9 = strict) */
  semanticSimilarityThreshold: number;
  /** Max retries per section when validation fails */
  maxRetriesPerSection: number;
  /** Max total sections to rewrite in one run (cost control) */
  maxSectionsPerRun: number;
  /** Max length per section sent to AI (token limit) */
  maxSectionLengthChars: number;
}
