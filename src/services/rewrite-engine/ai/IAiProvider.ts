/**
 * AI Provider interface for rewrite engine.
 * Enables swapping OpenAI, Anthropic, local models, or n8n webhook without changing engine logic.
 */

import type { SectionKind } from '../types';
import type { TokenUsage } from '../types';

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

export interface IRewriteAiProvider {
  rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult>;
}
