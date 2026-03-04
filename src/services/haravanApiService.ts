/**
 * Haravan API Service
 * 
 * Handles API calls directly to Haravan API using access token
 */

import { HaravanProduct } from '../types/product';
import { HaravanBlog, HaravanArticle } from '../types/article';
import { HaravanPage } from '../types/page';
import { API_CONFIG } from '../config/api';

export interface HaravanApiConfig {
  accessToken: string;
  storeDomain?: string; // Optional: if different from default
}

export interface FetchProductsResponse {
  products: HaravanProduct[];
  error?: string;
}

export interface FetchProductResponse {
  product: HaravanProduct | null;
  error?: string;
}

/**
 * Fetch all products from Haravan API
 */
export const fetchHaravanProducts = async (
  config: HaravanApiConfig
): Promise<FetchProductsResponse> => {
  try {
    const baseUrl = config.storeDomain 
      ? `https://${config.storeDomain}/com`
      : API_CONFIG.HARAVAN_API_BASE;
    
    const url = `${baseUrl}${API_CONFIG.HARAVAN_PRODUCTS_ENDPOINT}`;
    
    console.log('Fetching products from Haravan API:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Haravan API Error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    
    // Haravan API returns: { products: [...] }
    let products: HaravanProduct[] = [];
    
    if (data.products && Array.isArray(data.products)) {
      products = data.products.map((item: any) => {
        // Map Haravan product format to our HaravanProduct interface
        return {
          id: item.id,
          title: item.title || item.name || 'Untitled Product',
          handle: item.handle || item.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || '',
          body_html: item.body_html || item.description || '',
          images: Array.isArray(item.images) 
            ? item.images.map((img: any) => ({ 
                src: img.src || img.url || '' 
              }))
            : [],
          variants: Array.isArray(item.variants)
            ? item.variants.map((v: any) => ({
                id: v.id,
                sku: v.sku || '',
                price: v.price || '0',
                inventory_quantity: v.inventory_quantity || 0,
              }))
            : [],
          updated_at: item.updated_at || item.updated_at || new Date().toISOString(),
          seo_score: 'N/A',
          status: 'Pending',
          // Keep original data for reference
          ...item,
        };
      });
    } else if (Array.isArray(data)) {
      // Fallback: if API returns array directly
      products = data.map((item: any) => ({
        id: item.id,
        title: item.title || 'Untitled Product',
        handle: item.handle || '',
        body_html: item.body_html || '',
        images: Array.isArray(item.images) ? item.images.map((img: any) => ({ src: img.src || '' })) : [],
        variants: [],
        updated_at: item.updated_at || new Date().toISOString(),
        seo_score: 'N/A',
        status: 'Pending',
        ...item,
      }));
    }

    return { products };
  } catch (error: any) {
    console.error("Fetch Haravan Products Error:", error);
    return { 
      products: [], 
      error: `Failed to load products from Haravan: ${error.message}` 
    };
  }
};

/**
 * Fetch a specific product by ID from Haravan API
 */
export const fetchHaravanProductById = async (
  config: HaravanApiConfig,
  productId: number
): Promise<FetchProductResponse> => {
  try {
    const baseUrl = config.storeDomain 
      ? `https://${config.storeDomain}/com`
      : API_CONFIG.HARAVAN_API_BASE;
    
    const url = `${baseUrl}${API_CONFIG.HARAVAN_PRODUCT_ENDPOINT.replace('{id}', String(productId))}`;
    
    console.log('Fetching product from Haravan API:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Haravan API Error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    
    // Haravan API returns: { product: {...} }
    let product: HaravanProduct | null = null;
    
    if (data.product) {
      const item = data.product;
      product = {
        id: item.id,
        title: item.title || item.name || 'Untitled Product',
        handle: item.handle || '',
        body_html: item.body_html || item.description || '',
        images: Array.isArray(item.images) 
          ? item.images.map((img: any) => ({ 
              src: img.src || img.url || '' 
            }))
          : [],
        variants: Array.isArray(item.variants)
          ? item.variants.map((v: any) => ({
              id: v.id,
              sku: v.sku || '',
              price: v.price || '0',
              inventory_quantity: v.inventory_quantity || 0,
            }))
          : [],
        updated_at: item.updated_at || new Date().toISOString(),
        seo_score: 'N/A',
        status: 'Pending',
        ...item,
      };
    }

    if (product) {
      return { product };
    } else {
      return { 
        product: null, 
        error: 'Product not found in Haravan API response' 
      };
    }
  } catch (error: any) {
    console.error("Fetch Haravan Product Error:", error);
    return { 
      product: null, 
      error: `Failed to load product from Haravan: ${error.message}` 
    };
  }
};

/** Payload for updating a product (only send fields you want to update) */
export interface UpdateProductPayload {
  title?: string;
  body_html?: string;
  [key: string]: any;
}

export interface UpdateProductResponse {
  product: HaravanProduct | null;
  error?: string;
}

/** Upload image to Haravan product (appears in product images / Files). Returns the image URL. */
export const uploadHaravanProductImage = async (
  config: HaravanApiConfig,
  productId: number,
  file: File
): Promise<{ src: string } | { error: string }> => {
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.replace(/^data:[^;]+;base64,/, '');
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Đọc file thất bại'));
      reader.readAsDataURL(file);
    });

    const baseUrl = config.storeDomain
      ? `https://${config.storeDomain}/com`
      : API_CONFIG.HARAVAN_API_BASE;
    const url = `${baseUrl}/products/${productId}/images.json`;

    const body = {
      image: {
        attachment: base64,
        filename: file.name || 'image',
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan (${response.status}): ${err || response.statusText}`);
    }

    const data = await response.json();
    const src = data?.image?.src;
    if (!src) return { error: 'Không nhận được URL ảnh từ Haravan' };
    return { src };
  } catch (e: any) {
    console.error('Upload Haravan product image:', e);
    return { error: e?.message || 'Upload ảnh thất bại' };
  }
};

/**
 * Update a product on Haravan (PUT). Used to push edited content back to store.
 */
export const updateHaravanProduct = async (
  config: HaravanApiConfig,
  productId: number,
  payload: UpdateProductPayload
): Promise<UpdateProductResponse> => {
  try {
    const baseUrl = config.storeDomain
      ? `https://${config.storeDomain}/com`
      : API_CONFIG.HARAVAN_API_BASE;
    const url = `${baseUrl}${API_CONFIG.HARAVAN_PRODUCT_ENDPOINT.replace('{id}', String(productId))}`;

    const body = { product: { id: productId, ...payload } };

    const response = await fetch(url, {
      method: 'PUT',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Haravan API Error (${response.status}): ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const raw = data?.product;
    if (!raw) return { product: null, error: 'Invalid response from Haravan' };

    const product: HaravanProduct = {
      id: raw.id,
      title: raw.title || raw.name || 'Untitled Product',
      handle: raw.handle || '',
      body_html: raw.body_html || raw.description || '',
      images: Array.isArray(raw.images) ? raw.images.map((img: any) => ({ src: img.src || img.url || '' })) : [],
      variants: Array.isArray(raw.variants) ? raw.variants.map((v: any) => ({
        id: v.id, sku: v.sku || '', price: v.price || '0', inventory_quantity: v.inventory_quantity || 0,
      })) : [],
      updated_at: raw.updated_at || new Date().toISOString(),
      ...raw,
    };
    return { product };
  } catch (error: any) {
    console.error('Update Haravan Product Error:', error);
    return { product: null, error: error.message };
  }
};

// --- Articles (Web API) ---

export interface FetchBlogsResponse {
  blogs: HaravanBlog[];
  error?: string;
}

export interface FetchArticlesResponse {
  articles: HaravanArticle[];
  error?: string;
}

function getHaravanWebBase(config: HaravanApiConfig): string {
  return config.storeDomain
    ? `https://${config.storeDomain.replace(/^https?:\/\//, '').split('/')[0]}/web`
    : API_CONFIG.HARAVAN_WEB_BASE;
}

/**
 * Fetch all blogs from Haravan Web API
 */
export const fetchHaravanBlogs = async (
  config: HaravanApiConfig
): Promise<FetchBlogsResponse> => {
  try {
    const baseUrl = getHaravanWebBase(config);
    const url = `${baseUrl}${API_CONFIG.HARAVAN_BLOGS_ENDPOINT}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan API (${response.status}): ${err || response.statusText}`);
    }
    const data = await response.json();
    const blogs: HaravanBlog[] = Array.isArray(data?.blogs) ? data.blogs : [];
    return { blogs };
  } catch (error: any) {
    console.error('Fetch Haravan Blogs Error:', error);
    return { blogs: [], error: error.message };
  }
};

/**
 * Fetch articles of a blog from Haravan Web API
 */
export const fetchHaravanArticles = async (
  config: HaravanApiConfig,
  blogId: number
): Promise<FetchArticlesResponse> => {
  try {
    const baseUrl = getHaravanWebBase(config);
    const path = API_CONFIG.HARAVAN_ARTICLES_ENDPOINT.replace('{blog_id}', String(blogId));
    const url = `${baseUrl}${path}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan API (${response.status}): ${err || response.statusText}`);
    }
    const data = await response.json();
    const raw = data?.articles;
    const articles: HaravanArticle[] = Array.isArray(raw)
      ? raw.map((item: any) => ({
          id: item.id,
          title: item.title ?? 'Untitled',
          handle: item.handle,
          body_html: item.body_html,
          author: item.author,
          blog_id: item.blog_id ?? blogId,
          created_at: item.created_at,
          updated_at: item.updated_at,
          published_at: item.published_at,
          published: item.published,
          summary_html: item.summary_html,
          template_suffix: item.template_suffix,
          tags: item.tags,
          user_id: item.user_id,
          image: item.image,
          ...item,
        }))
      : [];
    return { articles };
  } catch (error: any) {
    console.error('Fetch Haravan Articles Error:', error);
    return { articles: [], error: error.message };
  }
};

