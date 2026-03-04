/**
 * AI Provider abstraction. Enables plugging OpenAI, Anthropic, or local LLM without changing services.
 */
import type { RewriteSectionParams, RewriteSectionResult } from './types.js';
import type { StrategySuggestionsParams, StrategySuggestionsResult } from './types.js';

export interface IAIProvider {
  /** Controlled rewrite: one section at a time, rules applied. */
  rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult>;

  /** Strategic content suggestions only (no rewritten text). */
  getStrategySuggestions(params: StrategySuggestionsParams): Promise<StrategySuggestionsResult>;
}
