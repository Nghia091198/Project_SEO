/**
 * Decides which sections need rewriting based on SEO issues.
 * Maps structured SEO sections (1-12, Google rule) to content kinds (title, meta, intro, heading, body).
 */

import type { ContentSection } from '../types';
import type { StructuredSeoSection } from '../../../types/seo';

const SEO_SECTION_TO_KIND: Record<number, string[]> = {
  1: ['intro', 'body'],       // Search Intent
  2: ['title', 'meta'],       // Title & Meta
  3: [],                      // URL
  4: ['heading'],             // Heading
  5: ['body', 'intro'],       // Content Quality
  6: ['intro', 'body', 'heading'], // Keyword
  7: ['body'],                // Internal Link
  8: ['body'],                // External Link
  9: [],                      // Media
  10: ['body'],               // Readability
  11: [],                     // Technical
  12: ['body'],               // Anti-spam
  13: [],                     // Image SEO & ALT (alt text — xử lý ngoài engine nếu cần)
};

/**
 * Returns which content sections should be rewritten given SEO issues.
 * Only sections that have at least one non-placeholder issue are considered.
 */
export function selectSectionsToRewrite(
  contentSections: ContentSection[],
  seoIssues: StructuredSeoSection[],
  maxSections: number
): ContentSection[] {
  const kindsToRewrite = new Set<string>();
  for (const seo of seoIssues) {
    const hasRealIssue = seo.issues.some((i) => !i.startsWith('(Chưa'));
    if (!hasRealIssue) continue;
    const kinds = SEO_SECTION_TO_KIND[seo.id];
    if (kinds) kinds.forEach((k) => kindsToRewrite.add(k));
  }

  const toRewrite = contentSections.filter((s) => kindsToRewrite.has(s.kind));
  return toRewrite.slice(0, maxSections);
}

/**
 * Attach related SEO section ids to each content section for instruction building.
 */
export function attachRelatedSeoIds(
  sections: ContentSection[],
  seoIssues: StructuredSeoSection[]
): ContentSection[] {
  return sections.map((sec) => {
    const related: number[] = [];
    for (const seo of seoIssues) {
      const kinds = SEO_SECTION_TO_KIND[seo.id];
      if (kinds && kinds.includes(sec.kind)) related.push(seo.id);
    }
    return { ...sec, relatedSeoSectionIds: related.length ? related : undefined };
  });
}
