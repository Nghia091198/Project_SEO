import React from 'react';

export const ContentReview: React.FC = () => {
  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-white min-h-screen flex flex-col overflow-hidden h-full">
      {/* TopNavBar */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#283039] px-6 py-3 bg-background-dark shrink-0">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 text-white">
            <div className="size-6 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z" fill="currentColor"></path>
              </svg>
            </div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">SEO AI Optimizer</h2>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a className="text-[#9dabb9] hover:text-white text-sm font-medium transition-colors" href="#">Dashboard</a>
            <a className="text-white text-sm font-medium underline underline-offset-8 decoration-primary decoration-2" href="#">Content Library</a>
            <a className="text-[#9dabb9] hover:text-white text-sm font-medium transition-colors" href="#">Keywords</a>
            <a className="text-[#9dabb9] hover:text-white text-sm font-medium transition-colors" href="#">Settings</a>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <label className="hidden lg:flex flex-col min-w-40 h-9 max-w-64">
            <div className="flex w-full flex-1 items-stretch rounded-lg h-full overflow-hidden border border-[#283039]">
              <div className="text-[#9dabb9] flex bg-[#1a242f] items-center justify-center pl-3">
                <span className="material-symbols-outlined text-[20px]">search</span>
              </div>
              <input className="flex w-full min-w-0 flex-1 border-none bg-[#1a242f] text-white focus:outline-0 focus:ring-0 h-full placeholder:text-[#9dabb9] px-2 text-sm" placeholder="Search product..." />
            </div>
          </label>
          <div className="flex gap-2">
            <button className="p-2 text-[#9dabb9] hover:text-white bg-[#1a242f] rounded-lg transition-colors">
              <span className="material-symbols-outlined text-[22px]">notifications</span>
            </button>
            <button className="p-2 text-[#9dabb9] hover:text-white bg-[#1a242f] rounded-lg transition-colors">
              <span className="material-symbols-outlined text-[22px]">help</span>
            </button>
            <div className="ml-2 bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 border border-[#283039]" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCUJYZdcBqHT4YVULC3XYEwt5cBLvEw4QYXhohJbJYKhe2utWOhFNyjDxCF0uJV437TUw6nkPK6dglmSkefBjcvky1LHssUJM0dwfkf-ppnd0UFBODIO9nAF6OsZGT1ZwvLozrJyXyQGsITavLWqQ1sC0LHkBXr62l-19zwcY_JEG_ZSz5MzdYZ04_gQaEQx5QWwanTfYzcK1nBYf0BHdcejxvHuV-_lHMrSUgucmdPZObr8OmuVJ4PAxIYFldniAwBde34BKdEDKgJ")'}}></div>
          </div>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        {/* SideNavBar */}
        <aside className="w-64 border-r border-[#283039] bg-background-dark flex flex-col justify-between p-4 shrink-0 overflow-y-auto">
          <div className="flex flex-col gap-6">
            <div className="px-3">
              <h1 className="text-white text-base font-bold">Haravan Store</h1>
              <div className="flex items-center gap-2">
                <span className="size-2 bg-green-500 rounded-full"></span>
                <p className="text-[#9dabb9] text-xs font-medium">Active Sync</p>
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              <a className="flex items-center gap-3 px-3 py-2 text-[#9dabb9] hover:text-white hover:bg-[#1a242f] rounded-lg transition-all group" href="#">
                <span className="material-symbols-outlined text-[22px]">dashboard</span>
                <span className="text-sm font-medium">Dashboard</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 text-white bg-[#283039] rounded-lg transition-all" href="#">
                <span className="material-symbols-outlined text-[22px] fill">description</span>
                <span className="text-sm font-medium">Content Library</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 text-[#9dabb9] hover:text-white hover:bg-[#1a242f] rounded-lg transition-all" href="#">
                <span className="material-symbols-outlined text-[22px]">key</span>
                <span className="text-sm font-medium">Keywords</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 text-[#9dabb9] hover:text-white hover:bg-[#1a242f] rounded-lg transition-all" href="#">
                <span className="material-symbols-outlined text-[22px]">sync</span>
                <span className="text-sm font-medium">Store Sync</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 text-[#9dabb9] hover:text-white hover:bg-[#1a242f] rounded-lg transition-all" href="#">
                <span className="material-symbols-outlined text-[22px]">settings</span>
                <span className="text-sm font-medium">Settings</span>
              </a>
            </nav>
          </div>
          <div className="pt-4 border-t border-[#283039]">
            <button className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>New Optimization</span>
            </button>
          </div>
        </aside>
        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-background-dark/50">
          {/* Breadcrumbs & Header */}
          <div className="px-8 pt-6">
            <div className="flex flex-wrap gap-2 mb-2">
              <a className="text-[#9dabb9] hover:text-white text-sm font-medium" href="#">Haravan Store</a>
              <span className="text-[#9dabb9] text-sm">/</span>
              <a className="text-[#9dabb9] hover:text-white text-sm font-medium" href="#">AI Optimizer</a>
              <span className="text-[#9dabb9] text-sm">/</span>
              <span className="text-white text-sm font-medium">Content Review</span>
            </div>
            <div className="flex flex-wrap justify-between items-end gap-4 pb-6 border-b border-[#283039]">
              <div className="max-w-2xl">
                <h1 className="text-white text-3xl font-black tracking-tight mb-2">Review: Premium Cotton T-Shirt</h1>
                <p className="text-[#9dabb9] text-sm">Reviewing AI-generated improvements for product SKU: #CTN-2024. Compare the original description with the SEO-optimized version below.</p>
              </div>
              <div className="flex gap-3">
                <button className="flex items-center gap-2 h-10 px-4 bg-[#283039] hover:bg-[#3d4957] text-white text-sm font-bold rounded-lg transition-colors border border-[#3d4957]">
                  <span className="material-symbols-outlined text-[18px]">refresh</span>
                  <span>Re-generate</span>
                </button>
                <button className="flex items-center gap-2 h-10 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors">
                  <span className="material-symbols-outlined text-[18px]">publish</span>
                  <span>Publish to Haravan</span>
                </button>
              </div>
            </div>
          </div>
          {/* Comparison Workspace */}
          <div className="flex-1 overflow-hidden p-8 flex gap-6">
            {/* Original Card */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#161d26] rounded-xl border border-[#283039] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#283039] bg-[#1a242f]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#9dabb9] text-[20px]">history</span>
                  <h3 className="text-white text-sm font-bold uppercase tracking-wider">Original Content</h3>
                </div>
                <span className="px-2 py-1 bg-[#283039] text-[#9dabb9] text-[10px] font-bold rounded">READ ONLY</span>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Product Title</label>
                  <p className="text-white text-lg font-medium">Premium Cotton T-Shirt - Black</p>
                </div>
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Meta Description</label>
                  <p className="text-[#9dabb9] text-sm leading-relaxed">A high quality cotton t-shirt for daily wear. Available in black color and various sizes. Order now for fast delivery.</p>
                </div>
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Body Description</label>
                  <div className="text-[#9dabb9] text-sm leading-relaxed space-y-4">
                    <p>Our premium cotton t-shirt is made from <span className="diff-removed">100% basic cotton</span>. It is soft and comfortable to wear all day long.</p>
                    <p>Features include:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Standard fit</li>
                      <li><span className="diff-removed">Normal stitching</span></li>
                      <li>Washable in machine</li>
                    </ul>
                    <p>Get yours today and feel the difference of our quality fabrics.</p>
                  </div>
                </div>
              </div>
            </div>
            {/* AI Optimized Card */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#161d26] rounded-xl border-2 border-primary/50 overflow-hidden shadow-2xl shadow-primary/10">
              <div className="flex items-center justify-between px-5 py-4 border-b border-primary/20 bg-[#1a242f]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px] fill">auto_awesome</span>
                  <h3 className="text-white text-sm font-bold uppercase tracking-wider">AI Optimized</h3>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold rounded border border-green-500/20">
                    <span className="material-symbols-outlined text-[12px] fill">bolt</span>
                    <span>SEO SCORE: 98</span>
                  </div>
                  <span className="material-symbols-outlined text-[#9dabb9] text-[18px] cursor-pointer hover:text-white">edit_note</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-primary/5 to-transparent">
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Product Title</label>
                  <p className="text-white text-lg font-bold">Premium <span className="diff-added">Organic</span> Cotton T-Shirt - <span className="diff-added">Essential Black Collection</span></p>
                </div>
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Meta Description</label>
                  <p className="text-white text-sm leading-relaxed">
                    <span className="diff-added">Elevate your wardrobe with our</span> premium <span className="diff-added">organic</span> cotton t-shirt. <span className="diff-added">Breathable, sustainable, and designed for maximum comfort.</span> Shop the <span className="diff-added">best-selling</span> black collection with <span className="diff-added">free shipping.</span>
                  </p>
                </div>
                <div>
                  <label className="text-[#9dabb9] text-xs font-bold uppercase mb-2 block">Body Description</label>
                  <div className="text-white text-sm leading-relaxed space-y-4">
                    <p>Our premium cotton t-shirt is <span className="diff-added">meticulously crafted</span> from <span className="diff-added">100% GOTS-certified organic cotton</span>. It is <span className="diff-added">exceptionally</span> soft and <span className="diff-added">highly breathable, ensuring you stay</span> comfortable to wear all day long.</p>
                    <p><span className="diff-added">Key Product Features:</span></p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><span className="diff-added">Modern tailored</span> fit <span className="diff-added">for a clean silhouette</span></li>
                      <li><span className="diff-added">Reinforced double-needle</span> stitching <span className="diff-added">for extra durability</span></li>
                      <li><span className="diff-added">Pre-shrunk fabric to maintain shape after</span> wash</li>
                    </ul>
                    <p><span className="diff-added">Experience the pinnacle of everyday luxury.</span> Get yours today and feel the difference of <span className="diff-added">sustainably sourced</span> quality fabrics.</p>
                  </div>
                </div>
              </div>
            </div>
            {/* SEO Sidebar */}
            <div className="w-80 flex flex-col gap-6 shrink-0">
              <div className="bg-[#161d26] rounded-xl border border-[#283039] p-5">
                <h4 className="text-white text-sm font-bold mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-primary">analytics</span>
                  Optimization Analysis
                </h4>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#9dabb9]">Keyword Density</span>
                      <span className="text-green-400 font-bold">Optimal</span>
                    </div>
                    <div className="w-full bg-[#283039] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary h-full w-[85%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#9dabb9]">Readability Index</span>
                      <span className="text-green-400 font-bold">Excellent</span>
                    </div>
                    <div className="w-full bg-[#283039] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary h-full w-[92%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#9dabb9]">Conversion Lift</span>
                      <span className="text-primary font-bold">+24% Est.</span>
                    </div>
                    <div className="w-full bg-[#283039] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-primary h-full w-[65%]"></div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 pt-5 border-t border-[#283039]">
                  <h5 className="text-[#9dabb9] text-[10px] font-bold uppercase mb-3">Detected Keywords</h5>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 bg-primary/10 text-primary text-[11px] font-medium rounded border border-primary/20">Organic Cotton</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-[11px] font-medium rounded border border-primary/20">Breathable Fabric</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-[11px] font-medium rounded border border-primary/20">Sustainable Fashion</span>
                    <span className="px-2 py-1 bg-primary/10 text-primary text-[11px] font-medium rounded border border-primary/20">Premium T-shirt</span>
                  </div>
                </div>
              </div>
              <div className="bg-[#161d26] rounded-xl border border-[#283039] p-5">
                <h4 className="text-white text-sm font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#9dabb9]">link</span>
                  Quick Links
                </h4>
                <div className="flex flex-col gap-2">
                  <button className="flex items-center justify-between p-2 rounded-lg hover:bg-[#283039] transition-colors text-xs text-[#9dabb9] group">
                    <span>Preview on Store</span>
                    <span className="material-symbols-outlined text-[16px] group-hover:text-white">open_in_new</span>
                  </button>
                  <button className="flex items-center justify-between p-2 rounded-lg hover:bg-[#283039] transition-colors text-xs text-[#9dabb9] group">
                    <span>View Similar Items</span>
                    <span className="material-symbols-outlined text-[16px] group-hover:text-white">collections</span>
                  </button>
                  <button className="flex items-center justify-between p-2 rounded-lg hover:bg-[#283039] transition-colors text-xs text-[#9dabb9] group text-red-400 hover:text-red-300">
                    <span>Discard Changes</span>
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* Footer Action Bar */}
          <div className="px-8 py-4 border-t border-[#283039] bg-[#101922] flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1a242f] rounded-lg border border-[#283039]">
                <span className="material-symbols-outlined text-[18px] text-[#9dabb9]">swap_calls</span>
                <span className="text-xs font-medium text-white">Compare Mode: Diff</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1a242f] rounded-lg border border-[#283039] cursor-pointer hover:bg-[#283039]">
                <span className="material-symbols-outlined text-[18px] text-[#9dabb9]">sync_lock</span>
                <span className="text-xs font-medium text-white">Lock Scrolling</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="h-10 px-6 bg-[#283039] hover:bg-[#3d4957] text-white text-sm font-bold rounded-lg transition-colors border border-[#3d4957]">
                Save as Draft
              </button>
              <button className="h-10 px-8 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-primary/20">
                Approve & Publish
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};