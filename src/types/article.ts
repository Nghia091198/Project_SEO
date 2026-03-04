/**
 * Haravan Article & Blog types (web API)
 */

export interface HaravanBlog {
  id: number;
  title?: string;
  handle?: string;
  updated_at?: string;
  commentable?: string;
  feedburner?: string;
  feedburner_location?: string;
  created_at?: string;
  template_suffix?: string | null;
  tags?: string;
  admin_graphql_api_id?: string;
}

export interface HaravanArticle {
  id: number;
  title: string;
  handle?: string;
  body_html?: string;
  author?: string;
  blog_id: number;
  created_at?: string;
  updated_at?: string;
  published_at?: string | null;
  published?: boolean;
  summary_html?: string | null;
  template_suffix?: string | null;
  tags?: string;
  user_id?: number;
  image?: { src?: string } | null;
  admin_graphql_api_id?: string;
  /** Set after running SEO analysis in editor */
  seo_score?: string;
  status?: 'Optimized' | 'Pending' | 'High Priority' | 'None';
}
