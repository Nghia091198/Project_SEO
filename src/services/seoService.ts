/**
 * SEO Service — Rule: Google Search Essentials + Helpful Content System.
 * 13 mục, chấm 0-10 từng mục, tổng 0-100, kết luận Đạt/Chưa đạt.
 */

import {
  SeoAnalysisResult,
  StructuredSeoAnalysis,
  StructuredSeoSection,
  PrioritizedIssue,
  IssueSeverity,
} from '../types/seo';
import {
  SEO_THRESHOLDS,
  SEO_COMPLETENESS,
  SEO_SCORE_WEIGHTS,
  SEO_PASS_SCORE,
  SEO_SECTION_NAMES,
} from '../constants/seo';

const TITLE_OPTIMAL = { min: 50, max: 60 };
const META_OPTIMAL = { min: 140, max: 160 };
const KEYWORD_DENSITY_OPTIMAL = { min: 0.8, max: 2.5 };
const PRODUCT_WORDS = { min: 300, max: 500 };
const ARTICLE_WORDS = { min: 800, max: 1500 };

export interface SeoAnalysisInput {
  title: string;
  metaDesc: string;
  urlSlug: string;
  content: string;
  targetKeyword: string;
  contentType?: 'product' | 'article' | 'page';
}

/** Chi tiết từng ảnh để chấm Image SEO (mục XIII) */
export interface ImageSeoDetail {
  alt: string;
  src: string;
  loading: string | null; // "lazy" | "eager" | null
  filename: string;
}

function getImageSeoDetails(html: string): ImageSeoDetail[] {
  const result: ImageSeoDetail[] = [];
  const imgRegex = /<img[^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = imgRegex.exec(html)) !== null) {
    const tag = m[0];
    const altMatch = tag.match(/alt\s*=\s*["']([^"']*)["']/i);
    const srcMatch = tag.match(/src\s*=\s*["']([^"']+)["']/i);
    const loadingMatch = tag.match(/loading\s*=\s*["']([^"']+)["']/i);
    const src = srcMatch ? srcMatch[1].trim() : '';
    const pathPart = src.split('?')[0];
    const filename = pathPart ? pathPart.replace(/.*\//, '').trim() || '(none)' : '(none)';
    result.push({
      alt: altMatch ? altMatch[1].trim() : '',
      src,
      loading: loadingMatch ? loadingMatch[1].trim().toLowerCase() : null,
      filename,
    });
  }
  return result;
}

export function parseContentForSeo(html: string): {
  wordCount: number;
  imageCount: number;
  altTexts: string;
  plainText: string;
} {
  const plain = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plain.split(/\s+/).filter((w) => w.length > 0).length;
  const details = getImageSeoDetails(html);
  const alts = details.map((d) => d.alt || '(trống)');
  return {
    wordCount,
    imageCount: details.length,
    altTexts: alts.length ? alts.map((a) => `"${a}"`).join(', ') : '(không có ảnh)',
    plainText: plain,
  };
}

function getHeadingCounts(html: string): {
  h1: number;
  h2: number;
  h3: number;
  headings: string[];
  headingTexts: string[];
} {
  const h1 = (html.match(/<h1[^>]*>/gi) || []).length;
  const h2 = (html.match(/<h2[^>]*>/gi) || []).length;
  const h3 = (html.match(/<h3[^>]*>/gi) || []).length;
  const headings: string[] = [];
  const headingTexts: string[] = [];
  const hTagRegex = /<h([1-6])[^>]*>([^<]*)</gi;
  let hm: RegExpExecArray | null;
  while ((hm = hTagRegex.exec(html)) !== null) {
    headings.push(`H${hm[1]}: ${hm[2].trim().slice(0, 50)}`);
    headingTexts.push(hm[2].trim().toLowerCase());
  }
  return { h1, h2, h3, headings, headingTexts };
}

