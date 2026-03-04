import React from 'react';

export const ContentHistory: React.FC = () => {
  return (
    <div className="flex h-full overflow-hidden bg-background-light dark:bg-background-dark text-white font-display">
      {/* Sidebar Navigation */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-[#111418] flex flex-col justify-between p-4">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-2">
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border border-slate-700" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDpJ5DEPe2I3etFJP2VzJHk-OAIeWsv5L7EaGQmLPkVV86J5r7W-CZ8cNcz0OWxVN0REG8brKYgki32YqI0r-bgVkU-76O8Ni6i-TQJx5ntBtY2LBNoeE040ric0oh3iaezAOUW14wWW397SMl2b47daXVjrbojP1nFnOKPhBDfD1H2raKU4duDzgaodmcXEkS2kBNmTkxkBsU5ufnrp9xtRy2gve_HTkw_FWRi13vrIigQniKX-Cz8mGvaj1F5tSg8r-VO7a_YRAgf")'}}></div>
            <div className="flex flex-col">
              <h1 className="text-white text-sm font-bold leading-none mb-1">Haravan SEO AI</h1>
              <p className="text-[#9dabb9] text-xs font-normal leading-tight">Premium Store Plan</p>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white hover:bg-[#283039] rounded-lg transition-colors" href="#">
              <span className="material-symbols-outlined text-[22px]">dashboard</span>
              <span className="text-sm font-medium">Dashboard</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white hover:bg-[#283039] rounded-lg transition-colors" href="#">
              <span className="material-symbols-outlined text-[22px]">inventory_2</span>
              <span className="text-sm font-medium">Products</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white hover:bg-[#283039] rounded-lg transition-colors" href="#">
              <span className="material-symbols-outlined text-[22px]">query_stats</span>
              <span className="text-sm font-medium">SEO Audit</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2.5 bg-primary/10 text-primary border border-primary/20 rounded-lg" href="#">
              <span className="material-symbols-outlined text-[22px]">history</span>
              <span className="text-sm font-medium">Content History</span>
            </a>
            <div className="h-px bg-slate-800 my-2"></div>
            <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white hover:bg-[#283039] rounded-lg transition-colors" href="#">
              <span className="material-symbols-outlined text-[22px]">settings</span>
              <span className="text-sm font-medium">Settings</span>
            </a>
            <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white hover:bg-[#283039] rounded-lg transition-colors" href="#">
              <span className="material-symbols-outlined text-[22px]">help</span>
              <span className="text-sm font-medium">Help Center</span>
            </a>
          </nav>
        </div>
        <div className="flex flex-col gap-4">
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <p className="text-xs text-[#9dabb9] mb-2 uppercase tracking-wider font-bold">Storage</p>
            <div className="w-full bg-slate-700 h-1.5 rounded-full mb-2">
              <div className="bg-primary h-1.5 rounded-full" style={{width: '65%'}}></div>
            </div>
            <p className="text-[10px] text-white/70">1.2GB of 2GB used</p>
          </div>
          <button className="w-full py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-sm">sync</span>
            Sync Store
          </button>
        </div>
      </aside>
      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-y-auto">
        {/* Top Nav */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-slate-800 flex-shrink-0 sticky top-0 z-10 bg-background-dark/80 backdrop-blur-md">
          <div className="flex items-center gap-4 text-white">
            <h2 className="text-lg font-bold tracking-tight">History Explorer</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-[#9dabb9] text-xl">search</span>
              <input className="bg-[#283039] border-none text-sm text-white rounded-lg pl-10 pr-4 py-2 w-64 focus:ring-1 focus:ring-primary placeholder:text-slate-500" placeholder="Search versions..." type="text" />
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 text-[#9dabb9] hover:text-white bg-[#283039] rounded-lg">
                <span className="material-symbols-outlined text-xl">notifications</span>
              </button>
              <button className="p-2 text-[#9dabb9] hover:text-white bg-[#283039] rounded-lg">
                <span className="material-symbols-outlined text-xl">account_circle</span>
              </button>
            </div>
          </div>
        </header>
        <div className="p-8 max-w-6xl mx-auto w-full">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-[#9dabb9] mb-4">
            <a className="hover:text-primary transition-colors" href="#">Products</a>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <a className="hover:text-primary transition-colors" href="#">iPhone 15 Pro Max</a>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-white font-medium">History</span>
          </div>
          {/* Page Heading */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-black text-white tracking-tight">Content History</h1>
              <p className="text-[#9dabb9] text-base">Review and restore previous SEO versions for this product.</p>
            </div>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-[#283039] hover:bg-[#343e4a] text-white text-sm font-bold rounded-lg flex items-center gap-2 transition-colors border border-slate-700">
                <span className="material-symbols-outlined text-lg">compare_arrows</span>
                Compare Selected
              </button>
            </div>
          </div>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button className="flex items-center gap-2 px-4 py-1.5 bg-[#283039] hover:bg-[#343e4a] text-white text-sm font-medium rounded-lg border border-slate-700">
              All Time <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-1.5 bg-[#283039] hover:bg-[#343e4a] text-white text-sm font-medium rounded-lg border border-slate-700">
              Editors <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-1.5 bg-primary/20 text-primary text-sm font-semibold rounded-lg border border-primary/30">
              AI Generated <span className="material-symbols-outlined text-sm">auto_awesome</span>
            </button>
            <button className="flex items-center gap-2 px-4 py-1.5 bg-[#283039] hover:bg-[#343e4a] text-white text-sm font-medium rounded-lg border border-slate-700">
              Manual Edits <span className="material-symbols-outlined text-sm">edit</span>
            </button>
          </div>
          {/* Table Content */}
          <div className="bg-[#111418] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-800">
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider w-10 text-center">
                    <input className="rounded bg-slate-700 border-slate-600 text-primary focus:ring-primary" type="checkbox" />
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider">Editor</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider">Changes</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider">Sync Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-[#9dabb9] uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {/* Live Version Row */}
                <tr className="hover:bg-slate-800/30 transition-colors bg-primary/5">
                  <td className="px-6 py-4 text-center">
                    <input className="rounded bg-slate-700 border-slate-600 text-primary focus:ring-primary" type="checkbox" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-white">Oct 24, 2023 · 14:20</span>
                      <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full w-fit mt-1 font-bold uppercase">Current Live</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full bg-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm text-white">auto_awesome</span>
                      </div>
                      <span className="text-sm font-medium text-white">AI Assistant v2.1</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[11px] rounded border border-slate-700">Meta Title</span>
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[11px] rounded border border-slate-700">Description</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-green-500">
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      <span className="text-xs font-medium">Synced</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-[#9dabb9] hover:text-white" title="View Version">
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </button>
                      <button className="px-3 py-1.5 bg-slate-700 text-white/50 text-xs font-bold rounded-lg cursor-not-allowed">
                        Restore
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Historical Row 1 */}
                <tr className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-center">
                    <input className="rounded bg-slate-700 border-slate-600 text-primary focus:ring-primary" type="checkbox" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    Oct 22, 2023 · 09:12
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full overflow-hidden">
                        <img className="w-full h-full object-cover" alt="User avatar" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAy0L2a9NayNW85zw02FTG4fCam7rZEljnRWo1jG-LA8n7Sav2m-a-AGfniJt9Fbr0CIBykQvEM7uNNWMp2qbmwA-1hmQukslsu_0WcwOMX7hWmEv0t25LI25ofJ392nmq_hGrsWjCeXboXM--u9qhXqQKDieV5K_mGFQHjdm9R-qgfcgrIpSf_yV11An9b_D769bq_m1BVG1djAQlnJ7un5jSYOaZAiwgQ8kablPswa21L9kgD02xa1Blpf-xR_kr_CTgPeKMpCLQM" />
                      </div>
                      <span className="text-sm font-medium text-white">John Doe (Admin)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[11px] rounded border border-slate-700">Meta Keywords</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#9dabb9]">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px]">cloud_off</span>
                      <span className="text-xs font-medium">Archived</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-[#9dabb9] hover:text-white">
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </button>
                      <button className="px-3 py-1.5 bg-primary/20 hover:bg-primary/40 text-primary text-xs font-bold rounded-lg border border-primary/30 transition-colors">
                        Restore
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Historical Row 2 */}
                <tr className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-center">
                    <input className="rounded bg-slate-700 border-slate-600 text-primary focus:ring-primary" type="checkbox" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    Oct 15, 2023 · 18:45
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full bg-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm text-white">auto_awesome</span>
                      </div>
                      <span className="text-sm font-medium text-white">AI Assistant v2.0</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[11px] rounded border border-slate-700">Full Refresh</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#9dabb9]">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px]">cloud_off</span>
                      <span className="text-xs font-medium">Archived</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-[#9dabb9] hover:text-white">
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </button>
                      <button className="px-3 py-1.5 bg-primary/20 hover:bg-primary/40 text-primary text-xs font-bold rounded-lg border border-primary/30 transition-colors">
                        Restore
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Historical Row 3 */}
                <tr className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-center">
                    <input className="rounded bg-slate-700 border-slate-600 text-primary focus:ring-primary" type="checkbox" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    Oct 10, 2023 · 11:30
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full overflow-hidden bg-slate-700 flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm text-white">person</span>
                      </div>
                      <span className="text-sm font-medium text-white">System (Initial)</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-[#9dabb9]">Original store metadata</span>
                  </td>
                  <td className="px-6 py-4 text-[#9dabb9]">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px]">history</span>
                      <span className="text-xs font-medium">Original</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-[#9dabb9] hover:text-white">
                        <span className="material-symbols-outlined text-[20px]">visibility</span>
                      </button>
                      <button className="px-3 py-1.5 bg-primary/20 hover:bg-primary/40 text-primary text-xs font-bold rounded-lg border border-primary/30 transition-colors">
                        Restore
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            {/* Pagination Footer */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-slate-800 bg-slate-800/20">
              <p className="text-sm text-[#9dabb9]">Showing <span className="text-white font-medium">1-10</span> of <span className="text-white font-medium">42</span> versions</p>
              <div className="flex gap-2">
                <button className="p-1.5 text-[#9dabb9] bg-[#283039] rounded border border-slate-700 hover:text-white">
                  <span className="material-symbols-outlined text-xl">chevron_left</span>
                </button>
                <button className="p-1.5 text-[#9dabb9] bg-[#283039] rounded border border-slate-700 hover:text-white">
                  <span className="material-symbols-outlined text-xl">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Footer Spacer */}
        <div className="h-10"></div>
      </main>
    </div>
  );
};