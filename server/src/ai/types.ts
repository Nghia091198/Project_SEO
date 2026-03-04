/**
 * Shared AI layer types. Kept independent of OpenAI SDK for future Anthropic/local swap.
 */

export type SectionKind = 'title' | 'meta' | 'intro' | 'heading' | 'body';

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model?: string;
}

export interface RewriteSectionParams {
  sectionKind: SectionKind;
  original: string;
  instructions: string[];
  targetKeyword: string;
  toneOfVoice?: string;
  constraints: string[];
}

export interface RewriteSectionResult {
  text: string;
  tokenUsage?: TokenUsage;
}

export interface StrategySuggestionsParams {
  content: string;
  title?: string;
  seoIssues: Array<{ id: number; title: string; issues: string[]; suggestions: string[] }>;
  targetKeyword: string;
  contentType?: 'product' | 'article';
}

export interface StrategicSuggestions {
  missingSections: string[];
  suggestedHeadings: string[];
  topicClusters: string[];
  faqSuggestions: string[];
  internalLinkingOpportunities: string[];
}

export interface StrategySuggestionsResult {
  suggestions: StrategicSuggestions;
  tokenUsage?: TokenUsage;
}
