/**
 * Rewrites a single section via AI provider, then validates with SemanticValidator.
 * Retries up to maxRetries on validation failure.
 */

import type { ContentSection } from '../types';
import type { SectionRewriteResult } from '../types';
import type { IRewriteAiProvider } from '../ai/IAiProvider';
import type { SemanticValidator } from '../validation/SemanticValidator';
import { REWRITE_CONSTRAINTS, REWRITE_SECTION_INSTRUCTIONS } from '../constants';
import type { StructuredSeoSection } from '../../../types/seo';

function getInstructions(sectionKind: ContentSection['kind'], relatedSeo: StructuredSeoSection[]): string[] {
  const lines: string[] = [REWRITE_SECTION_INSTRUCTIONS[sectionKind] ?? 'Cải thiện rõ ràng và SEO. Không thêm ý mới.'];
  for (const seo of relatedSeo) {
    for (const s of seo.suggestions.slice(0, 2)) {
      if (s && !lines.includes(s)) lines.push(s);
    }
  }
  return lines;
}

export interface SectionRewriterDeps {
  ai: IRewriteAiProvider;
  validator: SemanticValidator;
  maxRetries: number;
  similarityThreshold: number;
  maxSectionLength: number;
}

export async function rewriteOneSection(
  deps: SectionRewriterDeps,
  section: ContentSection,
  context: {
    targetKeyword: string;
    toneOfVoice?: string;
    seoIssues: StructuredSeoSection[];
  }
): Promise<SectionRewriteResult> {
  const { ai, validator, maxRetries, maxSectionLength } = deps;
  const original = section.original.length > maxSectionLength
    ? section.original.slice(0, maxSectionLength) + '...'
    : section.original;
  const relatedSeo = (section.relatedSeoSectionIds ?? [])
    .map((id) => context.seoIssues.find((s) => s.id === id))
    .filter(Boolean) as StructuredSeoSection[];
  const instructions = getInstructions(section.kind, relatedSeo);

  let lastResult: SectionRewriteResult | null = null;
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    const { text: rewritten, tokenUsage } = await ai.rewriteSection({
      sectionKind: section.kind,
      original,
      instructions,
      targetKeyword: context.targetKeyword,
      toneOfVoice: context.toneOfVoice,
      constraints: [...REWRITE_CONSTRAINTS],
    });

    const plainOriginal = section.plainText ?? section.original.replace(/<[^>]*>/g, ' ').trim();
    const plainRewritten = rewritten.replace(/<[^>]*>/g, ' ').trim();
    const { passed, similarity } = await validator.validate(plainOriginal, plainRewritten);

    lastResult = {
      section,
      rewritten,
      validated: passed,
      similarityScore: similarity,
      attemptCount: attempt,
      flagged: !passed && attempt > maxRetries,
      tokenUsage,
    };

    if (passed) return lastResult;
  }
  return lastResult!;
}
