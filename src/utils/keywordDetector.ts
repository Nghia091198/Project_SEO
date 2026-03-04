import { DetectedKeyword } from "../types/product";

export const detectKeywords = (content: string): DetectedKeyword[] => {
  if (!content) return [];

  // 1. Strip HTML tags
  const plainText = content.replace(/<[^>]*>/g, ' ').toLowerCase();
  
  // 2. Tokenize (split by non-word characters)
  const words = plainText.split(/[\s,.!?;:()"]+/).filter(w => w.length > 3); 
  
  // 3. Simple stop words filter
  const stopWords = new Set(['this', 'that', 'with', 'from', 'have', 'những', 'của', 'và', 'là', 'các', 'được', 'với', 'trong', 'cho', 'features']);
  const filteredWords = words.filter(w => !stopWords.has(w) && !/^\d+$/.test(w));

  // 4. Count frequency
  const counts: Record<string, number> = {};
  filteredWords.forEach(w => {
      counts[w] = (counts[w] || 0) + 1;
  });

  // 5. Sort by frequency and take top 15
  return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15)
      .map(([word, count]) => ({ word, count }));
};
