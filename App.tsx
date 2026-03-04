import React, { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { ProductInventory } from './components/ProductInventory';
import { ContentReview } from './components/ContentReview';
import { ProductEditor } from './src/pages/Products/ProductEditor';
import { PublishModal } from './components/PublishModal';
import { ContentHistory } from './components/ContentHistory';

// Simple navigation to switch between screens for demonstration
export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [activeProduct, setActiveProduct] = useState<any>(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [apiUrl, setApiUrl] = useState('https://c6606a3-n8n.prebuilt-app.bfcplatform.vn/webhook/cbde2a15-6e9d-4ff2-bf3d-d40dbe640825');

  // Function to fetch specific product details and switch to editor
  const handleEditProduct = async (productId: number) => {
    setIsLoadingProduct(true);
    let productData = null;

    try {
      // Strategy 1: Try fetching specific product using query param
      try {
        const separator = apiUrl.includes('?') ? '&' : '?';
        const targetUrl = `${apiUrl}${separator}productid=${productId}`;
        console.log('Fetching product detail (Strategy 1):', targetUrl);
        
        const response = await fetch(targetUrl, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
           const data = await response.json();
           // Logic: If array, look for match or take first. If object, take it.
           if (Array.isArray(data)) {
             const found = data.find((p: any) => String(p.id) === String(productId));
             productData = found || data[0];
           } else if (data && typeof data === 'object') {
             if (data.product) productData = data.product;
             else if (data.data) productData = Array.isArray(data.data) ? (data.data.find((p:any)=>String(p.id)===String(productId)) || data.data[0]) : data.data;
             else productData = data;
           }
        } else {
           console.warn(`Strategy 1 failed with status: ${response.status}`);
        }
      } catch (err) {
        console.warn("Strategy 1 network error:", err);
      }

      // Strategy 2: Fallback to fetching full list and filtering locally
      // This runs if Strategy 1 failed (network/500) or returned no valid data
      if (!productData) {
        console.log('Attempting Strategy 2: Fetch full list and filter...');
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error(`Failed to fetch product list (${response.status})`);
        
        const data = await response.json();
        let list = [];
        
        if (Array.isArray(data)) list = data;
        else if (data.products) list = data.products;
        else if (data.data && Array.isArray(data.data)) list = data.data;
        else if (data && typeof data === 'object') list = [data]; // Single item fallback

        productData = list.find((p: any) => String(p.id) === String(productId));
      }

      if (productData) {
        console.log('Resolved Product Data:', productData);
        setActiveProduct(productData);
        setCurrentView('editor');
      } else {
        console.error('Product not found after all attempts');
        alert('Could not find product data. The ID might be missing from the API response.');
      }

    } catch (error: any) {
      console.error("Error fetching product:", error);
      alert(`Could not load product details: ${error.message}`);
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'login': return <Login />;
      case 'dashboard': return <Dashboard />;
      case 'inventory': return (
        <ProductInventory 
          onEdit={handleEditProduct} 
          isNavigating={isLoadingProduct} 
          apiUrl={apiUrl} 
          setApiUrl={setApiUrl} 
        />
      );
      case 'review': return <ContentReview />;
      case 'editor': return <ProductEditor product={activeProduct} />;
      case 'publish': return <PublishModal />;
      case 'history': return <ContentHistory />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      {/* Dev Navigation Sidebar */}
      <nav className="w-16 bg-[#0a0e12] border-r border-[#283039] flex flex-col items-center py-4 gap-4 z-50 shrink-0">
         <div className="size-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white">auto_awesome</span>
         </div>
        
        <NavButton view="login" icon="login" current={currentView} set={setCurrentView} tooltip="Login" />
        <NavButton view="dashboard" icon="dashboard" current={currentView} set={setCurrentView} tooltip="Dashboard" />
        <NavButton view="inventory" icon="inventory_2" current={currentView} set={setCurrentView} tooltip="Inventory" />
        <NavButton view="editor" icon="edit_square" current={currentView} set={setCurrentView} tooltip="Editor" />
        <NavButton view="review" icon="rate_review" current={currentView} set={setCurrentView} tooltip="Review" />
        <NavButton view="publish" icon="publish" current={currentView} set={setCurrentView} tooltip="Publish Modal" />
        <NavButton view="history" icon="history" current={currentView} set={setCurrentView} tooltip="History" />
      </nav>

      <div className="flex-1 h-full overflow-hidden relative">
        {renderView()}
        
        {/* Global Loading Overlay */}
        {isLoadingProduct && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center flex-col gap-4">
            <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-white font-medium">Loading Product Data...</p>
          </div>
        )}
      </div>
    </div>
  );
}

const NavButton = ({ view, icon, current, set, tooltip }: any) => (
  <button 
    onClick={() => set(view)}
    className={`p-3 rounded-xl transition-all group relative ${current === view ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-[#9dabb9] hover:bg-[#1a242f] hover:text-white'}`}
    title={tooltip}
  >
    <span className="material-symbols-outlined text-[24px]">{icon}</span>
    {/* Tooltip */}
    <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-[#283039] text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-slate-600">
      {tooltip}
    </span>
  </button>
);
