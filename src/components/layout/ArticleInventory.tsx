/**
 * ArticleInventory Component
 *
 * Displays list of articles from Haravan Web API (by blog)
 * Same layout pattern as ProductInventory
 */

import React, { useState, useEffect } from 'react';
import { HaravanArticle, HaravanBlog } from '../../types/article';
import {
  fetchHaravanBlogs,
  fetchHaravanArticles,
  HaravanApiConfig,
} from '../../services/haravanApiService';

export type ArticleSeoStatus = 'Optimized' | 'Pending' | 'High Priority' | 'None';

interface ArticleInventoryProps {
  onEdit?: (article: HaravanArticle) => void;
  onEditArticle?: (article: HaravanArticle) => void;
  haravanAccessToken: string;
  setHaravanAccessToken: (token: string) => void;
  haravanStoreDomain: string;
  setHaravanStoreDomain: (domain: string) => void;
  onOpenDashboard?: () => void;
  /** SEO score/status per article id (from analysis in editor) */
  articleSeoMap?: Record<number, { seo_score: string; status: string }>;
}

export const ArticleInventory: React.FC<ArticleInventoryProps> = ({
  onEdit,
  haravanAccessToken,
  setHaravanAccessToken,
  haravanStoreDomain,
  setHaravanStoreDomain,
  onOpenDashboard,
  onEditArticle,
  articleSeoMap = {},
}) => {
  const handleEdit = onEditArticle ?? onEdit;

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'Optimized': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Pending': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'High Priority': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'None': return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getArticleSeo = (article: HaravanArticle) => articleSeoMap[article.id] ?? { seo_score: 'N/A', status: 'Pending' };
  const [articles, setArticles] = useState<HaravanArticle[]>([]);
  const [blogs, setBlogs] = useState<HaravanBlog[]>([]);
  const [selectedBlogId, setSelectedBlogId] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const getConfig = (): HaravanApiConfig => ({
    accessToken: haravanAccessToken,
    storeDomain: haravanStoreDomain || undefined,
  });

  const loadBlogs = async () => {
    const config = getConfig();
    if (!config.accessToken?.trim()) return;
    setLoading(true);
    setError('');
    const { blogs: list, error: err } = await fetchHaravanBlogs(config);
    setLoading(false);
    if (err) {
      setError(err);
      setBlogs([]);
      return;
    }
    setBlogs(list);
    if (list.length > 0 && selectedBlogId === '') {
      setSelectedBlogId(list[0].id);
    }
  };

  const loadArticles = async () => {
    if (selectedBlogId === '') {
      setArticles([]);
      return;
    }
    const config = getConfig();
    if (!config.accessToken?.trim()) return;
    setLoading(true);
    setError('');
    const { articles: list, error: err } = await fetchHaravanArticles(
      config,
      selectedBlogId as number
    );
    setLoading(false);
    if (err) {
      setError(err);
      setArticles([]);
      return;
    }
    setArticles(list);
  };

  const handleRefresh = async () => {
    setError('');
    if (blogs.length === 0) {
      await loadBlogs();
    }
    await loadArticles();
  };

  useEffect(() => {
    if (haravanAccessToken?.trim()) loadBlogs();
  }, [haravanAccessToken, haravanStoreDomain]);

  useEffect(() => {
    if (selectedBlogId !== '' && haravanAccessToken?.trim()) loadArticles();
    else setArticles([]);
  }, [selectedBlogId]);

  const getTimeAgo = (dateString: string | undefined) => {
    if (!dateString) return '—';
    const seconds = Math.floor(
      (new Date().getTime() - new Date(dateString).getTime()) / 1000
    );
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

  const filteredArticles = searchQuery.trim()
    ? articles.filter((a) =>
        a.title?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : articles;

  const selectedBlog = blogs.find((b) => b.id === selectedBlogId);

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
              <a className="flex items-center gap-3 px-3 py-2.5 text-[#9dabb9] hover:text-white transition-colors rounded-lg" href="#">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
                <p className="text-sm font-medium">Product Management</p>
              </a>
              <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary" href="#">
                <span className="material-symbols-outlined">article</span>
                <p className="text-sm font-medium">Article Management</p>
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
            onClick={handleRefresh}
            disabled={loading || !haravanAccessToken?.trim()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg h-11 px-4 bg-[#1f2937] text-white text-sm font-bold transition-all hover:bg-[#374151] border border-border-dark disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>refresh</span>
            <span className="truncate">{loading ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-background-light dark:bg-background-dark overflow-y-auto">
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-dark px-8 py-3 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10 shrink-0">
          <div className="flex items-center gap-8 flex-1">
            <div className="flex items-center gap-3 text-white">
              <span className="material-symbols-outlined text-primary">article</span>
              <h2 className="text-white text-lg font-bold leading-tight tracking-tight">Article Management</h2>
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
                  placeholder="Search articles by title..."
                />
              </div>
            </div>
          </div>
          <div className="flex gap-2.5">
            <button className="relative flex items-center justify-center rounded-lg size-10 bg-surface-dark border border-border-dark text-[#9dabb9] hover:text-white transition-all">
              <span className="material-symbols-outlined text-[22px]">notifications</span>
            </button>
            <div className="flex items-center gap-3 ml-2">
              <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 ring-2 ring-border-dark bg-[#1a242f]" />
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1400px] mx-auto w-full">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-between gap-3 text-red-400 text-sm">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-xl">error</span>
                {error}
              </div>
              <button onClick={handleRefresh} className="text-white text-xs font-bold underline hover:text-red-200">Retry</button>
            </div>
          )}

          <div className="flex items-center gap-2 mb-4">
            <a className="text-[#9dabb9] text-sm font-medium hover:text-white transition-colors" href="#">Home</a>
            <span className="material-symbols-outlined text-base text-[#9dabb9]">chevron_right</span>
            <span className="text-white text-sm font-medium">Article SEO Inventory</span>
          </div>

          {/* Token cấu hình tại Dashboard; chỉ chọn blog + load */}
          <div className="mb-6 flex flex-wrap items-end gap-4">
            <p className="text-[#9dabb9] text-sm">
              Haravan API — Cấu hình token tại <button type="button" onClick={onOpenDashboard} className="text-primary hover:underline">Dashboard</button>.
            </p>
            <div className="flex gap-3 items-center flex-wrap">
              <div className="min-w-[200px]">
                <label className="text-[#9dabb9] text-xs font-medium mb-1 block">Blog</label>
                <select
                  value={selectedBlogId}
                  onChange={(e) => setSelectedBlogId(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-background-dark border border-border-dark rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-primary"
                >
                  <option value="">— Chọn blog —</option>
                  {blogs.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title || b.handle || `Blog #${b.id}`}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading || !haravanAccessToken?.trim()}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2 shrink-0 disabled:opacity-50"
              >
                <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>sync</span>
                Load Articles
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-white text-4xl font-black leading-tight tracking-tight">Article SEO Inventory</h1>
              <p className="text-[#9dabb9] text-base font-normal">
                {selectedBlog
                  ? `Articles in “${selectedBlog.title || selectedBlog.handle || selectedBlog.id}”.`
                  : 'Select a blog and load articles.'}
                <span className="ml-2 px-2 py-0.5 bg-surface-dark border border-border-dark rounded text-xs">
                  {filteredArticles.length} Items
                </span>
              </p>
            </div>
            <button className="flex items-center gap-2 rounded-lg h-10 px-4 bg-surface-dark border border-border-dark text-white text-sm font-bold hover:bg-[#1f2937] transition-colors">
              <span className="material-symbols-outlined text-lg">file_download</span>
              Export CSV
            </button>
          </div>

          <div className="flex gap-3 mb-6 flex-wrap">
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-primary px-4 border border-primary/50">
              <p className="text-white text-sm font-semibold">All Articles</p>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Optimized</p>
              <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredArticles.filter((a) => getArticleSeo(a).status === 'Optimized').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Pending</p>
              <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredArticles.filter((a) => getArticleSeo(a).status === 'Pending').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">High Priority</p>
              <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {filteredArticles.filter((a) => getArticleSeo(a).status === 'High Priority').length}
              </span>
            </button>
            <button className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-surface-dark px-4 border border-border-dark hover:border-[#4b5563] transition-colors">
              <p className="text-[#9dabb9] text-sm font-medium">Published</p>
              <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold">
                {articles.filter((a) => a.published).length}
              </span>
            </button>
          </div>

          <div className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-2xl min-h-[400px]">
            {loading && articles.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="text-[#9dabb9] animate-pulse">Fetching articles...</p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <span className="material-symbols-outlined text-5xl text-[#3b4754]">article</span>
                <p className="text-[#9dabb9]">
                  {selectedBlogId === '' ? 'Select a blog above.' : searchQuery ? 'No matching articles.' : 'No articles in this blog.'}
                </p>
                <button onClick={handleRefresh} className="text-primary hover:underline">Refresh</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-dark bg-background-dark/50">
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                          Article
                        </div>
                      </th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">SEO Score</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Author</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider">Last Updated</th>
                      <th className="px-6 py-4 text-[#9dabb9] text-xs font-bold uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-dark">
                    {filteredArticles.map((article) => {
                      const seo = getArticleSeo(article);
                      return (
                      <tr key={article.id} className="hover:bg-primary/5 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <input className="rounded border-border-dark bg-background-dark text-primary focus:ring-primary" type="checkbox" />
                            <div className="size-12 rounded-lg bg-background-dark border border-border-dark shrink-0 bg-cover bg-center overflow-hidden">
                              {article.image?.src ? (
                                <img src={article.image.src} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="flex items-center justify-center w-full h-full bg-[#111418] text-[#9dabb9]">
                                  <span className="material-symbols-outlined text-lg">article</span>
                                </div>
                              )}
                            </div>
                            <div
                              className="flex flex-col cursor-pointer"
                              onClick={() => handleEdit && handleEdit(article)}
                            >
                              <span className="text-white font-semibold text-sm max-w-[280px] truncate hover:text-primary transition-colors" title={article.title}>
                                {article.title}
                              </span>
                              <span className="text-[#9dabb9] text-xs">ID: #{article.id} · Blog: {article.blog_id}</span>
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
                        <td className="px-6 py-4 text-[#9dabb9] text-sm">{article.author ?? '—'}</td>
                        <td className="px-6 py-4 text-[#9dabb9] text-sm">{getTimeAgo(article.updated_at)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit && handleEdit(article)}
                              className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-blue-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-lg shadow-primary/20"
                            >
                              Edit SEO
                            </button>
                          </div>
                        </td>
                      </tr>
                    );})}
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
