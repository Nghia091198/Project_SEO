/**
 * Assembles final output from section rewrite results and original content.
 * Preserves order and merges rewritten sections back into body HTML.
 */

import type { ContentSection } from '../types';
import type { SectionRewriteResult } from '../types';

export interface FormatInput {
  originalBodyHtml: string;
  originalTitle?: string;
  originalMeta?: string;
  sectionResults: SectionRewriteResult[];
  skippedSections: ContentSection[];
}

/**
 * Builds output: title, meta, bodyHtml.
 * For body: we have section results with kind intro/heading/body; reconstruct HTML.
 */
export function formatOutput(input: FormatInput): {
  title?: string;
  metaDescription?: string;
  bodyHtml: string;
} {
  const { originalBodyHtml, originalTitle, originalMeta, sectionResults, skippedSections } = input;
  const resultByIndex = new Map<number, SectionRewriteResult>();
  for (const r of sectionResults) {
    resultByIndex.set(r.section.index, r);
  }
  const skippedByIndex = new Map(skippedSections.map((s) => [s.index, s]));

  let title: string | undefined = originalTitle;
  let meta: string | undefined = originalMeta;
  const bodyParts: string[] = [];

  const allIndices = new Set([...resultByIndex.keys(), ...skippedByIndex.keys()]);
  const sortedIndices = Array.from(allIndices).sort((a, b) => a - b);

  for (const idx of sortedIndices) {
    const res = resultByIndex.get(idx);
    const skip = skippedByIndex.get(idx);
    const section = res?.section ?? skip;
    if (!section) continue;

    const content = res ? res.rewritten : section.original;
    if (section.kind === 'title') title = content;
    else if (section.kind === 'meta') meta = content;
    else bodyParts.push(content);
  }

  const bodyHtml = bodyParts.length > 0 ? bodyParts.join('\n') : originalBodyHtml;
  return { title, metaDescription: meta, bodyHtml };
}
