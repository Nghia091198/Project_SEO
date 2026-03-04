/**
 * Main App Component
 * 
 * Root component that handles navigation between different views
 * Uses productService for fetching product data
 */

import React, { useState } from 'react';
import { HaravanProduct } from '../types/product';
import { HaravanArticle } from '../types/article';
import { HaravanPage } from '../types/page';
import { fetchProductById, updateProduct, ProductServiceConfig } from '../services/productService';
import { updateHaravanArticle, updateHaravanPage, uploadHaravanProductImage, uploadFileToHaravan, processBodyHtmlImagesForPush, HaravanApiConfig } from '../services/haravanApiService';
import { API_CONFIG, DataSource } from '../config/api';

// Layout Components
import { Login } from '../components/layout/Login';
import { Dashboard } from '../components/layout/Dashboard';
import { ProductInventory } from '../components/layout/ProductInventory';
import { ArticleInventory } from '../components/layout/ArticleInventory';
import { PageInventory } from '../components/layout/PageInventory';
import { ContentReview } from '../components/layout/ContentReview';
import { PublishModal } from '../components/layout/PublishModal';
import { ContentHistory } from '../components/layout/ContentHistory';

// Pages
import { ProductEditor } from '../pages/Products/ProductEditor';
import { ArticleEditor } from '../pages/Articles/ArticleEditor';
import { PageEditor } from '../pages/Pages/PageEditor';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [activeProduct, setActiveProduct] = useState<HaravanProduct | null>(null);
  const [activeArticle, setActiveArticle] = useState<HaravanArticle | null>(null);
  const [activePage, setActivePage] = useState<HaravanPage | null>(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [articleSeoMap, setArticleSeoMap] = useState<Record<number, { seo_score: string; status: string }>>({});
  const [pageSeoMap, setPageSeoMap] = useState<Record<number, { seo_score: string; status: string }>>({});
  
  // Data source configuration
  const [dataSource, setDataSource] = useState<DataSource>(API_CONFIG.DEFAULT_DATA_SOURCE);
  const [n8nUrl, setN8nUrl] = useState(API_CONFIG.N8N_WEBHOOK_URL);
  const [haravanAccessToken, setHaravanAccessToken] = useState('');
  const [haravanStoreDomain, setHaravanStoreDomain] = useState('');

  // Get product service config based on current data source
  const getProductServiceConfig = (): ProductServiceConfig => {
    if (dataSource === 'haravan' && haravanAccessToken) {
      return {
        dataSource: 'haravan',
        haravanConfig: {
          accessToken: haravanAccessToken,
          storeDomain: haravanStoreDomain || undefined,
        },
      };
    } else {
      return {
        dataSource: 'n8n',
        n8nUrl: n8nUrl,
      };
    }
  };

  // Function to fetch specific product details and switch to editor
  const handleEditProduct = async (productId: number) => {
    setIsLoadingProduct(true);
    
    try {
      const config = getProductServiceConfig();
      const { product, error } = await fetchProductById(config, productId);
      
      if (error) {
        alert(error);
        return;
      }
      
      if (product) {
        console.log('Resolved Product Data:', product);
        setActiveProduct(product);
        setCurrentView('editor');
      } else {
        alert('Could not find product data. The ID might be missing from the API response.');
      }
    } catch (error: any) {
      console.error("Error fetching product:", error);
      alert(`Could not load product details: ${error.message}`);
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const handleSaveProduct = async (productId: number, payload: { body_html: string; title?: string }): Promise<{ success: boolean; error?: string }> => {
    const config = getProductServiceConfig();
    let bodyHtml = payload.body_html;
    if (config.dataSource === 'haravan' && config.haravanConfig && payload.body_html) {
      const processed = await processBodyHtmlImagesForPush(config.haravanConfig, payload.body_html);
      bodyHtml = processed.bodyHtml;
      if (processed.errors.length > 0) {
        console.warn('Một số ảnh chưa upload được:', processed.errors);
      }
    }
    const { product: updated, error } = await updateProduct(config, productId, { ...payload, body_html: bodyHtml });
    if (error) return { success: false, error };
    if (updated) {
      setActiveProduct(updated);
      return { success: true };
    }
    return { success: false, error: 'Không có dữ liệu trả về' };
  };

  const getHaravanConfig = (): HaravanApiConfig | null => {
    if (dataSource !== 'haravan' || !haravanAccessToken?.trim()) return null;
    return { accessToken: haravanAccessToken, storeDomain: haravanStoreDomain || undefined };
  };

  const handleArticleSeoUpdate = (articleId: number, data: { seo_score: string; status: string }) => {
    setArticleSeoMap((prev) => ({ ...prev, [articleId]: data }));
  };

  const handlePageSeoUpdate = (pageId: number, data: { seo_score: string; status: string }) => {
    setPageSeoMap((prev) => ({ ...prev, [pageId]: data }));
  };

  const handleSaveArticle = async (payload: { title?: string; body_html?: string }): Promise<{ success: boolean; error?: string }> => {
    const config = getHaravanConfig();
    if (!config || !activeArticle) return { success: false, error: 'Chưa kết nối Haravan hoặc không có bài viết.' };
    let bodyHtml = payload.body_html;
    if (bodyHtml) {
      const processed = await processBodyHtmlImagesForPush(config, bodyHtml);
      bodyHtml = processed.bodyHtml;
      if (processed.errors.length > 0) console.warn('Một số ảnh chưa upload được:', processed.errors);
    }
    const { article: updated, error } = await updateHaravanArticle(config, activeArticle.blog_id, activeArticle.id, { ...payload, body_html: bodyHtml });
    if (error) return { success: false, error };
    if (updated) {
      setActiveArticle(updated);
      return { success: true };
    }
    return { success: false, error: 'Không có dữ liệu trả về' };
  };

  const handleSavePage = async (payload: { title?: string; body_html?: string }): Promise<{ success: boolean; error?: string }> => {
    const config = getHaravanConfig();
    if (!config || !activePage) return { success: false, error: 'Chưa kết nối Haravan hoặc không có trang.' };
    let bodyHtml = payload.body_html;
    if (bodyHtml) {
      const processed = await processBodyHtmlImagesForPush(config, bodyHtml);
      bodyHtml = processed.bodyHtml;
      if (processed.errors.length > 0) console.warn('Một số ảnh chưa upload được:', processed.errors);
    }
    const { page: updated, error } = await updateHaravanPage(config, activePage.id, { ...payload, body_html: bodyHtml });
    if (error) return { success: false, error };
    if (updated) {
      setActivePage(updated);
      return { success: true };
    }
    return { success: false, error: 'Không có dữ liệu trả về' };
  };

  const renderView = () => {
    switch (currentView) {
      case 'login': return <Login />;
      case 'dashboard': return (
        <Dashboard
          dataSource={dataSource}
          setDataSource={setDataSource}
          n8nUrl={n8nUrl}
          setN8nUrl={setN8nUrl}
          haravanAccessToken={haravanAccessToken}
          setHaravanAccessToken={setHaravanAccessToken}
          haravanStoreDomain={haravanStoreDomain}
          setHaravanStoreDomain={setHaravanStoreDomain}
        />
      );
      case 'inventory': return (
        <ProductInventory 
          onEdit={handleEditProduct} 
          isNavigating={isLoadingProduct}
          dataSource={dataSource}
          setDataSource={setDataSource}
          n8nUrl={n8nUrl}
          setN8nUrl={setN8nUrl}
          haravanAccessToken={haravanAccessToken}
          setHaravanAccessToken={setHaravanAccessToken}
          haravanStoreDomain={haravanStoreDomain}
          setHaravanStoreDomain={setHaravanStoreDomain}
          onOpenDashboard={() => setCurrentView('dashboard')}
        />
      );
      case 'articles': return (
        <ArticleInventory
          haravanAccessToken={haravanAccessToken}
          setHaravanAccessToken={setHaravanAccessToken}
          haravanStoreDomain={haravanStoreDomain}
          setHaravanStoreDomain={setHaravanStoreDomain}
          onOpenDashboard={() => setCurrentView('dashboard')}
          onEditArticle={(a) => { setActiveArticle(a); setCurrentView('article-editor'); }}
          articleSeoMap={articleSeoMap}
        />
      );
      case 'article-editor': return (
        <ArticleEditor
          article={activeArticle}
          haravanStoreDomain={haravanStoreDomain}
          onSaveToHaravan={getHaravanConfig() && activeArticle ? handleSaveArticle : undefined}
          onUploadImage={getHaravanConfig() ? async (file: File) => {
            const config = getHaravanConfig()!;
            const r = await uploadFileToHaravan(config, file);
            if ('error' in r) throw new Error(r.error);
            return r.url;
          } : undefined}
          onBack={() => setCurrentView('articles')}
          onSeoStatusUpdate={activeArticle ? handleArticleSeoUpdate : undefined}
        />
      );
      case 'pages': return (
        <PageInventory
          haravanAccessToken={haravanAccessToken}
          setHaravanAccessToken={setHaravanAccessToken}
          haravanStoreDomain={haravanStoreDomain}
          setHaravanStoreDomain={setHaravanStoreDomain}
          onOpenDashboard={() => setCurrentView('dashboard')}
          onEditPage={(p) => { setActivePage(p); setCurrentView('page-editor'); }}
          pageSeoMap={pageSeoMap}
        />
      );
      case 'page-editor': return (
        <PageEditor
          page={activePage}
          haravanStoreDomain={haravanStoreDomain}
          onSaveToHaravan={getHaravanConfig() && activePage ? handleSavePage : undefined}
          onUploadImage={getHaravanConfig() ? async (file: File) => {
            const config = getHaravanConfig()!;
            const r = await uploadFileToHaravan(config, file);
            if ('error' in r) throw new Error(r.error);
            return r.url;
          } : undefined}
          onBack={() => setCurrentView('pages')}
          onSeoStatusUpdate={activePage ? handlePageSeoUpdate : undefined}
        />
      );
      case 'review': return <ContentReview />;
      case 'editor': return (
        <ProductEditor
          product={activeProduct || undefined}
          haravanStoreDomain={haravanStoreDomain}
          onSaveToHaravan={dataSource === 'haravan' && haravanAccessToken?.trim() && activeProduct
            ? (payload) => handleSaveProduct(activeProduct.id, payload)
            : undefined}
          onUploadImage={
            dataSource === 'haravan' && haravanAccessToken?.trim() && activeProduct
              ? async (file: File) => {
                  const config = getHaravanConfig();
                  if (!config) throw new Error('Chưa cấu hình Haravan');
                  const result = await uploadHaravanProductImage(config, activeProduct.id, file);
                  if ('error' in result) throw new Error(result.error);
                  return result.src;
                }
              : undefined
          }
          onBack={() => setCurrentView('inventory')}
        />
      );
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
        <NavButton view="inventory" icon="inventory_2" current={currentView} set={setCurrentView} tooltip="Products" />
        <NavButton view="articles" icon="article" current={currentView} set={setCurrentView} tooltip="Articles" />
        <NavButton view="pages" icon="description" current={currentView} set={setCurrentView} tooltip="Trang nội dung" />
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

interface NavButtonProps {
  view: string;
  icon: string;
  current: string;
  set: (view: string) => void;
  tooltip: string;
}

const NavButton: React.FC<NavButtonProps> = ({ view, icon, current, set, tooltip }) => (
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
