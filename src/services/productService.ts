/**
 * Product Service
 * 
 * Handles all API calls related to products
 * Supports both n8n webhook and Haravan API
 */

import { HaravanProduct } from '../types/product';
import { API_CONFIG, DataSource } from '../config/api';
import { fetchHaravanProducts, fetchHaravanProductById, updateHaravanProduct, HaravanApiConfig, UpdateProductPayload, UpdateProductResponse } from './haravanApiService';

export interface FetchProductsResponse {
  products: HaravanProduct[];
  error?: string;
}

export interface FetchProductResponse {
  product: HaravanProduct | null;
  error?: string;
}

export interface ProductServiceConfig {
  dataSource: DataSource;
  // For n8n
  n8nUrl?: string;
  // For Haravan
  haravanConfig?: HaravanApiConfig;
}

/**
 * Fetch all products from API
 * Supports both n8n webhook and Haravan API
 */
export const fetchProducts = async (
  config: ProductServiceConfig | string
): Promise<FetchProductsResponse> => {
  // Backward compatibility: if string is passed, treat as n8n URL
  if (typeof config === 'string') {
    return fetchProductsFromN8n(config);
  }
  
  // Use new config format
  if (config.dataSource === 'haravan' && config.haravanConfig) {
    return fetchHaravanProducts(config.haravanConfig);
  } else {
    return fetchProductsFromN8n(config.n8nUrl || API_CONFIG.N8N_WEBHOOK_URL);
  }
};

/**
 * Update product on store. Only Haravan is supported for push; n8n has no update endpoint here.
 */
export const updateProduct = async (
  config: ProductServiceConfig,
  productId: number,
  payload: UpdateProductPayload
): Promise<UpdateProductResponse> => {
  if (config.dataSource === 'haravan' && config.haravanConfig) {
    return updateHaravanProduct(config.haravanConfig, productId, payload);
  }
  return { product: null, error: 'Update only supported for Haravan API. Switch data source to Haravan.' };
};

/**
 * Fetch all products from n8n webhook
 */
const fetchProductsFromN8n = async (apiUrl: string): Promise<FetchProductsResponse> => {
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: API_CONFIG.DEFAULT_HEADERS,
    });

    if (!response.ok) {
      throw new Error(`API Error (${response.status}): ${response.statusText}`);
    }

    const data = await response.json();
    
    // Handle different response formats
    let rawList: any[] = [];
    if (Array.isArray(data)) {
      rawList = data;
    } else if (data.products && Array.isArray(data.products)) {
      rawList = data.products;
    } else {
      // Try to find nested array
      const possibleArray = Object.values(data).find(val => Array.isArray(val));
      if (possibleArray) {
        rawList = possibleArray as any[];
      } else {
        rawList = [data]; // Single object fallback
      }
    }
    
    // Map to HaravanProduct format
    const products: HaravanProduct[] = rawList.map((item: any, index: number) => {
      const title = typeof item === 'string' ? item : (item.title || item.name || `Product #${index + 1}`);
      const id = item.id || 1000 + index;
      const randomPrice = (Math.floor(Math.random() * 10) + 1) * 100000;
      const randomStock = Math.floor(Math.random() * 50);

      // Extract images
      let productImages: { src: string }[] = [];
      const extractSrc = (img: any): string => {
        if (typeof img === 'string') return img;
        if (img && typeof img === 'object') {
          return img.src || img.url || img.secure_url || '';
        }
        return '';
      };

      if (Array.isArray(item.images)) {
        productImages = item.images.map((img: any) => ({ src: extractSrc(img) })).filter(img => img.src);
      } else if (item.images) {
        const src = extractSrc(item.images);
        if (src) productImages = [{ src }];
      }
      
      if (productImages.length === 0) {
        const potentialImage = item.image || item.featured_image || item.thumbnail || item.img;
        const src = extractSrc(potentialImage);
        if (src) productImages = [{ src }];
      }
      
      if (productImages.length === 0) {
        productImages = [{ src: `https://placehold.co/100x100/283039/white?text=${title.charAt(0).toUpperCase()}` }];
      }
      
      return {
        ...item,
        id,
        title,
        handle: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        images: productImages,
        variants: item.variants || [{ 
          id: 2000 + index, 
          sku: `SKU-${1000+index}`, 
          price: randomPrice.toString(), 
          inventory_quantity: randomStock 
        }],
        updated_at: item.updated_at || new Date().toISOString(),
        seo_score: 'N/A',
        status: 'Pending',
      };
    });

    return { products };
  } catch (error: any) {
    console.error("Fetch Products Error:", error);
    return { 
      products: [], 
      error: `Failed to load products: ${error.message}` 
    };
  }
};

/**
 * Fetch a specific product by ID
 * Supports both n8n webhook and Haravan API
 */
export const fetchProductById = async (
  config: ProductServiceConfig | string,
  productId: number
): Promise<FetchProductResponse> => {
  // Backward compatibility: if string is passed, treat as n8n URL
  if (typeof config === 'string') {
    return fetchProductByIdFromN8n(config, productId);
  }
  
  // Use new config format
  if (config.dataSource === 'haravan' && config.haravanConfig) {
    return fetchHaravanProductById(config.haravanConfig, productId);
  } else {
    return fetchProductByIdFromN8n(config.n8nUrl || API_CONFIG.N8N_WEBHOOK_URL, productId);
  }
};

/**
 * Fetch a specific product by ID from n8n webhook
 * Uses two strategies:
 * 1. Try fetching with productid query param
 * 2. Fallback to fetching full list and filtering locally
 */
const fetchProductByIdFromN8n = async (
  apiUrl: string, 
  productId: number
): Promise<FetchProductResponse> => {
  let productData: HaravanProduct | null = null;

  try {
    // Strategy 1: Try fetching specific product using query param
    try {
      const separator = apiUrl.includes('?') ? '&' : '?';
      const targetUrl = `${apiUrl}${separator}productid=${productId}`;
      console.log('Fetching product detail (Strategy 1):', targetUrl);
      
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: API_CONFIG.DEFAULT_HEADERS,
      });

      if (response.ok) {
        const data = await response.json();
        
        // Handle different response formats
        if (Array.isArray(data)) {
          const found = data.find((p: any) => String(p.id) === String(productId));
          productData = found || data[0];
        } else if (data && typeof data === 'object') {
          if (data.product) productData = data.product;
          else if (data.data) {
            productData = Array.isArray(data.data) 
              ? (data.data.find((p: any) => String(p.id) === String(productId)) || data.data[0])
              : data.data;
          } else {
            productData = data;
          }
        }
      } else {
        console.warn(`Strategy 1 failed with status: ${response.status}`);
      }
    } catch (err) {
      console.warn("Strategy 1 network error:", err);
    }

    // Strategy 2: Fallback to fetching full list and filtering locally
    if (!productData) {
      console.log('Attempting Strategy 2: Fetch full list and filter...');
      const { products } = await fetchProductsFromN8n(apiUrl);
      
      if (products.length > 0) {
        productData = products.find((p: any) => String(p.id) === String(productId)) || null;
      }
    }

    if (productData) {
      return { product: productData };
    } else {
      return { 
        product: null, 
        error: 'Could not find product data. The ID might be missing from the API response.' 
      };
    }
  } catch (error: any) {
    console.error("Error fetching product:", error);
    return { 
      product: null, 
      error: `Could not load product details: ${error.message}` 
    };
  }
};