function getLinkCounts(html: string): { internal: number; external: number } {
  const aRegex = /<a\s+[^>]*href\s*=\s*["']([^"']+)["']/gi;
  let internal = 0;
  let external = 0;
  let lm: RegExpExecArray | null;
  while ((lm = aRegex.exec(html)) !== null) {
    const href = lm[1].trim().toLowerCase();
    if (href.startsWith('http') && !href.includes('haravan') && !href.includes('myshopify'))
      external += 1;
    else internal += 1;
  }
  return { internal, external };
}

function keywordInText(
  keyword: string,
  text: string
): { count: number; inFirst100: boolean; inHeadings: boolean; inLast100: boolean } {
  if (!keyword || !text)
    return { count: 0, inFirst100: false, inHeadings: false, inLast100: false };
  const k = keyword.trim().toLowerCase();
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);
  const first100 = words.slice(0, 100).join(' ');
  const last100 = words.slice(-100).join(' ');
  const count = (lower.match(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || [])
    .length;
  return {
    count,
    inFirst100: first100.includes(k),
    inHeadings: false, // set by caller with headingTexts
    inLast100: last100.includes(k),
  };
}

/** Ước lượng readability: câu ngắn, đoạn, bullet */
function getReadabilityStats(plainText: string, html: string): {
  avgSentenceLength: number;
  avgParagraphLength: number;
  hasBulletList: boolean;
  sentenceCount: number;
} {
  const sentences = plainText.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const sentenceCount = sentences.length;
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const avgSentenceLength = sentenceCount > 0 ? wordCount / sentenceCount : 0;
  const paragraphs = plainText.split(/\n\n+/).filter((p) => p.trim().length > 0);
  const avgParagraphLength =
    paragraphs.length > 0
      ? paragraphs.reduce((sum, p) => sum + p.split(/\s+/).filter(Boolean).length, 0) /
        paragraphs.length
      : 0;
  const hasBulletList = /<ul[^>]*>|<\/ul>|<ol[^>]*>|<\/ol>/i.test(html);
  return { avgSentenceLength, avgParagraphLength, hasBulletList, sentenceCount };
}

/** Có dấu hiệu E-E-A-T / trải nghiệm (heuristic) */
function hasEeAtSignals(plainText: string): boolean {
  const lower = plainText.toLowerCase();
  const signals = [
    /chúng tôi\s+(đã|đang)/i,
    /theo\s+(kinh nghiệm|đánh giá)/i,
    /trong\s+thực tế/i,
    /từ\s+trải nghiệm/i,
    /theo\s+chúng tôi/i,
    /we\s+(have|recommend)/i,
    /in\s+our\s+experience/i,
  ];
  return signals.some((r) => r.test(lower));
}

/** Có FAQ (câu hỏi) trong nội dung */
function hasFaqSignals(plainText: string): boolean {
  return /\?/.test(plainText) || /là gì\?|như thế nào\?|tại sao\?|khi nào\?/i.test(plainText);
}

/** Chấm điểm 0-10 từ số lỗi (mỗi lỗi trừ, tối thiểu 0) */
function scoreFromIssues(issueCount: number, penaltyPerIssue: number = 2): number {
  return Math.max(0, Math.min(10, 10 - issueCount * penaltyPerIssue));
}

