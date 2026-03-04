/**
 * PageInventory Component
 *
 * Danh sách trang nội dung (Haravan Pages) - phân tích SEO giống Article
 */

import React, { useState, useEffect } from 'react';
import { HaravanPage } from '../../types/page';
import { fetchHaravanPages, HaravanApiConfig } from '../../services/haravanApiService';

interface PageInventoryProps {
  onEditPage?: (page: HaravanPage) => void;
  haravanAccessToken: string;
  setHaravanAccessToken: (token: string) => void;
  haravanStoreDomain: string;
  setHaravanStoreDomain: (domain: string) => void;
  onOpenDashboard?: () => void;
  pageSeoMap?: Record<number, { seo_score: string; status: string }>;
}

export const PageInventory: React.FC<PageInventoryProps> = ({
  haravanAccessToken,
  setHaravanAccessToken,
  haravanStoreDomain,
  setHaravanStoreDomain,
  onOpenDashboard,
  onEditPage,
  pageSeoMap = {},
}) => {
  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'Optimized': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'High Priority': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getPageSeo = (page: HaravanPage) => pageSeoMap[page.id] ?? { seo_score: 'N/A', status: 'Pending' };
  const [pages, setPages] = useState<HaravanPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const getConfig = (): HaravanApiConfig => ({
    accessToken: haravanAccessToken,
    storeDomain: haravanStoreDomain || undefined,
  });

  const loadPages = async () => {
    const config = getConfig();
    if (!config.accessToken?.trim()) return;
    setLoading(true);
    setError('');
    const { pages: list, error: err } = await fetchHaravanPages(config);
    setLoading(false);
    if (err) {
      setError(err);
      setPages([]);
      return;
    }
    setPages(list);
  };

  const getTimeAgo = (dateString: string | undefined) => {
    if (!dateString) return '—';
    const seconds = Math.floor((new Date().getTime() - new Date(dateString).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    return Math.floor(seconds) + ' seconds ago';
  };

  const filteredPages = searchQuery.trim()
    ? pages.filter((p) => p.title?.toLowerCase().includes(searchQuery.toLowerCase()))
    : pages;

  return (
    <div className="flex h-full font-display bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 relative">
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
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">inventory_2</span>
                <p className="text-sm font-medium">Product Management</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">article</span>
                <p className="text-sm font-medium">Article Management</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary" href="#">
                <span className="material-symbols-outlined">description</span>
                <p className="text-sm font-medium">Trang nội dung</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined">analytics</span>
                <p className="text-sm font-medium">SEO Audit</p>
              </a>
            </nav>
          </div>
          <button
            onClick={loadPages}
            disabled={loading || !haravanAccessToken?.trim()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg h-11 px-4 bg-[#1f2937] text-white text-sm font-bold transition-all hover:bg-[#374151] border border-border-dark disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>refresh</span>
            <span className="truncate">{loading ? 'Đang tải...' : 'Tải trang nội dung'}</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 bg-background-light dark:bg-background-dark overflow-y-auto">
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-dark px-8 py-3 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10 shrink-0">
          <div className="flex items-center gap-8 flex-1">
            <div className="flex items-center gap-3 text-white">
              <span className="material-symbols-outlined text-primary">description</span>
              <h2 className="text-white text-lg font-bold leading-tight tracking-tight">Trang nội dung (Pages)</h2>
            </div>
            <div className="flex flex-col min-w-[300px] max-w-md w-full h-10">
              <div className="flex w-full flex-1 items-stretch rounded-lg h-full bg-surface-dark border border-border-dark focus-within:border-primary/50 transition-colors">
                <div className="text-[#9dabb9] flex items-center justify-center pl-3">
                  <span className="material-symbols-outlined text-xl">search</span>
                </div>
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="form-input flex w-full min-w-0 flex-1 border-none bg-transparent focus:ring-0 text-white placeholder:text-[#9dabb9] px-3 text-sm font-normal"
                  placeholder="Tìm theo tiêu đề..."
                />
              </div>
            </div>
          </div>
          {onOpenDashboard && (
            <button
              onClick={onOpenDashboard}
              className="flex items-center gap-2 rounded-lg h-10 px-4 bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white text-sm font-bold"
            >
              <span className="material-symbols-outlined">dashboard</span>
              Dashboard
            </button>
          )}
        </header>

        <div className="flex flex-col flex-1 p-8 min-h-0">
          {error && (
            <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button onClick={loadPages} className="text-white text-xs font-bold underline hover:no-underline">Thử lại</button>
            </div>
          )}

          <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-white text-4xl font-black leading-tight tracking-tight">Trang nội dung (Pages)</h1>
              <p className="text-[#9dabb9] text-base font-normal">
                Phân tích SEO giống Article: Title, Meta, URL, Keyword, Heading, Ảnh, Độ dài, Links.
                <span className="ml-2 px-2 py-0.5 bg-surface-dark border border-border-dark rounded text-xs">
                  {filteredPages.length} trang
                </span>
              </p>
            </div>
            <button
              onClick={loadPages}
              disabled={loading || !haravanAccessToken?.trim()}
              className="flex items-center gap-2 rounded-lg h-10 px-4 bg-surface-dark border border-border-dark text-white text-sm font-bold hover:bg-[#1f2937] transition-colors disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>refresh</span>
              {loading ? 'Đang tải...' : 'Tải trang'}
            </button>
          </div>

          <div className="flex gap-3 mb-6 flex-wrap">
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-primary px-4 border border-primary/50">
              <p className="text-white text-sm font-semibold">Tất cả</p>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Optimized</p>
              <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredPages.filter((p) => getPageSeo(p).status === 'Optimized').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Pending</p>
              <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredPages.filter((p) => getPageSeo(p).status === 'Pending').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">High Priority</p>
              <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredPages.filter((p) => getPageSeo(p).status === 'High Priority').length}
              </span>
            </button>
          </div>

          <div className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-2xl min-h-[400px]">
            {loading && pages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-[#9dabb9] animate-pulse">Đang tải trang nội dung...</p>
              </div>
            ) : filteredPages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <span className="material-symbols-outlined text-5xl text-[#3b4754]">description</span>
                <p className="text-[#9dabb9]">
                  {!haravanAccessToken?.trim() ? 'Vào Dashboard nhập Access Token Haravan.' : searchQuery ? 'Không có trang trùng khớp.' : 'Bấm "Tải trang" để lấy danh sách.'}
                </p>
                <button onClick={loadPages} className="text-primary hover:underline">Tải trang nội dung</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-dark bg-background-dark/50">
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                          Trang
                        </div>
                      </th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">SEO Score</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Author</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Cập nhật</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-dark">
                    {filteredPages.map((page) => {
                      const seo = getPageSeo(page);
                      return (
                        <tr key={page.id} className="hover:bg-primary/5 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                              <div className="size-12 rounded-lg bg-background-dark border border-border-dark shrink-0 flex items-center justify-center text-[#9dabb9]">
                                <span className="material-symbols-outlined text-2xl">description</span>
                              </div>
                              <div
                                className="flex flex-col cursor-pointer"
                                onClick={() => onEditPage && onEditPage(page)}
                              >
                                <span className="text-white font-semibold text-sm max-w-[280px] truncate hover:text-primary transition-colors" title={page.title}>
                                  {page.title}
                                </span>
                                <span className="text-[#9dabb9] text-xs">ID: #{page.id}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[#9dabb9] text-sm font-medium">{seo.seo_score}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusColor(seo.status)}`}>
                              {seo.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-[#9dabb9] text-sm">{page.author ?? '—'}</td>
                          <td className="px-6 py-4 text-[#9dabb9] text-sm">{getTimeAgo(page.updated_at)}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => onEditPage && onEditPage(page)}
                                className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-blue-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-lg shadow-primary/20"
                              >
                                Chỉnh SEO
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
