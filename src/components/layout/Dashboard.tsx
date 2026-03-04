import React from 'react';
import { DataSource } from '../../config/api';

interface DashboardProps {
  dataSource: DataSource;
  setDataSource: (source: DataSource) => void;
  n8nUrl: string;
  setN8nUrl: (url: string) => void;
  haravanAccessToken: string;
  setHaravanAccessToken: (token: string) => void;
  haravanStoreDomain: string;
  setHaravanStoreDomain: (domain: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  dataSource,
  setDataSource,
  n8nUrl,
  setN8nUrl,
  haravanAccessToken,
  setHaravanAccessToken,
  haravanStoreDomain,
  setHaravanStoreDomain,
}) => {
  return (
    <div className="h-full flex flex-col bg-deep-charcoal text-slate-300 font-display antialiased">
      <header className="flex items-center justify-between border-b border-[#30363d] px-6 py-3 bg-deep-charcoal sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="size-8 bg-brand-primary rounded-lg flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <span className="material-symbols-outlined text-deep-charcoal font-bold">bolt</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">SEO AI</h2>
          </div>
          <div className="h-6 w-px bg-[#30363d] hidden md:block"></div>
          <div className="hidden md:flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Workspace</span>
            <button className="flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-brand-primary transition-colors bg-surface-dark px-3 py-1.5 rounded-md border border-[#30363d]">
              {dataSource === 'haravan' && haravanAccessToken ? 'Haravan (đã kết nối)' : dataSource === 'n8n' ? 'n8n Webhook' : 'Chưa cấu hình'}
              <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-[#30363d] pr-4 mr-2">
            <button className="flex items-center justify-center rounded-lg h-9 w-9 text-slate-400 hover:bg-surface-dark hover:text-white transition-all">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="flex items-center justify-center rounded-lg h-9 w-9 text-slate-400 hover:bg-surface-dark hover:text-white transition-all">
              <span className="material-symbols-outlined">settings</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white">Alex Johnson</p>
              <p className="text-[10px] text-slate-500 uppercase">Admin</p>
            </div>
            <div className="size-9 rounded-full border border-[#30363d] overflow-hidden ring-2 ring-transparent hover:ring-brand-primary/50 transition-all cursor-pointer">
              <img alt="Profile" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC23H3MZh_3RhhGZuBglR-8nXMpyVAEGQLdmAnOtpU1OpoE9bXno3FyRTWMQHIlVpDP9NSTxwGGyYr6Bu2tuQkneUeoB9g3XLbMtI8TI_DplBiT2e6hD35kM3S5WrKi7lHwlgsBPWWT4JfTg_8p_V3W5oC7xXw77BDzRqATWo3J6N0gEEH2jxraWQhFWiKsdBdwN5hBqESj_J5Wf5W9wc8YjIdJbXceSoesy48Uv6Yqbnunx3Y7ZwBNmbxsricZsbF9yn4Id-8MFmgm" />
            </div>
          </div>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r border-[#30363d] hidden md:flex flex-col bg-deep-charcoal">
          <div className="p-6 flex flex-col gap-8 flex-1">
            <div>
              <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Core</h3>
              <nav className="flex flex-col gap-1.5">
                <a className="bg-brand-primary/10 text-brand-primary border-l-2 border-brand-primary flex items-center gap-3 px-3 py-2.5 rounded-md transition-all" href="#">
                  <span className="material-symbols-outlined">dashboard</span>
                  <span className="text-sm font-medium">Dashboard</span>
                </a>
                <a className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-400 hover:bg-surface-dark hover:text-slate-100 transition-all" href="#">
                  <span className="material-symbols-outlined">shopping_bag</span>
                  <span className="text-sm font-medium">Products</span>
                </a>
                <a className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-400 hover:bg-surface-dark hover:text-slate-100 transition-all" href="#">
                  <span className="material-symbols-outlined">folder_open</span>
                  <span className="text-sm font-medium">Collections</span>
                </a>
                <a className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-400 hover:bg-surface-dark hover:text-slate-100 transition-all" href="#">
                  <span className="material-symbols-outlined">article</span>
                  <span className="text-sm font-medium">Blogs</span>
                </a>
              </nav>
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Analytics</h3>
              <nav className="flex flex-col gap-1.5">
                <a className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-400 hover:bg-surface-dark hover:text-slate-100 transition-all" href="#">
                  <span className="material-symbols-outlined">monitoring</span>
                  <span className="text-sm font-medium">Insights</span>
                </a>
                <a className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-400 hover:bg-surface-dark hover:text-slate-100 transition-all" href="#">
                  <span className="material-symbols-outlined">history</span>
                  <span className="text-sm font-medium">History</span>
                </a>
              </nav>
            </div>
          </div>
          <div className="p-6">
            <div className="bg-surface-dark p-4 rounded-xl border border-[#30363d]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">SEO Health</p>
                <span className="text-xs font-bold text-brand-primary">68%</span>
              </div>
              <div className="w-full bg-deep-charcoal h-1.5 rounded-full overflow-hidden border border-[#30363d]/50">
                <div className="bg-brand-primary h-full w-[68%] rounded-full"></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2">12 assets need attention</p>
            </div>
          </div>
        </aside>
        <main className="flex-1 overflow-y-auto custom-scrollbar p-8 lg:p-12">
          <div className="max-w-6xl mx-auto">
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Store Overview</h1>
                <p className="text-slate-500 mt-1">Real-time SEO performance for your Haravan catalog.</p>
              </div>
              <button className="bg-brand-primary hover:bg-brand-primary-dark text-deep-charcoal font-bold text-sm px-5 py-2.5 rounded-lg transition-all flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">auto_fix_high</span>
                Quick Scan
              </button>
            </div>

            {/* API / Kết nối — chỉ cần nhập 1 lần */}
            <div className="mb-10 p-6 bg-surface-dark border border-[#30363d] rounded-2xl">
              <h3 className="text-white font-bold text-lg mb-1 flex items-center gap-2">
                <span className="material-symbols-outlined text-brand-primary">settings_ethernet</span>
                Kết nối API (cấu hình một lần)
              </h3>
              <p className="text-slate-500 text-sm mb-4">Dùng cho Product, Article và đẩy nội dung lên Haravan.</p>
              <div className="flex gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setDataSource('n8n')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${dataSource === 'n8n' ? 'bg-brand-primary text-deep-charcoal' : 'bg-deep-charcoal border border-[#30363d] text-slate-400 hover:text-white'}`}
                >
                  n8n Webhook
                </button>
                <button
                  type="button"
                  onClick={() => setDataSource('haravan')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${dataSource === 'haravan' ? 'bg-brand-primary text-deep-charcoal' : 'bg-deep-charcoal border border-[#30363d] text-slate-400 hover:text-white'}`}
                >
                  Haravan API
                </button>
              </div>
              {dataSource === 'n8n' ? (
                <div>
                  <label className="text-slate-400 text-xs font-medium mb-1 block">n8n Webhook URL</label>
                  <input
                    type="text"
                    value={n8nUrl}
                    onChange={(e) => setN8nUrl(e.target.value)}
                    className="w-full bg-deep-charcoal border border-[#30363d] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-primary font-mono"
                    placeholder="https://..."
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-slate-400 text-xs font-medium mb-1 block">Haravan Access Token</label>
                    <input
                      type="password"
                      value={haravanAccessToken}
                      onChange={(e) => setHaravanAccessToken(e.target.value)}
                      className="w-full bg-deep-charcoal border border-[#30363d] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-primary font-mono"
                      placeholder="Nhập token (chỉ cần 1 lần)"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs font-medium mb-1 block">Store Domain (tùy chọn)</label>
                    <input
                      type="text"
                      value={haravanStoreDomain}
                      onChange={(e) => setHaravanStoreDomain(e.target.value)}
                      className="w-full bg-deep-charcoal border border-[#30363d] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-primary"
                      placeholder="Để trống = apis.haravan.com"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-surface-dark border border-[#30363d] rounded-2xl p-6 hover:border-brand-primary/30 transition-all group">
                <div className="flex justify-between items-center mb-4">
                  <div className="size-10 bg-deep-charcoal rounded-lg flex items-center justify-center border border-[#30363d]">
                    <span className="material-symbols-outlined text-brand-primary">inventory_2</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Products</span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <h3 className="text-4xl font-bold text-white">1,240</h3>
                  <span className="text-xs text-slate-500 font-medium">total items</span>
                </div>
                <div className="space-y-3 pt-4 border-t border-[#30363d]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Optimization Needed</span>
                    <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded text-xs font-bold">85</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Draft Content</span>
                    <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded text-xs font-bold">12</span>
                  </div>
                </div>
              </div>
              <div className="bg-surface-dark border border-[#30363d] rounded-2xl p-6 hover:border-brand-primary/30 transition-all">
                <div className="flex justify-between items-center mb-4">
                  <div className="size-10 bg-deep-charcoal rounded-lg flex items-center justify-center border border-[#30363d]">
                    <span className="material-symbols-outlined text-brand-primary">category</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Collections</span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <h3 className="text-4xl font-bold text-white">45</h3>
                  <span className="text-xs text-slate-500 font-medium">total categories</span>
                </div>
                <div className="space-y-3 pt-4 border-t border-[#30363d]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Low Score</span>
                    <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded text-xs font-bold">12</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Perfectly Optimized</span>
                    <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary rounded text-xs font-bold">33</span>
                  </div>
                </div>
              </div>
              <div className="bg-surface-dark border border-[#30363d] rounded-2xl p-6 hover:border-brand-primary/30 transition-all">
                <div className="flex justify-between items-center mb-4">
                  <div className="size-10 bg-deep-charcoal rounded-lg flex items-center justify-center border border-[#30363d]">
                    <span className="material-symbols-outlined text-brand-primary">edit_note</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Blogs</span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <h3 className="text-4xl font-bold text-white">18</h3>
                  <span className="text-xs text-slate-500 font-medium">total posts</span>
                </div>
                <div className="space-y-3 pt-4 border-t border-[#30363d]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Needs Rewrite</span>
                    <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 rounded text-xs font-bold">5</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">SEO Ready</span>
                    <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary rounded text-xs font-bold">13</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white">Today’s Suggestions</h2>
                <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-primary/20 uppercase">AI Recommendations</span>
              </div>
              <a className="text-sm font-semibold text-brand-primary hover:text-white transition-colors flex items-center gap-1 group" href="#">
                View All Tasks
                <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </a>
            </div>
            <div className="bg-surface-dark rounded-2xl border border-[#30363d] overflow-hidden">
              <div className="divide-y divide-[#30363d]">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-rose-500/10 rounded-xl flex items-center justify-center shrink-0 border border-rose-500/20">
                      <span className="material-symbols-outlined text-rose-400">campaign</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold mb-0.5">Summer Collection 2024</p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-rose-500/80">error</span>
                          Missing meta descriptions
                        </span>
                        <span className="h-1 w-1 bg-slate-700 rounded-full"></span>
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tighter">High Priority</span>
                      </div>
                    </div>
                  </div>
                  <button className="bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-deep-charcoal font-bold text-xs px-6 py-2 rounded-lg border border-brand-primary/30 transition-all shrink-0">
                    Optimize
                  </button>
                </div>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/20">
                      <span className="material-symbols-outlined text-amber-400">shopping_bag</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold mb-0.5">Leather Tote Bag</p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-amber-500/80">warning</span>
                          4 images missing alt text
                        </span>
                        <span className="h-1 w-1 bg-slate-700 rounded-full"></span>
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-tighter">Medium Priority</span>
                      </div>
                    </div>
                  </div>
                  <button className="bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-deep-charcoal font-bold text-xs px-6 py-2 rounded-lg border border-brand-primary/30 transition-all shrink-0">
                    Optimize
                  </button>
                </div>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-brand-primary/10 rounded-xl flex items-center justify-center shrink-0 border border-brand-primary/20">
                      <span className="material-symbols-outlined text-brand-primary">history_edu</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold mb-0.5">How to care for leather</p>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-brand-primary/80">psychology</span>
                          Content needs AI refinement
                        </span>
                        <span className="h-1 w-1 bg-slate-700 rounded-full"></span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Low Priority</span>
                      </div>
                    </div>
                  </div>
                  <button className="bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-deep-charcoal font-bold text-xs px-6 py-2 rounded-lg border border-brand-primary/30 transition-all shrink-0">
                    Optimize
                  </button>
                </div>
              </div>
              <div className="bg-deep-charcoal/30 p-4 text-center border-t border-[#30363d]">
                <p className="text-xs text-slate-500 font-medium italic">Showing 3 of 12 suggested optimizations.</p>
              </div>
            </div>
            <div className="mt-12 bg-surface-dark border border-dashed border-[#30363d] rounded-2xl p-8 text-center">
              <div className="size-12 bg-deep-charcoal rounded-full flex items-center justify-center mx-auto mb-4 border border-[#30363d]">
                <span className="material-symbols-outlined text-slate-500">inventory</span>
              </div>
              <h3 className="text-white font-semibold text-lg">Review Draft History</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto mt-2">You have 12 draft optimizations waiting for final approval before they go live on your store.</p>
              <button className="mt-6 text-brand-primary font-bold text-sm hover:underline flex items-center gap-2 mx-auto">
                Go to History
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};