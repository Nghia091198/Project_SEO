import React, { useState, useEffect } from 'react';

interface Variant {
  id: number;
  sku: string;
  price: string;
  inventory_quantity: number;
}

interface ProductImage {
  src: string;
}

interface HaravanProduct {
  id: number;
  title: string;
  handle: string;
  images: ProductImage[];
  variants: Variant[];
  updated_at: string;
  seo_score?: string; // Changed to string for N/A
  status?: string;
  body_html?: string; // Added for debug visibility
  [key: string]: any; // Allow other props for debug
}

interface ProductInventoryProps {
  onEdit?: (id: number) => void;
  isNavigating?: boolean;
  apiUrl: string;
  setApiUrl: (url: string) => void;
}

// Initial mock data to populate the view before API connection (optional, can be empty now)
const INITIAL_PRODUCTS: HaravanProduct[] = [];

export const ProductInventory: React.FC<ProductInventoryProps> = ({ onEdit, isNavigating, apiUrl, setApiUrl }) => {
  const [products, setProducts] = useState<HaravanProduct[]>(INITIAL_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fetchProducts = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('Fetching from:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`API Error (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      
      // Determine if data is array or wrapped in "products" key
      let rawList = [];
      if (Array.isArray(data)) {
        rawList = data;
      } else if (data.products && Array.isArray(data.products)) {
        rawList = data.products;
      } else {
        // Fallback: try to convert object to array if needed or find a nested array
        const possibleArray = Object.values(data).find(val => Array.isArray(val));
        if (possibleArray) {
           rawList = possibleArray as any[];
        } else {
           // Single object case?
           rawList = [data]; 
        }
      }
      
      if (rawList.length > 0) {
        const mappedProducts: HaravanProduct[] = rawList.map((item: any, index: number) => {
          // Extract title regardless of structure
          const title = typeof item === 'string' ? item : (item.title || item.name || `Product #${index + 1}`);
          
          // Generate deterministic mock data based on index/title to fill the UI
          const id = item.id || 1000 + index;
          const randomPrice = (Math.floor(Math.random() * 10) + 1) * 100000;
          const randomStock = Math.floor(Math.random() * 50);

          // Robust image handling logic to support various API formats
          let productImages: ProductImage[] = [];
          
          // Helper to extract src from an image object or string
          const extractSrc = (img: any): string => {
             if (typeof img === 'string') return img;
             if (img && typeof img === 'object') {
                return img.src || img.url || img.secure_url || '';
             }
             return '';
          }

          if (Array.isArray(item.images)) {
             productImages = item.images.map((img: any) => ({ src: extractSrc(img) })).filter(img => img.src);
          } else if (item.images) {
             // Handle case where images might be a single object or string
             const src = extractSrc(item.images);
             if (src) productImages = [{ src }];
          }
          
          if (productImages.length === 0) {
             // Try other fields like image, featured_image, thumbnail
             const potentialImage = item.image || item.featured_image || item.thumbnail || item.img;
             const src = extractSrc(potentialImage);
             if (src) productImages = [{ src }];
          }

          // Fallback placeholder only if absolutely no image found
          if (productImages.length === 0) {
              productImages = [{ src: `https://placehold.co/100x100/283039/white?text=${title.charAt(0).toUpperCase()}` }];
          }
          
          return {
            ...item, // Keep original properties for debugging
            id: id,
            title: title,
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
            status: 'Pending'
          };
        });
        setProducts(mappedProducts);
      } else {
        setProducts([]);
        if (!data.products && !Array.isArray(data)) {
           console.warn("Unexpected data structure:", data);
        }
      }

    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(`Failed to load products: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const getTimeAgo = (dateString: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(dateString).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  const getStatusColor = (status: string | undefined) => {
    switch(status) {
      case 'Optimized': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'High Priority': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'None': return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="flex h-full font-display bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 relative">
      {/* SideNavBar */}
      <aside className="w-64 border-r border-border-dark bg-background-dark hidden lg:flex flex-col shrink-0 sticky top-0 h-full">
        <div className="flex flex-col h-full p-4 justify-between">
          <div className="flex flex-col gap-6">
            <div className="flex gap-3 items-center px-2">
              <div className="bg-primary rounded-lg p-1.5 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-2xl">auto_awesome</span>
              </div>
              <div className="flex flex-col">
                <h1 className="text-white text-base font-bold leading-none">AI SEO SaaS</h1>
                <p className="text-[#9dabb9] text-[10px] uppercase tracking-wider font-semibold mt-1">Haravan Store</p>
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">dashboard</span>
                <p className="text-sm font-medium">Dashboard</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary" href="#">
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>inventory_2</span>
                <p className="text-sm font-medium">Product Management</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">analytics</span>
                <p className="text-sm font-medium">SEO Audit</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">settings</span>
                <p className="text-sm font-medium">Settings</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">help</span>
                <p className="text-sm font-medium">Help Center</p>
              </a>
            </nav>
          </div>
          <button 
            onClick={fetchProducts}
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg h-11 px-4 bg-[#1f2937] text-white text-sm font-bold transition-all hover:bg-[#374151] border border-border-dark"
          >
            <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>refresh</span>
            <span className="truncate">{loading ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background-light dark:bg-background-dark overflow-y-auto">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-dark px-8 py-3 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10 shrink-0">
          <div className="flex items-center gap-8 flex-1">
            <div className="flex items-center gap-3 text-white">
              <span className="material-symbols-outlined text-primary">storefront</span>
              <h2 className="text-white text-lg font-bold leading-tight tracking-tight">Product Management</h2>
            </div>
            <div className="flex flex-col min-w-[300px] max-w-md w-full h-10">
              <div className="flex w-full flex-1 items-stretch rounded-lg h-full bg-surface-dark border border-border-dark focus-within:border-primary/50 transition-colors">
                <div className="text-[#9dabb9] flex items-center justify-center pl-3">
                  <span className="material-symbols-outlined text-xl">search</span>
                </div>
                <input className="form-input flex w-full min-w-0 flex-1 border-none bg-transparent focus:ring-0 text-white placeholder:text-[#9dabb9] px-3 text-sm font-normal" placeholder="Search products by name..." />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6 mr-4 border-r border-border-dark pr-6">
              <a className="text-[#9dabb9] hover:text-white text-sm font-medium transition-colors" href="#">Analytics</a>
              <a className="text-[#9dabb9] hover:text-white text-sm font-medium transition-colors" href="#">Reports</a>
            </div>
            <div className="flex gap-2.5">
              <button className="relative flex items-center justify-center rounded-lg size-10 bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white transition-all">
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-surface-dark"></span>
              </button>
              <div className="flex items-center gap-3 ml-2">
                <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 ring-2 ring-border-dark" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuADWLM7ws2h0EGhxJQKabWRuytgioHaeKIgmZ44YwVMRsOsFl2NC3FDhi1nkVKZ1NyfPCVKyPPuard-ceQNPBZT1M5EiiVWT5-7UjBsfoGNkhdYjPPcJQ3GsJRk0_CQjxJMVHCOk_LBcGDxdx6o-6AF99s5JbiVG6v7UfGTfEPyKciTQU_9zgkqcl_PcalP4Fz8p8hnU4qxKb5ytYMlNEpawYnVoU3d_cO1FYdxRxdXg-GwKibnn_gpoB9PbZeCRgThu-PpoAEql8M7")'}}></div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-[1400px] mx-auto w-full">
          {/* Error Banner */}
          {error && (
             <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-between gap-3 text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
               <div className="flex items-center gap-3">
                 <span className="material-symbols-outlined text-xl">error</span>
                 {error}
               </div>
               <button onClick={fetchProducts} className="text-white text-xs font-bold underline hover:text-red-200">Retry</button>
             </div>
          )}

          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 mb-4">
            <a className="text-[#9dabb9] text-sm font-medium hover:text-white transition-colors" href="#">Home</a>
            <span className="material-symbols-outlined text-base text-[#9dabb9]">chevron_right</span>
            <span className="text-white text-sm font-medium">Product SEO Inventory</span>
          </div>

          {/* API Input */}
          <div className="mb-8 p-4 bg-surface-dark/50 border border-border-dark rounded-xl backdrop-blur-sm">
            <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">api</span>
              API Endpoint
            </label>
            <div className="flex gap-3">
              <input 
                type="text" 
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="flex-1 bg-background-dark border border-border-dark rounded-lg px-4 py-2 text-sm text-white placeholder:text-[#9dabb9] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono"
                placeholder="Enter API URL..."
              />
              <button 
                onClick={fetchProducts}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2 shrink-0"
              >
                <span className="material-symbols-outlined text-lg">sync</span>
                Load Data
              </button>
            </div>
          </div>

          {/* PageHeading */}
          <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-white text-4xl font-black leading-tight tracking-tight">Product SEO Inventory</h1>
              <p className="text-[#9dabb9] text-base font-normal">
                Manage and optimize your Haravan store product metadata with AI.
                <span className="ml-2 px-2 py-0.5 bg-surface-dark border border-border-dark rounded text-xs">
                  {products.length} Items Loaded
                </span>
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 rounded-lg h-10 px-4 bg-surface-dark border border-border-dark text-white text-sm font-bold hover:bg-[#1f2937] transition-colors">
                <span className="material-symbols-outlined text-lg">file_download</span>
                Export CSV
              </button>
            </div>
          </div>

          {/* Chips / Filters */}
          <div className="flex gap-3 mb-6 flex-wrap">
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-primary px-4 border border-primary/50">
              <p className="text-white text-sm font-semibold">All Products</p>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Optimized</p>
              <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {products.filter(p => p.status === 'Optimized').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Pending</p>
              <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                 {products.filter(p => p.status === 'Pending').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">High Priority</p>
              <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                 {products.filter(p => p.status === 'High Priority').length}
              </span>
            </button>
            <div className="ml-auto flex gap-2">
              <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white">
                <span className="material-symbols-outlined text-xl">filter_list</span>
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-2xl min-h-[400px]">
            {loading && products.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                 <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                 <p className="text-[#9dabb9] animate-pulse">Fetching products...</p>
               </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                 <span className="material-symbols-outlined text-5xl text-[#3b4754]">inventory_2</span>
                 <p className="text-[#9dabb9]">No products found.</p>
                 <button onClick={fetchProducts} className="text-primary hover:underline">Try Refreshing</button>
               </div>
            ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-dark bg-background-dark/50">
                    <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                        Product
                      </div>
                    </th>
                    <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">SEO Score</th>
                    <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Last Updated</th>
                    <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-dark">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                          <div 
                            className="size-12 rounded-lg bg-background-dark border border-border-dark shrink-0 bg-cover bg-center relative overflow-hidden" 
                          >
                             {product.images && product.images.length > 0 ? (
                               <img src={product.images[0].src} alt={product.title} className="w-full h-full object-cover" />
                             ) : (
                               <div className="flex items-center justify-center w-full h-full bg-[#111418] text-[#9dabb9]">
                                 <span className="material-symbols-outlined text-lg">image_not_supported</span>
                               </div>
                             )}
                          </div>
                          <div className="flex flex-col cursor-pointer" onClick={(e) => {
                             e.stopPropagation();
                             const separator = apiUrl.includes('?') ? '&' : '?';
                             const fullUrl = `${apiUrl}${separator}productid=${product.id}`;
                             console.log("Clicked Product Link:", fullUrl);
                             if (onEdit) onEdit(product.id);
                          }}>
                            <span className="text-white font-semibold text-sm max-w-[200px] truncate hover:text-primary transition-colors" title={product.title}>{product.title}</span>
                            <span className="text-[#9dabb9] text-xs flex items-center gap-1 mt-0.5">ID: #{product.id}</span>
                            {/* Visual URL for Debugging as requested - Full White & Full Path */}
                            <span className="text-white text-[10px] font-mono mt-1 block break-all hover:text-blue-400 select-all bg-white/10 p-1.5 rounded border border-white/10">
                                {`${apiUrl}${apiUrl.includes('?') ? '&' : '?'}productid=${product.id}`}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className="text-[#9dabb9] text-sm font-medium">{product.seo_score}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(product.status)}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#9dabb9] text-sm">{getTimeAgo(product.updated_at)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <button 
                             onClick={() => onEdit && onEdit(product.id)}
                             className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-blue-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-lg shadow-primary/20"
                           >
                             Edit SEO
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
            
            {/* Pagination Hidden */}
          </div>
        </div>
      </main>
    </div>
  );
};