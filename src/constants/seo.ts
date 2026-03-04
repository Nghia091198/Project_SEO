/**
 * SEO Analysis Constants
 * Rule: Google Search Essentials + Helpful Content + Image SEO — 13 mục, chấm 0-10/mục, tổng 0-100.
 */

export const SEO_THRESHOLDS = {
  SHORT_CONTENT: 50,
  MEDIUM_CONTENT: 150,
  GOOD_CONTENT: 300,
  ANALYSIS_DELAY_MS: 2000,
  AI_GENERATION_DELAY_MS: 1500,
} as const;

export const SEO_COMPLETENESS = {
  SHORT: 'Short',
  MEDIUM: 'Medium',
  GOOD: 'Good',
} as const;

/** Ngưỡng điểm tổng để kết luận Đạt chuẩn Google (0-100) */
export const SEO_PASS_SCORE = 70;

/** Tên 13 mục theo rule */
export const SEO_SECTION_NAMES: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13, string> = {
  1: 'Search Intent Match',
  2: 'Title & Meta',
  3: 'URL',
  4: 'Heading Structure',
  5: 'Content Quality (Helpful Content)',
  6: 'Keyword Optimization',
  7: 'Internal Link',
  8: 'External Link',
  9: 'Media Optimization',
  10: 'Readability',
  11: 'Technical Basic',
  12: 'Anti-spam Check',
  13: 'Image SEO & ALT Optimization',
};

/** Trọng số từng mục (1-13) cho điểm tổng. Mỗi mục chấm 0-10; tổng có trọng số rồi scale 0-100. */
export const SEO_SCORE_WEIGHTS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13, number> = {
  1: 11,  // Search Intent
  2: 11,  // Title & Meta
  3: 4,   // URL
  4: 9,   // Heading
  5: 13,  // Content Quality
  6: 11,  // Keyword
  7: 5,   // Internal Link
  8: 5,   // External Link
  9: 6,   // Media
  10: 7,  // Readability
  11: 4,  // Technical
  12: 4,  // Anti-spam
  13: 10, // Image SEO & ALT
};

export type CompletenessType = typeof SEO_COMPLETENESS[keyof typeof SEO_COMPLETENESS];
