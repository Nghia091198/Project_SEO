/**
 * Token usage logger for multi-tenant SaaS.
 * Logs input/output tokens, associates with user_id, stores cost estimation.
 * Prepared for future billing and quota control.
 */
import type { TokenUsage } from '../ai/types.js';

export interface TokenLogEntry {
  userId?: string;
  jobId?: string;
  operation: 'rewrite_section' | 'strategy_suggestions';
  model?: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  /** Cost estimate in USD (e.g. gpt-4o-mini ~$0.15/1M input, $0.60/1M output) */
  estimatedCostUsd?: number;
  timestamp: string;
}

/** Rough cost per 1K tokens (USD) for common models - update as needed */
const COST_PER_1K: Record<string, { input: number; output: number }> = {
  'gpt-4o-mini': { input: 0.00015, output: 0.0006 },
  'gpt-4o': { input: 0.0025, output: 0.01 },
  'gpt-4-turbo': { input: 0.01, output: 0.03 },
  'gpt-3.5-turbo': { input: 0.0005, output: 0.0015 },
};

function estimateCost(usage: TokenUsage): number {
  const cost = COST_PER_1K[usage.model ?? 'gpt-4o-mini'] ?? COST_PER_1K['gpt-4o-mini'];
  return (
    (usage.promptTokens / 1000) * cost.input +
    (usage.completionTokens / 1000) * cost.output
  );
}

export interface ITokenUsageLogger {
  log(entry: Omit<TokenLogEntry, 'timestamp'>): void | Promise<void>;
}

/** In-memory logger; replace with DB/queue for production. */
export class TokenUsageLogger implements ITokenUsageLogger {
  private store: TokenLogEntry[] = [];

  log(entry: Omit<TokenLogEntry, 'timestamp'>): void {
    const full: TokenLogEntry = {
      ...entry,
      estimatedCostUsd: entry.promptTokens + entry.completionTokens > 0
        ? estimateCost({
            promptTokens: entry.promptTokens,
            completionTokens: entry.completionTokens,
            totalTokens: entry.totalTokens,
            model: entry.model,
          })
        : undefined,
      timestamp: new Date().toISOString(),
    };
    this.store.push(full);
    if (process.env.NODE_ENV !== 'test') {
      console.info('[TokenUsage]', JSON.stringify({
        userId: full.userId,
        operation: full.operation,
        totalTokens: full.totalTokens,
        estimatedCostUsd: full.estimatedCostUsd,
      }));
    }
  }

  /** For testing / admin: get recent entries. In production, query DB. */
  getRecent(limit = 100): TokenLogEntry[] {
    return this.store.slice(-limit);
  }
}

export const tokenUsageLogger = new TokenUsageLogger();
