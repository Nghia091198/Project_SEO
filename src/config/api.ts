/**
 * API Configuration
 * 
 * Centralized configuration for all API endpoints and settings
 * Supports both n8n webhook and Haravan API
 */

export type DataSource = 'n8n' | 'haravan';

export const API_CONFIG = {
  // Data source type
  DEFAULT_DATA_SOURCE: 'n8n' as DataSource,
  
  // n8n webhook endpoint
  N8N_WEBHOOK_URL: 'https://c6606a3-n8n.prebuilt-app.bfcplatform.vn/webhook/cbde2a15-6e9d-4ff2-bf3d-d40dbe640825',

  /** Backend AI API (OpenAI rewrite + strategy). Set VITE_AI_API_URL or leave empty to use mock/n8n. */
  AI_API_BASE_URL: (typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, string> }).env?.VITE_AI_API_URL) || 'http://localhost:4000',

  // Haravan API (use proxy in dev to avoid CORS; proxy: /api/haravan -> https://apis.haravan.com)
  HARAVAN_API_BASE: '/api/haravan/com',
  HARAVAN_WEB_BASE: '/api/haravan/web',
  HARAVAN_PRODUCTS_ENDPOINT: '/products.json',
  HARAVAN_PRODUCT_ENDPOINT: '/products/{id}.json',
  HARAVAN_BLOGS_ENDPOINT: '/blogs.json',
  HARAVAN_ARTICLES_ENDPOINT: '/blogs/{blog_id}/articles.json',
  HARAVAN_ARTICLE_ENDPOINT: '/blogs/{blog_id}/articles/{article_id}.json',
  /** Trang nội dung (pages) - Web API */
  HARAVAN_PAGES_ENDPOINT: '/pages.json',
  HARAVAN_PAGE_ENDPOINT: '/pages/{page_id}.json',

  // API timeout settings
  TIMEOUT: 30000, // 30 seconds
  
  // Request headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
  
  // Haravan API headers (will include Authorization token)
  getHaravanHeaders: (accessToken: string) => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${(accessToken || '').trim()}`,
  }),

  /** Link to Haravan admin: product edit page */
  getHaravanAdminProductUrl: (storeDomain: string | undefined, productId: number): string => {
    const base = storeDomain?.trim()
      ? `https://${storeDomain.replace(/^https?:\/\//, '').split('/')[0]}`
      : 'https://admin.haravan.com';
    return `${base}/admin/products/${productId}`;
  },

  /** Link to Haravan admin: article edit page (web/blogs) */
  getHaravanAdminArticleUrl: (storeDomain: string | undefined, blogId: number, articleId: number): string => {
    const base = storeDomain?.trim()
      ? `https://${storeDomain.replace(/^https?:\/\//, '').split('/')[0]}`
      : 'https://admin.haravan.com';
    return `${base}/admin/blogs/${blogId}/articles/${articleId}`;
  },

  /** Link to Haravan admin: page edit (trang nội dung) */
  getHaravanAdminPageUrl: (storeDomain: string | undefined, pageId: number): string => {
    const base = storeDomain?.trim()
      ? `https://${storeDomain.replace(/^https?:\/\//, '').split('/')[0]}`
      : 'https://admin.haravan.com';
    return `${base}/admin/pages/${pageId}`;
  },
} as const;
