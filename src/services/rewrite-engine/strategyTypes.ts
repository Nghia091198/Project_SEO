/**
 * Strategic Content Suggestion mode - response shape.
 * Returned separately from rewritten content (backend POST /api/ai/strategy).
 */
export interface StrategicSuggestions {
  missingSections: string[];
  suggestedHeadings: string[];
  topicClusters: string[];
  faqSuggestions: string[];
  internalLinkingOpportunities: string[];
}

export interface StrategyApiResponse {
  strategic_suggestions: StrategicSuggestions;
  token_usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    model?: string;
  };
}
