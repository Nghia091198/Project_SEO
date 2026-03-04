/**
 * Semantic similarity validation: reject rewrites that drift too far from original meaning.
 * Uses embedding provider (swappable) and cosine similarity.
 */

import type { IEmbeddingProvider } from '../embedding/IEmbeddingProvider';

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export interface SemanticValidatorConfig {
  similarityThreshold: number;
}

export class SemanticValidator {
  constructor(
    private embeddingProvider: IEmbeddingProvider,
    private config: SemanticValidatorConfig
  ) {}

  /**
   * Returns similarity in [0, 1]. If >= threshold, rewrite is safe.
   * For very short texts, mock embeddings may be noisy; consider min length.
   */
  async validate(original: string, rewritten: string): Promise<{ passed: boolean; similarity: number }> {
    const o = stripHtml(original).trim() || original;
    const r = stripHtml(rewritten).trim() || rewritten;
    if (o.length === 0 && r.length === 0) return { passed: true, similarity: 1 };
    if (o.length === 0 || r.length === 0) return { passed: false, similarity: 0 };

    const [vecO, vecR] = await Promise.all([this.embeddingProvider.embed(o), this.embeddingProvider.embed(r)]);
    const similarity = cosineSimilarity(vecO, vecR);
    const passed = similarity >= this.config.similarityThreshold;
    return { passed, similarity };
  }
}