export function getStructuredSeoAnalysis(input: SeoAnalysisInput): StructuredSeoAnalysis {
  const { title, metaDesc, urlSlug, content, targetKeyword, contentType = 'product' } = input;
  const { wordCount, imageCount, altTexts, plainText } = parseContentForSeo(content);
  const { h1, h2, h3, headings, headingTexts } = getHeadingCounts(content);
  const { internal: internalLinks, external: externalLinks } = getLinkCounts(content);
  const kw = keywordInText(targetKeyword || title, plainText);
  kw.inHeadings = headingTexts.some((t) => t.includes((targetKeyword || title).trim().toLowerCase()));
  const keywordDensity =
    wordCount > 0 && (targetKeyword || title)
      ? (kw.count / wordCount) * 100
      : 0;
  const titleLen = title.length;
  const metaLen = (metaDesc || '').trim().length;
  const wordTarget =
    contentType === 'article' || contentType === 'page' ? ARTICLE_WORDS : PRODUCT_WORDS;
  const readability = getReadabilityStats(plainText, content);
  const hasEeAt = hasEeAtSignals(plainText);
  const hasFaq = hasFaqSignals(plainText);
  const kwForCheck = (targetKeyword || title).trim();
  const emptyAlts = (altTexts.match(/\(trống\)/g) || []).length;
  const altContainsKw =
    imageCount > 0 &&
    kwForCheck &&
    altTexts.toLowerCase().includes(kwForCheck.toLowerCase());

  const sections: StructuredSeoSection[] = [];
  const allPrioritized: PrioritizedIssue[] = [];

  function pushIssue(
    id: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13,
    severity: IssueSeverity,
    message: string
  ) {
    allPrioritized.push({
      severity,
      sectionId: id,
      sectionTitle: SEO_SECTION_NAMES[id],
      message,
    });
  }

  // ——— 1. Search Intent Match ———
  const intentIssues: string[] = [];
  if (!kwForCheck) intentIssues.push('Chưa có từ khóa mục tiêu — không đánh giá được intent.');
  if (wordCount < 100 && kwForCheck)
    intentIssues.push('Nội dung quá ngắn, khó đáp ứng trọn vẹn mục đích tìm kiếm.');
  if (kwForCheck && !kw.inFirst100)
    intentIssues.push('Từ khóa chính chưa xuất hiện sớm — có thể không match intent.');
  const s1Score = scoreFromIssues(intentIssues.length);
  sections.push({
    id: 1,
    title: SEO_SECTION_NAMES[1],
    score: s1Score,
    issues: intentIssues,
    suggestions: [
      'Đảm bảo nội dung giải quyết đúng câu hỏi/mục đích tìm kiếm của từ khóa.',
      'Đưa từ khóa vào 100 từ đầu, tránh nội dung lan man.',
    ],
    currentMetric: kwForCheck ? `${wordCount} từ, từ khóa trong 100 từ đầu: ${kw.inFirst100 ? 'Có' : 'Chưa'}` : undefined,
  });
  intentIssues.forEach((m) => pushIssue(1, intentIssues.length === 1 && !kwForCheck ? 'critical' : 'high', m));

  // ——— 2. Title & Meta ———
  const titleMetaIssues: string[] = [];
  if (!title) titleMetaIssues.push('Thiếu tiêu đề.');
  else {
    if (kwForCheck && !title.toLowerCase().includes(kwForCheck.toLowerCase()))
      titleMetaIssues.push(`Title không chứa từ khóa chính "${kwForCheck}".`);
    if (titleLen < TITLE_OPTIMAL.min)
      titleMetaIssues.push(`Title ${titleLen} ký tự (tối ưu 50–60). Quá ngắn.`);
    else if (titleLen > TITLE_OPTIMAL.max)
      titleMetaIssues.push(`Title ${titleLen} ký tự — có thể bị cắt trên SERP.`);
  }
  if (!metaDesc || metaDesc === '[Chưa có]')
    titleMetaIssues.push('Chưa có meta description.');
  else {
    if (metaLen < META_OPTIMAL.min)
      titleMetaIssues.push(`Meta ${metaLen} ký tự (tối ưu 140–160). Quá ngắn.`);
    else if (metaLen > META_OPTIMAL.max)
      titleMetaIssues.push(`Meta ${metaLen} ký tự — có thể bị cắt.`);
    if (!/mua|đặt|xem|khám phá|liên hệ|tìm hiểu/i.test(metaDesc))
      titleMetaIssues.push('Meta chưa có CTA (Mua ngay, Xem thêm...).');
  }
  const s2Score = scoreFromIssues(titleMetaIssues.length);
  sections.push({
    id: 2,
    title: SEO_SECTION_NAMES[2],
    score: s2Score,
    issues: titleMetaIssues,
    suggestions: [
      'Title 50–60 ký tự, chứa từ khóa, có thể thêm CTR hook (số, năm, "Hướng dẫn").',
      'Meta 140–160 ký tự, từ khóa + CTA.',
    ],
    currentMetric: `Title: ${titleLen} ký tự · Meta: ${metaDesc && metaDesc !== '[Chưa có]' ? metaLen + ' ký tự' : 'Chưa có'}`,
  });
  titleMetaIssues.forEach((m) => pushIssue(2, !title || !metaDesc || metaDesc === '[Chưa có]' ? 'critical' : 'high', m));

  // ——— 3. URL ———
  const urlIssues: string[] = [];
  if (!urlSlug || urlSlug === '[Chưa có]')
    urlIssues.push('Chưa có slug/URL.');
  else {
    if (/[^a-z0-9\-]/.test(urlSlug))
      urlIssues.push('Slug chứa ký tự đặc biệt. Nên chỉ a-z, 0-9, gạch ngang.');
    if (urlSlug.length > 60) urlIssues.push('Slug quá dài.');
    if (kwForCheck && !urlSlug.toLowerCase().includes(kwForCheck.toLowerCase().replace(/\s+/g, '-')))
      urlIssues.push('Slug nên chứa từ khóa khi có thể.');
  }
  const s3Score = scoreFromIssues(urlIssues.length);
  sections.push({
    id: 3,
    title: SEO_SECTION_NAMES[3],
    score: s3Score,
    issues: urlIssues,
    suggestions: ['URL ngắn gọn, chứa từ khóa, không ký tự thừa.'],
    currentMetric: urlSlug && urlSlug !== '[Chưa có]' ? `${urlSlug.length} ký tự` : undefined,
  });
  urlIssues.forEach((m) => pushIssue(3, !urlSlug || urlSlug === '[Chưa có]' ? 'high' : 'medium', m));

  // ——— 4. Heading Structure ———
  const headIssues: string[] = [];
  if (h1 === 0)
    headIssues.push('Không có H1. Nên có đúng 1 H1 chứa từ khóa.');
  else if (h1 > 1)
    headIssues.push(`Có ${h1} H1. Chỉ nên 1 H1.`);
  if (wordCount > 150 && h2 === 0)
    headIssues.push('Nên có H2/H3 phân cấp logic.');
  if (kwForCheck && !kw.inHeadings)
    headIssues.push('Heading chưa chứa từ khóa phụ/chính.');
  const s4Score = scoreFromIssues(headIssues.length);
  sections.push({
    id: 4,
    title: SEO_SECTION_NAMES[4],
    score: s4Score,
    issues: headIssues,
    suggestions: [
      '1 H1 duy nhất, H2/H3 phân cấp. Heading nên chứa từ khóa khi phù hợp.',
    ],
    currentMetric: headings.length ? `H1: ${h1}, H2: ${h2}, H3: ${h3}` : 'Chưa có heading',
  });
  headIssues.forEach((m) => pushIssue(4, h1 === 0 ? 'critical' : 'high', m));

  // ——— 5. Content Quality (Helpful Content / E-E-A-T) ———
  const qualityIssues: string[] = [];
  if (wordCount < wordTarget.min)
    qualityIssues.push(
      `Nội dung ${wordCount} từ (đề xuất ${contentType === 'article' || contentType === 'page' ? '800–1500' : '300–500'}). Quá ngắn.`
    );
  if (wordCount > 100 && !hasEeAt)
    qualityIssues.push('Thiếu dấu hiệu E-E-A-T (kinh nghiệm, đánh giá thực tế).');
  if (wordCount > 300 && !hasFaq)
    qualityIssues.push('Có thể bổ sung FAQ / câu hỏi thường gặp.');
  const s5Score = scoreFromIssues(qualityIssues.length);
  sections.push({
    id: 5,
    title: SEO_SECTION_NAMES[5],
    score: s5Score,
    issues: qualityIssues,
    suggestions: [
      'Nội dung chuyên sâu, có ví dụ/dữ liệu. Thể hiện E-E-A-T (trải nghiệm, chuyên môn).',
      'Thêm FAQ nếu phù hợp.',
    ],
    currentMetric: `${wordCount} từ · E-E-A-T: ${hasEeAt ? 'Có' : 'Chưa'} · FAQ: ${hasFaq ? 'Có' : 'Chưa'}`,
  });
  qualityIssues.forEach((m) =>
    pushIssue(5, wordCount < wordTarget.min ? 'critical' : 'medium', m)
  );

  // ——— 6. Keyword Optimization ———
  const kwIssues: string[] = [];
  if (!kwForCheck)
    kwIssues.push('Chưa có từ khóa mục tiêu.');
  else {
    if (keywordDensity < KEYWORD_DENSITY_OPTIMAL.min && wordCount > 0)
      kwIssues.push(`Mật độ ~${keywordDensity.toFixed(1)}% (tối ưu 0.8–2.5%).`);
    if (keywordDensity > KEYWORD_DENSITY_OPTIMAL.max)
      kwIssues.push('Mật độ cao — tránh nhồi nhét.');
    if (!kw.inFirst100 && wordCount >= 100)
      kwIssues.push('Từ khóa chưa trong 100 từ đầu.');
    if (!kw.inHeadings && headingTexts.length > 0)
      kwIssues.push('Từ khóa chưa xuất hiện trong H2/H3.');
    if (wordCount > 200 && !kw.inLast100)
      kwIssues.push('Nên nhắc từ khóa ở kết bài.');
  }
  const s6Score = scoreFromIssues(kwIssues.length);
  sections.push({
    id: 6,
    title: SEO_SECTION_NAMES[6],
    score: s6Score,
    issues: kwIssues,
    suggestions: [
      'Từ khóa trong H1, 100 từ đầu, H2/H3, kết bài. Mật độ tự nhiên, bổ sung LSI.',
    ],
    currentMetric: wordCount > 0 ? `Mật độ ~${keywordDensity.toFixed(1)}%` : undefined,
  });
  kwIssues.forEach((m) => pushIssue(6, !kwForCheck ? 'critical' : 'high', m));

  // ——— 7. Internal Link ———
  const intLinkIssues: string[] = [];
  if (internalLinks === 0)
    intLinkIssues.push('Không có link nội bộ. Nên thêm 1–2 link liên quan, anchor text tự nhiên.');
  const s7Score = internalLinks === 0 ? 0 : internalLinks === 1 ? 5 : Math.min(10, 5 + internalLinks);
  sections.push({
    id: 7,
    title: SEO_SECTION_NAMES[7],
    score: Math.min(10, s7Score),
    issues: intLinkIssues,
    suggestions: ['Thêm liên kết nội bộ liên quan, anchor text tự nhiên.'],
    currentMetric: `Nội bộ: ${internalLinks}`,
  });
  intLinkIssues.forEach((m) => pushIssue(7, 'medium', m));

  // ——— 8. External Link ———
  const extLinkIssues: string[] = [];
  if (externalLinks === 0)
    extLinkIssues.push('Không có trích dẫn nguồn ngoài. Cân nhắc link tới nguồn uy tín.');
  const s8Score = externalLinks === 0 ? 0 : externalLinks === 1 ? 6 : Math.min(10, 6 + externalLinks);
  sections.push({
    id: 8,
    title: SEO_SECTION_NAMES[8],
    score: Math.min(10, s8Score),
    issues: extLinkIssues,
    suggestions: ['Trích dẫn nguồn uy tín (Wikipedia, trang chính hãng). Dofollow/nofollow hợp lý.'],
    currentMetric: `Ngoài: ${externalLinks}`,
  });
  extLinkIssues.forEach((m) => pushIssue(8, externalLinks === 0 ? 'medium' : 'low', m));

  // ——— 9. Media Optimization ———
  const imgIssues: string[] = [];
  if (imageCount === 0)
    imgIssues.push('Không có ảnh. Nên có ít nhất 1 ảnh với alt chứa từ khóa.');
  else {
    if (emptyAlts > 0) imgIssues.push(`${emptyAlts}/${imageCount} ảnh thiếu alt.`);
    if (!altContainsKw && kwForCheck)
      imgIssues.push('Alt chưa chứa từ khóa khi phù hợp.');
  }
  const s9Score = imageCount === 0 ? 0 : scoreFromIssues(imgIssues.length);
  sections.push({
    id: 9,
    title: SEO_SECTION_NAMES[9],
    score: Math.min(10, s9Score),
    issues: imgIssues,
    suggestions: ['Có ảnh, alt mô tả và chứa từ khóa. Tối ưu dung lượng.'],
    currentMetric: `${imageCount} ảnh · Alt từ khóa: ${altContainsKw ? 'Có' : 'Chưa'}`,
  });
  imgIssues.forEach((m) => pushIssue(9, imageCount === 0 ? 'high' : 'medium', m));

  // ——— 10. Readability ———
  const readIssues: string[] = [];
  if (readability.avgSentenceLength > 25 && readability.sentenceCount > 5)
    readIssues.push('Câu dài — nên rút gọn (dưới ~20 từ/câu).');
  if (readability.avgParagraphLength > 80)
    readIssues.push('Đoạn quá dài — nên tách hoặc bullet.');
  if (wordCount > 150 && !readability.hasBulletList)
    readIssues.push('Có thể thêm bullet list để dễ đọc.');
  const s10Score = scoreFromIssues(readIssues.length, 2);
  sections.push({
    id: 10,
    title: SEO_SECTION_NAMES[10],
    score: s10Score,
    issues: readIssues,
    suggestions: ['Câu ngắn, đoạn không quá dài, dùng bullet khi phù hợp.'],
    currentMetric: `~${Math.round(readability.avgSentenceLength)} từ/câu · Bullet: ${readability.hasBulletList ? 'Có' : 'Chưa'}`,
  });
  readIssues.forEach((m) => pushIssue(10, 'medium', m));

  // ——— 11. Technical Basic ———
  const techIssues: string[] = [];
  techIssues.push('Schema/canonical/indexable cần kiểm tra trên trang thực tế (Haravan).');
  const s11Score = 6; // N/A client-side → điểm trung bình
  sections.push({
    id: 11,
    title: SEO_SECTION_NAMES[11],
    score: s11Score,
    issues: techIssues,
    suggestions: ['Thêm schema phù hợp (Article/FAQ/Product). Kiểm tra canonical, indexable.'],
    currentMetric: 'Kiểm tra trên trang live',
  });
  pushIssue(11, 'low', techIssues[0]);

  // ——— 12. Anti-spam Check ———
  const spamIssues: string[] = [];
  const shortSentences = plainText.split(/[.!?]+/).filter((s) => s.trim().split(/\s+/).length < 4).length;
  if (readability.sentenceCount > 10 && shortSentences / readability.sentenceCount > 0.5)
    spamIssues.push('Tỷ lệ câu quá ngắn cao — kiểm tra chất lượng.');
  const s12Score = scoreFromIssues(spamIssues.length, 3);
  sections.push({
    id: 12,
    title: SEO_SECTION_NAMES[12],
    score: s12Score,
    issues: spamIssues,
    suggestions: ['Tránh nội dung AI rác, duplicate, clickbait sai sự thật.'],
    currentMetric: spamIssues.length ? 'Cần kiểm tra' : 'Ổn',
  });
  spamIssues.forEach((m) => pushIssue(12, 'high', m));

  // ——— 13. Image SEO & ALT Optimization (XIII) ———
  const imageDetails = getImageSeoDetails(content);
  const imgSeoIssues: string[] = [];
  const minImagesForLongContent = (contentType === 'article' || contentType === 'page') ? 2 : 1;
  if (imageDetails.length === 0)
    imgSeoIssues.push('Không có hình ảnh minh họa. Nên thêm ít nhất 1 ảnh.');
  else if (wordCount > 400 && imageDetails.length < minImagesForLongContent)
    imgSeoIssues.push(`Nội dung dài (${wordCount} từ) nhưng chỉ có ${imageDetails.length} ảnh — nên thêm ảnh minh họa.`);

  const altsWithContent = imageDetails.filter((d) => d.alt && d.alt.length >= 5 && !/^(image|img|photo|picture|ảnh|hình)$/i.test(d.alt.trim()));
  if (imageDetails.length > 0 && altsWithContent.length < imageDetails.length)
    imgSeoIssues.push(`${imageDetails.length - altsWithContent.length}/${imageDetails.length} ảnh thiếu ALT mô tả đúng nội dung (hoặc ALT quá ngắn/chung chung).`);

  if (imageDetails.length > 0 && kwForCheck && !altContainsKw)
    imgSeoIssues.push('ALT chưa chứa từ khóa tự nhiên. Nên thêm từ khóa vào ALT khi phù hợp.');

  const badFilenames = imageDetails.filter((d) => {
    const f = d.filename.toLowerCase();
    if (f === '(none)' || !f) return true;
    const hasLongRandom = /[0-9a-f]{20,}/i.test(f) || /\b[0-9a-f]{8}-[0-9a-f]{4}-/i.test(f);
    const hasReadableWord = /[a-zàáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]{3,}/i.test(f.replace(/\.[a-z]+$/i, ''));
    return hasLongRandom && !hasReadableWord;
  });
  if (badFilenames.length > 0)
    imgSeoIssues.push(`${badFilenames.length} ảnh có tên file chưa tối ưu (nên dùng tên mô tả, tránh chuỗi random).`);

  const withoutLazy = imageDetails.filter((d) => d.loading !== 'lazy');
  if (imageDetails.length > 1 && withoutLazy.length > 0)
    imgSeoIssues.push(`${withoutLazy.length} ảnh chưa có loading="lazy" — nên bật lazy load cho ảnh dưới fold.`);

  const s13Score = imageDetails.length === 0 ? 0 : scoreFromIssues(imgSeoIssues.length, 1.5);
  const imgSeoMetric = imageDetails.length > 0
    ? `${imageDetails.length} ảnh · ALT đủ: ${altsWithContent.length} · Lazy: ${imageDetails.length - withoutLazy.length}/${imageDetails.length}`
    : '0 ảnh';
  sections.push({
    id: 13,
    title: SEO_SECTION_NAMES[13],
    score: imageDetails.length === 0 ? 0 : Math.max(0, Math.min(10, s13Score)),
    issues: imgSeoIssues,
    suggestions: [
      'Có đủ ảnh minh họa. ALT mô tả đúng nội dung, chứa từ khóa tự nhiên.',
      'Tên file ảnh mô tả (vd: san-pham-abc.jpg), tránh tên random.',
      'Dung lượng ảnh tối ưu (nén, WebP). Thêm loading="lazy" cho ảnh dưới fold.',
      'Có schema ImageObject nếu cần. Ảnh phải liên quan nội dung.',
    ],
    currentMetric: imgSeoMetric,
  });
  imgSeoIssues.forEach((m) => {
    const sev: IssueSeverity = imageDetails.length === 0 ? 'high' : 'medium';
    pushIssue(13, sev, m);
  });

  // ——— Tổng điểm 0-100 và kết luận ———
  const totalWeight = (Object.values(SEO_SCORE_WEIGHTS) as number[]).reduce((a, b) => a + b, 0);
  const weightedSum = sections.reduce(
    (sum, s) => sum + s.score * (SEO_SCORE_WEIGHTS[s.id] ?? 0),
    0
  );
  const overallScore = Math.max(0, Math.min(100, Math.round((weightedSum / totalWeight) * 10)));
  const conclusion = overallScore >= SEO_PASS_SCORE ? 'pass' : 'fail';

  const errorsBySeverity = allPrioritized.sort((a, b) => {
    const order: Record<IssueSeverity, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    return order[a.severity] - order[b.severity];
  });

  return {
    sections,
    overallScore,
    conclusion,
    timestamp: new Date().toISOString(),
    errorsBySeverity,
  };
}

