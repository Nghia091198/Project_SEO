/**
 * Rewrite Service: orchestrates section-based rewrite via AI provider.
 * Does not rewrite entire article; only selected sections (title, meta, intro, heading, body).
 * Validation/retry is handled inside the provider; this layer delegates and logs.
 */
import type { IAIProvider } from '../ai/IAIProvider.js';
import type { RewriteSectionParams, RewriteSectionResult } from '../ai/types.js';
import type { ITokenUsageLogger } from './TokenUsageLogger.js';

export interface RewriteServiceDeps {
  aiProvider: IAIProvider;
  tokenLogger: ITokenUsageLogger;
}

export class RewriteService {
  constructor(private deps: RewriteServiceDeps) {}

  /**
   * Rewrite a single section. Used by the frontend rewrite engine (which does section detection and assembly).
   */
  async rewriteSection(
    params: RewriteSectionParams,
    context?: { userId?: string; jobId?: string }
  ): Promise<RewriteSectionResult> {
    const result = await this.deps.aiProvider.rewriteSection(params);
    if (result.tokenUsage) {
      this.deps.tokenLogger.log({
        userId: context?.userId,
        jobId: context?.jobId,
        operation: 'rewrite_section',
        model: result.tokenUsage.model,
        promptTokens: result.tokenUsage.promptTokens,
        completionTokens: result.tokenUsage.completionTokens,
        totalTokens: result.tokenUsage.totalTokens,
      });
    }
    return result;
  }
}
