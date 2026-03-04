/**
 * Rewrite Engine - Default config
 *
 * Tradeoffs:
 * - semanticSimilarityThreshold 0.9: strict meaning preservation; lower = more creative but riskier.
 * - maxRetriesPerSection 2: balances quality vs latency/cost.
 * - maxSectionsPerRun: prevents runaway cost in batch; tune per plan.
 */

import type { RewriteEngineConfig } from './types';

export const DEFAULT_REWRITE_ENGINE_CONFIG: RewriteEngineConfig = {
  semanticSimilarityThreshold: 0.9,
  maxRetriesPerSection: 2,
  maxSectionsPerRun: 20,
  maxSectionLengthChars: 4000,
};
