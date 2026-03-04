/**
 * SEO Controlled Rewrite Engine - Public API
 *
 * Usage:
 *   const engine = createRewriteEngine({ aiProvider, embeddingProvider, logger, config });
 *   const result = await engine.rewrite(request);
 *
 * For Haravan (no backend): use MockAiProvider + MockEmbeddingProvider.
 * For production: inject N8nAiProvider and real EmbeddingProvider; set config and logger.
 */

export { RewriteEngine, type RewriteEngineDeps } from './RewriteEngine';
export { DEFAULT_REWRITE_ENGINE_CONFIG } from './config';
export type {
  RewriteRequest,
  RewriteResult,
  SectionRewriteResult,
  ContentSection,
  SectionKind,
  RewriteEngineConfig,
  IRewriteLogger,
  TokenUsage,
} from './types';
export type { IRewriteAiProvider } from './ai/IAiProvider';
export type { IEmbeddingProvider } from './embedding/IEmbeddingProvider';
export { MockAiProvider } from './ai/MockAiProvider';
export { N8nAiProvider } from './ai/N8nAiProvider';
export { ApiAiProvider } from './ai/ApiAiProvider';
export { MockEmbeddingProvider } from './embedding/MockEmbeddingProvider';
export { SemanticValidator } from './validation/SemanticValidator';

import { RewriteEngine } from './RewriteEngine';
import { MockAiProvider } from './ai/MockAiProvider';
import { N8nAiProvider } from './ai/N8nAiProvider';
import { ApiAiProvider } from './ai/ApiAiProvider';
import { MockEmbeddingProvider } from './embedding/MockEmbeddingProvider';
import type { RewriteEngineDeps } from './RewriteEngine';

/**
 * Creates engine with mock providers (no API keys). Good for dev and Haravan-only flow.
 */
export function createRewriteEngineWithMocks(config?: RewriteEngineDeps['config']): RewriteEngine {
  return new RewriteEngine({
    aiProvider: new MockAiProvider(),
    embeddingProvider: new MockEmbeddingProvider(),
    logger: undefined,
    config,
  });
}

/**
 * Creates engine with backend OpenAI API (server with OpenAI provider). Preferred for production.
 */
export function createRewriteEngineWithOpenAI(
  baseUrl: string,
  opts?: { userId?: string; jobId?: string; embeddingProvider?: RewriteEngineDeps['embeddingProvider']; config?: RewriteEngineDeps['config'] }
): RewriteEngine {
  return new RewriteEngine({
    aiProvider: new ApiAiProvider({ baseUrl, userId: opts?.userId, jobId: opts?.jobId }),
    embeddingProvider: opts?.embeddingProvider ?? new MockEmbeddingProvider(),
    logger: undefined,
    config: opts?.config,
  });
}

/**
 * Creates engine with n8n webhook for AI. Embedding remains mock unless you inject real one.
 */
export function createRewriteEngineWithN8n(
  webhookUrl: string,
  opts?: { embeddingProvider?: RewriteEngineDeps['embeddingProvider']; config?: RewriteEngineDeps['config'] }
): RewriteEngine {
  return new RewriteEngine({
    aiProvider: new N8nAiProvider({ webhookUrl }),
    embeddingProvider: opts?.embeddingProvider ?? new MockEmbeddingProvider(),
    logger: undefined,
    config: opts?.config,
  });
}
