/**
 * Embedding provider for semantic similarity validation.
 * Swap OpenAI, Cohere, or local model without changing SemanticValidator.
 */

export interface IEmbeddingProvider {
  /** Single text → vector (e.g. 1536-dim for OpenAI) */
  embed(text: string): Promise<number[]>;
  /** Optional: batch for rate limit efficiency */
  embedBatch?(texts: string[]): Promise<number[][]>;
}