function structuredToOverview(
  structured: StructuredSeoAnalysis,
  wordCount: number
): Pick<SeoAnalysisResult, 'overview' | 'strategy' | 'keywordsContext'> {
  let completeness: 'Short' | 'Medium' | 'Good' = SEO_COMPLETENESS.SHORT;
  if (wordCount > SEO_THRESHOLDS.GOOD_CONTENT) completeness = SEO_COMPLETENESS.GOOD;
  else if (wordCount > SEO_THRESHOLDS.MEDIUM_CONTENT) completeness = SEO_COMPLETENESS.MEDIUM;

  const allIssues = structured.sections.flatMap((s) => s.issues);
  const allSuggestions = structured.sections.flatMap((s) => s.suggestions);
  const headingSection = structured.sections.find((s) => s.id === 4);

  return {
    overview: {
      score: structured.overallScore,
      conclusion: structured.conclusion,
      completeness,
      clarity:
        allIssues.length > 0
          ? `Phát hiện ${allIssues.length} điểm cần cải thiện.`
          : 'Nội dung ổn, có thể tinh chỉnh thêm.',
      intentMatch:
        structured.conclusion === 'pass'
          ? 'Phù hợp chuẩn Google Search Essentials khi áp dụng gợi ý.'
          : 'Cần cải thiện theo gợi ý để đạt chuẩn Google.',
    },
    strategy: {
      improvements: allSuggestions.slice(0, 8),
      structureSuggestions: headingSection?.suggestions ?? [],
    },
    keywordsContext: {
      main: [],
      potential: [],
      missing: allIssues.filter((i) => i.includes('từ khóa') || i.includes('keyword')).slice(0, 3),
    },
  };
}

