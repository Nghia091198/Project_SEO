import React from 'react';

export const PublishModal: React.FC = () => {
  return (
    <div className="relative w-full h-full bg-background-dark font-display text-white overflow-hidden">
      {/* Background Simulation (The dashboard behind the modal) */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-20 pointer-events-none">
        <div className="px-40 flex flex-col py-10 max-w-[1200px] mx-auto">
          <div className="h-8 w-48 bg-gray-700 rounded mb-8"></div>
          <div className="grid grid-cols-3 gap-6 mb-10">
            <div className="h-32 bg-gray-800 rounded-lg"></div>
            <div className="h-32 bg-gray-800 rounded-lg"></div>
            <div className="h-32 bg-gray-800 rounded-lg"></div>
          </div>
          <div className="space-y-4">
            <div className="h-12 bg-gray-800 rounded w-full"></div>
            <div className="h-12 bg-gray-800 rounded w-full"></div>
            <div className="h-12 bg-gray-800 rounded w-full"></div>
            <div className="h-12 bg-gray-800 rounded w-full"></div>
          </div>
        </div>
      </div>

      {/* Modal Overlay Backdrop */}
      <div className="absolute inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
        {/* Modal Container */}
        <div className="relative w-full max-w-[640px] bg-[#111418] border border-[#3b4754] rounded-xl shadow-2xl flex flex-col overflow-hidden">
          {/* Close Button */}
          <button className="absolute top-4 right-4 text-[#9dabb9] hover:text-white transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>

          {/* PageHeading Component Style */}
          <div className="p-6 pb-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-white tracking-light text-[28px] font-bold leading-tight">Ready to Publish?</h2>
              <p className="text-[#9dabb9] text-sm font-normal leading-normal">
                Review the SEO optimizations before applying them to your Haravan store.
              </p>
            </div>
          </div>

          {/* Content Area (Scrollable if needed) */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
            {/* Stats Component Style */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1 rounded-lg p-4 border border-[#3b4754] bg-[#1a2026]">
                <p className="text-[#9dabb9] text-xs font-medium uppercase tracking-wider">Products</p>
                <p className="text-white text-xl font-bold">24 changes</p>
                <p className="text-[#0bda5b] text-xs font-medium">+0%</p>
              </div>
              <div className="flex flex-col gap-1 rounded-lg p-4 border border-[#3b4754] bg-[#1a2026]">
                <p className="text-[#9dabb9] text-xs font-medium uppercase tracking-wider">Collections</p>
                <p className="text-white text-xl font-bold">5 changes</p>
                <p className="text-[#0bda5b] text-xs font-medium">+0%</p>
              </div>
              <div className="flex flex-col gap-1 rounded-lg p-4 border border-[#3b4754] bg-[#1a2026]">
                <p className="text-[#9dabb9] text-xs font-medium uppercase tracking-wider">SEO Score</p>
                <p className="text-white text-xl font-bold">+12%</p>
                <p className="text-[#0bda5b] text-xs font-medium">Predicted</p>
              </div>
            </div>

            {/* SectionHeader Component Style */}
            <div className="border-t border-[#3b4754] pt-4">
              <h3 className="text-white text-base font-bold leading-tight tracking-tight mb-2">Summary of Changes</h3>
              {/* DescriptionList Component Style */}
              <div className="bg-[#1a2026]/50 rounded-lg px-4 py-2 border border-[#3b4754]/50">
                <div className="flex justify-between gap-x-6 py-2 border-b border-[#3b4754]/30">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">title</span>
                    <p className="text-[#9dabb9] text-sm font-normal">Meta Titles Updated</p>
                  </div>
                  <p className="text-white text-sm font-medium">15 items</p>
                </div>
                <div className="flex justify-between gap-x-6 py-2 border-b border-[#3b4754]/30">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">image</span>
                    <p className="text-[#9dabb9] text-sm font-normal">Alt Text Added</p>
                  </div>
                  <p className="text-white text-sm font-medium">12 items</p>
                </div>
                <div className="flex justify-between gap-x-6 py-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">key</span>
                    <p className="text-[#9dabb9] text-sm font-normal">Keyword Density</p>
                  </div>
                  <p className="text-[#0bda5b] text-sm font-medium">Optimized</p>
                </div>
              </div>
            </div>

            {/* ActionPanel (Warning Style) */}
            <div className="flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary mt-0.5">info</span>
                <div className="flex flex-col gap-1">
                  <p className="text-white text-sm font-bold leading-tight">Live Store Update</p>
                  <p className="text-[#9dabb9] text-xs font-normal leading-normal">
                    This action will immediately update your Haravan store metadata. Changes usually propagate within a few minutes across global search engines.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-[#3b4754] bg-[#15191e]">
            <button className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-lg h-10 px-4 border border-[#3b4754] text-white text-sm font-medium hover:bg-[#1a2026] transition-colors">
              Discard
            </button>
            <button className="flex min-w-[140px] cursor-pointer items-center justify-center rounded-lg h-10 px-5 bg-primary text-white text-sm font-semibold hover:bg-[#1380ec]/90 transition-all shadow-[0_0_15px_rgba(19,127,236,0.3)]">
              <span className="material-symbols-outlined text-sm mr-2">publish</span>
              Publish Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};