/** Payload for updating an article */
export interface UpdateArticlePayload {
  title?: string;
  body_html?: string;
  author?: string;
  published?: boolean;
  [key: string]: any;
}

export interface UpdateArticleResponse {
  article: HaravanArticle | null;
  error?: string;
}

/**
 * Update an article on Haravan (PUT). Push edited content back to store.
 */
export const updateHaravanArticle = async (
  config: HaravanApiConfig,
  blogId: number,
  articleId: number,
  payload: UpdateArticlePayload
): Promise<UpdateArticleResponse> => {
  try {
    const baseUrl = getHaravanWebBase(config);
    const path = API_CONFIG.HARAVAN_ARTICLE_ENDPOINT
      .replace('{blog_id}', String(blogId))
      .replace('{article_id}', String(articleId));
    const url = `${baseUrl}${path}`;
    const body = { article: { id: articleId, ...payload } };

    const response = await fetch(url, {
      method: 'PUT',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan API (${response.status}): ${err || response.statusText}`);
    }

    const data = await response.json();
    const raw = data?.article;
    if (!raw) return { article: null, error: 'Invalid response from Haravan' };

    const article: HaravanArticle = {
      id: raw.id,
      title: raw.title ?? 'Untitled',
      handle: raw.handle,
      body_html: raw.body_html,
      author: raw.author,
      blog_id: raw.blog_id ?? blogId,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
      published_at: raw.published_at,
      published: raw.published,
      ...raw,
    };
    return { article };
  } catch (error: any) {
    console.error('Update Haravan Article Error:', error);
    return { article: null, error: error.message };
  }
};

// ——— Pages (trang nội dung) ———

export interface FetchPagesResponse {
  pages: HaravanPage[];
  error?: string;
}

export const fetchHaravanPages = async (
  config: HaravanApiConfig
): Promise<FetchPagesResponse> => {
  try {
    const baseUrl = getHaravanWebBase(config);
    const url = `${baseUrl}${API_CONFIG.HARAVAN_PAGES_ENDPOINT}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan API (${response.status}): ${err || response.statusText}`);
    }
    const data = await response.json();
    const raw = data?.pages;
    const pages: HaravanPage[] = Array.isArray(raw)
      ? raw.map((item: any) => ({
          id: item.id,
          title: item.title ?? 'Untitled',
          handle: item.handle,
          body_html: item.body_html,
          author: item.author,
          created_at: item.created_at,
          updated_at: item.updated_at,
          published_at: item.published_at,
          published: item.published,
          template_suffix: item.template_suffix,
          ...item,
        }))
      : [];
    return { pages };
  } catch (error: any) {
    console.error('Fetch Haravan Pages Error:', error);
    return { pages: [], error: error.message };
  }
};

export interface UpdatePagePayload {
  title?: string;
  body_html?: string;
  author?: string;
  published?: boolean;
  [key: string]: any;
}

export interface UpdatePageResponse {
  page: HaravanPage | null;
  error?: string;
}

export const updateHaravanPage = async (
  config: HaravanApiConfig,
  pageId: number,
  payload: UpdatePagePayload
): Promise<UpdatePageResponse> => {
  try {
    const baseUrl = getHaravanWebBase(config);
    const path = API_CONFIG.HARAVAN_PAGE_ENDPOINT.replace('{page_id}', String(pageId));
    const url = `${baseUrl}${path}`;
    const body = { page: { id: pageId, ...payload } };

    const response = await fetch(url, {
      method: 'PUT',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Haravan API (${response.status}): ${err || response.statusText}`);
    }

    const data = await response.json();
    const raw = data?.page;
    if (!raw) return { page: null, error: 'Invalid response from Haravan' };

    const page: HaravanPage = {
      id: raw.id,
      title: raw.title ?? 'Untitled',
      handle: raw.handle,
      body_html: raw.body_html,
      author: raw.author,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
      published_at: raw.published_at,
      published: raw.published,
      ...raw,
    };
    return { page };
  } catch (error: any) {
    console.error('Update Haravan Page Error:', error);
    return { page: null, error: error.message };
  }
};