export async function analyzeSeoContent(
  content: string,
  productTitle: string,
  options?: {
    metaDesc?: string;
    urlSlug?: string;
    targetKeyword?: string;
    contentType?: 'product' | 'article' | 'page';
  }
): Promise<SeoAnalysisResult> {
  await new Promise((resolve) => setTimeout(resolve, SEO_THRESHOLDS.ANALYSIS_DELAY_MS));

  const metaDesc =
    (options?.metaDesc ?? '').trim() ||
    content.replace(/<[^>]*>/g, ' ').trim().slice(0, 160) ||
    '[Chưa có]';
  const urlSlug = (options?.urlSlug ?? '').trim() || '[Chưa có]';
  const targetKeyword = (options?.targetKeyword ?? productTitle).trim() || '[Chưa có]';

  const { wordCount } = parseContentForSeo(content);
  const structured = getStructuredSeoAnalysis({
    title: productTitle,
    metaDesc,
    urlSlug,
    content,
    targetKeyword: targetKeyword === '[Chưa có]' ? productTitle : targetKeyword,
    contentType: options?.contentType,
  });

  const { overview, strategy, keywordsContext } = structuredToOverview(structured, wordCount);
  const allIssues = structured.sections.flatMap((s) => s.issues);

  return {
    overview,
    issues: allIssues,
    errorsBySeverity: structured.errorsBySeverity ?? [],
    keywordsContext,
    strategy,
    timestamp: structured.timestamp,
    structured: {
      sections: structured.sections,
      overallScore: structured.overallScore,
      conclusion: structured.conclusion,
      timestamp: structured.timestamp,
      errorsBySeverity: structured.errorsBySeverity,
    },
  };
}

export async function generateSeoContent(
  productTitle: string,
  focusKeywords: string[]
): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, SEO_THRESHOLDS.ANALYSIS_DELAY_MS));
  return `
    <h2>${productTitle || 'Product'}</h2>
    <p>Discover the <strong>${productTitle}</strong>, a perfect blend of style and functionality. Designed for modern needs, it incorporates ${focusKeywords.join(', ')} to deliver an exceptional experience.</p>
    <ul>
        <li>High-quality materials tailored for longevity.</li>
        <li>Optimized for daily usage with ergonomic design.</li>
    </ul>
  `;
}
