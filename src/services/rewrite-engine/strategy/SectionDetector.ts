/**
 * Detects sections in content: title, meta, intro, headings, body blocks.
 * Used so we rewrite only affected sections (not full article blindly).
 */

import type { ContentSection } from '../types';

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Splits HTML body into: intro (first block), then blocks by heading + following content.
 * Does not change title/meta; those are passed separately in RewriteRequest.
 */
export function detectBodySections(html: string): Pick<ContentSection, 'kind' | 'original' | 'index' | 'plainText'>[] {
  const sections: Pick<ContentSection, 'kind' | 'original' | 'index' | 'plainText'>[] = [];
  if (!html || !html.trim()) return sections;

  const introMatch = html.match(/^(\s*<(?:p|div)[^>]*>[\s\S]*?<\/\s*(?:p|div)\s*>)/i);
  let rest = html;
  let index = 0;
  if (introMatch) {
    const intro = introMatch[1];
    rest = html.slice(intro.length);
    sections.push({
      kind: 'intro',
      original: intro,
      index: index++,
      plainText: stripHtml(intro).slice(0, 500),
    });
  }

  const headingBlockRegex = /<(h[1-6])[^>]*>([\s\S]*?)<\/\s*\1\s*>([\s\S]*?)(?=<h[1-6]|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = headingBlockRegex.exec(rest)) !== null) {
    const tag = m[1].toLowerCase();
    const headingContent = m[2].trim();
    const afterHeading = m[3].trim();
    sections.push({
      kind: 'heading',
      original: `<${tag}>${headingContent}</${tag}>`,
      index: index++,
      plainText: headingContent.slice(0, 200),
    });
    if (afterHeading.length > 20) {
      sections.push({
        kind: 'body',
        original: afterHeading,
        index: index++,
        plainText: stripHtml(afterHeading).slice(0, 1000),
      });
    }
  }

  if (sections.length === 0) {
    sections.push({
      kind: 'body',
      original: html,
      index: 0,
      plainText: stripHtml(html).slice(0, 1000),
    });
  }
  return sections;
}

/**
 * Builds full list of sections from request: title, meta, then body sections.
 */
export function detectAllSections(params: {
  title?: string;
  metaDescription?: string;
  bodyHtml: string;
}): ContentSection[] {
  const { title, metaDescription, bodyHtml } = params;
  const out: ContentSection[] = [];
  let index = 0;
  if (title != null && title.trim()) {
    out.push({
      kind: 'title',
      original: title.trim(),
      index: index++,
      plainText: title.trim(),
    });
  }
  if (metaDescription != null && metaDescription.trim()) {
    out.push({
      kind: 'meta',
      original: metaDescription.trim(),
      index: index++,
      plainText: metaDescription.trim(),
    });
  }
  const bodySections = detectBodySections(bodyHtml);
  for (const s of bodySections) {
    out.push({
      ...s,
      index: index++,
    } as ContentSection);
  }
  return out;
}
