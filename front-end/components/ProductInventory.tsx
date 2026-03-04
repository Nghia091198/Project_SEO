import React from 'react';

interface ProductInventoryProps {
  onEdit?: (id: number) => void;
}

// Static Mock Data for UI
const MOCK_PRODUCTS = [
  {
    id: 1001,
    title: "Premium Organic Cotton T-Shirt",
    handle: "premium-cotton-t-shirt",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    seo_score: "92/100",
    status: "Optimized",
    updated_at: "2 hours ago"
  },
  {
    id: 1002,
    title: "Slim Fit Denim Jeans - Blue Wash",
    handle: "slim-fit-denim",
    image: "https://images.unsplash.com/photo-1542272617-08f086303542?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    seo_score: "45/100",
    status: "Pending",
    updated_at: "1 day ago"
  },
  {
    id: 1003,
    title: "Urban Streetwear Hoodie",
    handle: "urban-hoodie",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80",
    seo_score: "N/A",
    status: "High Priority",
    updated_at: "5 days ago"
  },
  {
    id: 1004,
    title: "Classic Leather Belt",
    handle: "leather-belt",
    image: null, // Test placeholder
    seo_score: "78/100",
    status: "Optimized",
    updated_at: "1 week ago"
  }
];

export const ProductInventory: React.FC<ProductInventoryProps> = ({ onEdit }) => {
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Optimized': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'High Priority': return 'text-red-400 bg-red-500/10 border-red-500/20';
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
            </nav>
          </div>
          <button className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg h-11 px-4 bg-[#1f2937] text-white text-sm font-bold transition-all hover:bg-[#374151] border border-border-dark">
            <span className="material-symbols-outlined text-lg">refresh</span>
            <span className="truncate">Refresh Data</span>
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
             {/* Header Actions */}
            <div className="flex gap-2.5">
              <button className="relative flex items-center justify-center rounded-lg size-10 bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white transition-all">
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-surface-dark"></span>
              </button>
              <div className="flex items-center gap-3 ml-2">
                <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 ring-2 ring-border-dark" style={{backgroundImage: 'url("https://placehold.co/100x100/137fec/white?text=A")'}}></div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 max-w-[1400px] mx-auto w-full">
          
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 mb-4">
            <a className="text-[#9dabb9] text-sm font-medium hover:text-white transition-colors" href="#">Home</a>
            <span className="material-symbols-outlined text-base text-[#9dabb9]">chevron_right</span>
            <span className="text-white text-sm font-medium">Product SEO Inventory</span>
          </div>

          {/* PageHeading */}
          <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-white text-4xl font-black leading-tight tracking-tight">Product SEO Inventory</h1>
              <p className="text-[#9dabb9] text-base font-normal">
                Manage and optimize your Haravan store product metadata with AI.
                <span className="ml-2 px-2 py-0.5 bg-surface-dark border border-border-dark rounded text-xs">
                  {MOCK_PRODUCTS.length} Items Loaded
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
              <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold">2</span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Pending</p>
              <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded font-bold">1</span>
            </button>
            <div className="ml-auto flex gap-2">
              <button className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white">
                <span className="material-symbols-outlined text-xl">filter_list</span>
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-2xl min-h-[400px]">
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
                  {MOCK_PRODUCTS.map((product) => (
                    <tr key={product.id} className="hover:bg-primary/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                          <div 
                            className="size-12 rounded-lg bg-background-dark border border-border-dark shrink-0 bg-cover bg-center relative overflow-hidden" 
                          >
                             {product.image ? (
                               <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                             ) : (
                               <div className="flex items-center justify-center w-full h-full bg-[#111418] text-[#9dabb9]">
                                 <span className="material-symbols-outlined text-lg">image_not_supported</span>
                               </div>
                             )}
                          </div>
                          <div className="flex flex-col cursor-pointer" onClick={() => onEdit && onEdit(product.id)}>
                            <span className="text-white font-semibold text-sm max-w-[200px] truncate hover:text-primary transition-colors">{product.title}</span>
                            <span className="text-[#9dabb9] text-xs flex items-center gap-1 mt-0.5">ID: #{product.id}</span>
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
                      <td className="px-6 py-4 text-[#9dabb9] text-sm">{product.updated_at}</td>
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
          </div>
        </div>
      </main>
    </div>
  );
};