// ---------------------------------------------------------------------------
// Upload ảnh lên Cấu hình File (file_setting) hoặc Theme Asset — dùng trước khi push nội dung
// ---------------------------------------------------------------------------

function getHaravanAdminHost(config: HaravanApiConfig): string {
  if (!config.storeDomain?.trim()) return 'https://admin.haravan.com';
  const host = config.storeDomain.replace(/^https?:\/\//, '').split('/')[0];
  return `https://${host}`;
}

/**
 * Upload 1 file lên Cấu hình File Haravan qua admin API: admin/call/com_api/file_setting/
 * Thử POST JSON { attachment (base64), filename } hoặc FormData. Trả về URL ảnh hoặc lỗi.
 */
export const uploadToHaravanFileSetting = async (
  config: HaravanApiConfig,
  file: File
): Promise<{ url: string } | { error: string }> => {
  const base = getHaravanAdminHost(config);
  const endpoint = `${base}/admin/call/com_api/file_setting/`;

  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.replace(/^data:[^;]+;base64,/, ''));
      };
      reader.onerror = () => reject(new Error('Đọc file thất bại'));
      reader.readAsDataURL(file);
    });

    // Thử body JSON (một số admin API nhận attachment + filename)
    const body = JSON.stringify({
      attachment: base64,
      filename: file.name || `upload-${Date.now()}.${file.type?.split('/')[1] || 'jpg'}`,
    });

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        ...API_CONFIG.getHaravanHeaders(config.accessToken),
        'Content-Type': 'application/json',
      },
      body,
    });

    if (!response.ok) {
      const err = await response.text();
      return { error: `File setting (${response.status}): ${err || response.statusText}` };
    }

    const data = await response.json();
    // Đoán các dạng response: { url }, { file: { url } }, { src }, { public_url }
    const url =
      data?.url ?? data?.src ?? data?.file?.url ?? data?.file?.src ?? data?.public_url ?? data?.image?.src;
    if (typeof url === 'string' && url.startsWith('http')) return { url };
    return { error: 'Không nhận được URL từ file_setting. Kiểm tra response API.' };
  } catch (e: any) {
    console.error('Upload file_setting:', e);
    return { error: e?.message || 'Upload file_setting thất bại' };
  }
};

