/**
 * Mock embedding: returns fixed unit vector so cosine similarity between any two texts = 1.
 * Use when no real embedding API; validation always passes (semantic check disabled in dev).
 */

import type { IEmbeddingProvider } from './IEmbeddingProvider';

const MOCK_VECTOR = new Array(8).fill(1 / Math.sqrt(8));

export class MockEmbeddingProvider implements IEmbeddingProvider {
  async embed(_text: string): Promise<number[]> {
    return [...MOCK_VECTOR];
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return texts.map(() => [...MOCK_VECTOR]);
  }
}
