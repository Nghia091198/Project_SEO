/** Mức độ nghiêm trọng lỗi (theo rule Google) */
export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

/** Một mục trong báo cáo phân tích SEO (13 mục: Google Search Essentials + Helpful Content + Image SEO) */
export interface StructuredSeoSection {
  id: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
  title: string;
  /** Điểm mục 0-10 */
  score: number;
  issues: string[];
  suggestions: string[];
  /** Số liệu hiện tại (vd: "52 ký tự", "1.2%") */
  currentMetric?: string;
}

/** Kết quả phân tích theo cấu trúc 13 mục */
export interface StructuredSeoAnalysis {
  sections: StructuredSeoSection[];
  overallScore: number; // 0-100
  conclusion: 'pass' | 'fail'; // Đạt / Chưa đạt chuẩn Google
  timestamp: string;
  /** Lỗi ưu tiên theo mức độ (từ các mục) */
  errorsBySeverity?: PrioritizedIssue[];
}

/** Lỗi có mức độ ưu tiên (cho danh sách cần sửa) */
export interface PrioritizedIssue {
  severity: IssueSeverity;
  sectionId: number;
  sectionTitle: string;
  message: string;
}

export interface SeoAnalysisResult {
  overview: {
    score: number; // 0-100
    conclusion: 'pass' | 'fail';
    completeness: 'Short' | 'Medium' | 'Good';
    clarity: string;
    intentMatch: string;
  };
  /** Tất cả lỗi (flat) */
  issues: string[];
  /** Lỗi theo mức độ nghiêm trọng (ưu tiên sửa) */
  errorsBySeverity: PrioritizedIssue[];
  keywordsContext: {
    main: string[];
    potential: string[];
    missing: string[];
  };
  strategy: {
    improvements: string[];
    structureSuggestions: string[];
  };
  timestamp: string;
  /** Phân tích chi tiết 13 mục */
  structured?: StructuredSeoAnalysis;
}
