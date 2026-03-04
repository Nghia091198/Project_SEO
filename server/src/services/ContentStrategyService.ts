/**
 * Content Strategy Service: suggestions only (no rewritten content).
 * Returns missing sections, headings, topic clusters, FAQ, internal linking opportunities.
 */
import type { IAIProvider } from '../ai/IAIProvider.js';
import type { StrategySuggestionsParams, StrategySuggestionsResult } from '../ai/types.js';
import type { ITokenUsageLogger } from './TokenUsageLogger.js';

export interface ContentStrategyServiceDeps {
  aiProvider: IAIProvider;
  tokenLogger: ITokenUsageLogger;
}

export class ContentStrategyService {
  constructor(private deps: ContentStrategyServiceDeps) {}

  async getSuggestions(
    params: StrategySuggestionsParams,
    context?: { userId?: string; jobId?: string }
  ): Promise<StrategySuggestionsResult> {
    const result = await this.deps.aiProvider.getStrategySuggestions(params);
    if (result.tokenUsage) {
      this.deps.tokenLogger.log({
        userId: context?.userId,
        jobId: context?.jobId,
        operation: 'strategy_suggestions',
        model: result.tokenUsage.model,
        promptTokens: result.tokenUsage.promptTokens,
        completionTokens: result.tokenUsage.completionTokens,
        totalTokens: result.tokenUsage.totalTokens,
      });
    }
    return result;
  }
}