/**
 * Lấy theme_id của theme đang active (role = main).
 * Dùng cùng base với fetch bài viết (proxy /api/haravan/web khi không có storeDomain) để tránh CORS.
 */
export const getMainThemeId = async (
  config: HaravanApiConfig
): Promise<{ themeId: number } | { error: string }> => {
  try {
    const base = getHaravanWebBase(config);
    const url = `${base}/themes.json`;
    const response = await fetch(url, {
      method: 'GET',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
    });
    if (!response.ok) {
      const err = await response.text();
      return { error: `Themes (${response.status}): ${err || response.statusText}` };
    }
    const data = await response.json();
    const themes = data?.themes ?? data ?? [];
    const main = Array.isArray(themes) ? themes.find((t: any) => t.role === 'main') : null;
    const themeId = main?.id ?? themes[0]?.id;
    if (!themeId) return { error: 'Không tìm thấy theme chính' };
    return { themeId: Number(themeId) };
  } catch (e: any) {
    console.error('Get main theme:', e);
    return { error: e?.message || 'Lấy theme thất bại' };
  }
};

/**
 * Upload ảnh qua Theme Asset API (fallback khi file_setting không dùng được).
 * Trả về public_url từ CDN Haravan.
 */
export const uploadViaThemeAsset = async (
  config: HaravanApiConfig,
  file: File
): Promise<{ url: string } | { error: string }> => {
  try {
    const themeResult = await getMainThemeId(config);
    if ('error' in themeResult) return { error: themeResult.error };

    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.replace(/^data:[^;]+;base64,/, ''));
      };
      reader.onerror = () => reject(new Error('Đọc file thất bại'));
      reader.readAsDataURL(file);
    });

    const ext = file.name?.split('.').pop() || file.type?.split('/')[1] || 'jpg';
    const key = `assets/content-uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const base = getHaravanWebBase(config);
    const url = `${base}/themes/${themeResult.themeId}/assets.json`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: API_CONFIG.getHaravanHeaders(config.accessToken),
      body: JSON.stringify({
        asset: { key, attachment: base64 },
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return { error: `Theme asset (${response.status}): ${err || response.statusText}` };
    }

    const data = await response.json();
    const asset = data?.asset ?? data;
    const publicUrl = asset?.public_url ?? asset?.url;
    if (typeof publicUrl === 'string' && publicUrl.startsWith('http')) return { url: publicUrl };
    return { error: 'Theme asset không trả về public_url' };
  } catch (e: any) {
    console.error('Upload theme asset:', e);
    return { error: e?.message || 'Upload theme asset thất bại' };
  }
};

/**
 * Upload 1 file. Dùng Theme Asset API (cùng proxy/base với fetch bài viết).
 * Không gọi file_setting từ browser vì admin endpoint gây CORS.
 */
export const uploadFileToHaravan = async (
  config: HaravanApiConfig,
  file: File
): Promise<{ url: string } | { error: string }> => {
  return uploadViaThemeAsset(config, file);
};

/**
 * Trích ảnh base64 (data:...) từ body_html, upload từng ảnh lên Haravan, thay src bằng URL trả về.
 * Dùng trước khi gọi update product/article/page.
 */
export const processBodyHtmlImagesForPush = async (
  config: HaravanApiConfig,
  bodyHtml: string
): Promise<{ bodyHtml: string; errors: string[] }> => {
  const dataUrlRegex = /<img([^>]*)\ssrc\s*=\s*["'](data:image\/[^"']+)["']/gi;
  const matches = [...bodyHtml.matchAll(dataUrlRegex)];
  if (matches.length === 0) return { bodyHtml, errors: [] };

  const errors: string[] = [];
  let out = bodyHtml;
  const mimeToExt: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
  };

  for (const m of matches) {
    const fullTag = m[0];
    const prefix = m[1];
    const dataUrl = m[2];
    const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const mimeMatch = dataUrl.match(/^data:(image\/\w+);base64,/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const ext = mimeToExt[mime] || 'jpg';
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `img-${Date.now()}.${ext}`, { type: mime });

    const uploadResult = await uploadFileToHaravan(config, file);
    if ('error' in uploadResult) {
      errors.push(uploadResult.error);
      continue;
    }
    out = out.replace(fullTag, `<img${prefix} src="${uploadResult.url}"`);
  }

  return { bodyHtml: out, errors };
}
