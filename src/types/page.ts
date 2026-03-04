/**
 * Haravan Page (trang nội dung) - Web API
 * Static pages: Giới thiệu, Liên hệ, FAQ, etc.
 */

export interface HaravanPage {
  id: number;
  title: string;
  handle?: string;
  body_html?: string;
  author?: string;
  created_at?: string;
  updated_at?: string;
  published_at?: string | null;
  published?: boolean;
  template_suffix?: string | null;
  admin_graphql_api_id?: string;
  /** Set after running SEO analysis in editor */
  seo_score?: string;
  status?: 'Optimized' | 'Pending' | 'High Priority' | 'None';
}
