import React, { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { ProductInventory } from './components/ProductInventory';
import { ContentReview } from './components/ContentReview';
import { ProductEditor } from './pages/Products/ProductEditor';
import { PublishModal } from './components/PublishModal';
import { ContentHistory } from './components/ContentHistory';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Mock navigation handler - No API calls
  const handleEditProduct = (productId: number) => {
    console.log("Navigating to editor for ID:", productId);
    setCurrentView('editor');
  };

  const renderView = () => {
    switch (currentView) {
      case 'login': return <Login />;
      case 'dashboard': return <Dashboard />;
      case 'inventory': return (
        <ProductInventory 
          onEdit={handleEditProduct} 
        />
      );
      case 'review': return <ContentReview />;
      case 'editor': return <ProductEditor />;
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
    <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-[#283039] text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-slate-600">
      {tooltip}
    </span>
  </button>
);