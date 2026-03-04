/**
 * Mock AI provider: returns slightly cleaned/original text for dev and tests.
 * No network; no token cost. Use when no real AI is configured.
 */

import type { IRewriteAiProvider } from './IAiProvider';
import type { RewriteSectionParams, RewriteSectionResult } from './IAiProvider';

export class MockAiProvider implements IRewriteAiProvider {
  async rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult> {
    const { original, targetKeyword, sectionKind } = params;
    // Simulate minimal "rewrite": trim and ensure keyword appears once if missing (for demo)
    let text = original.trim();
    const kw = targetKeyword.trim();
    if (kw && sectionKind !== 'title' && sectionKind !== 'meta' && text.length < 500) {
      const lower = text.toLowerCase();
      if (!lower.includes(kw.toLowerCase())) {
        text = text + (text.endsWith('.') ? ' ' : '. ') + kw + '.';
      }
    }
    if (sectionKind === 'title' && text.length > 60) text = text.slice(0, 57) + '...';
    if (sectionKind === 'meta' && text.length > 160) text = text.slice(0, 157) + '...';
    return {
      text,
      tokenUsage: { promptTokens: 100, completionTokens: 50, totalTokens: 150, model: 'mock' },
    };
  }
}
