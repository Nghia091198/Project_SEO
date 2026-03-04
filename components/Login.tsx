import React from 'react';

export const Login: React.FC = () => {
  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col font-display w-full absolute top-0 left-0 z-50">
      {/* Top Navigation Bar */}
      <header className="w-full flex items-center justify-between whitespace-nowrap border-b border-solid border-[#e5e7eb] dark:border-b-[#283039] px-6 lg:px-10 py-3 bg-white dark:bg-background-dark z-10">
        <div className="flex items-center gap-4 text-primary dark:text-white">
          <div className="size-6 text-primary">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 4H17.3334V17.3334H30.6666V30.6666H44V44H4V4Z" fill="currentColor"></path>
            </svg>
          </div>
          <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">SEO AI SaaS</h2>
        </div>
        <div className="flex gap-2">
          <button className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-colors">
            <span className="truncate">Sign Up</span>
          </button>
          <button className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-gray-200 dark:bg-[#283039] text-gray-900 dark:text-white text-sm font-bold leading-normal tracking-[0.015em] hover:bg-gray-300 dark:hover:bg-[#343e49] transition-colors">
            <span className="truncate">Contact Support</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[480px] flex flex-col items-center">
          {/* Login Card */}
          <div className="w-full bg-white dark:bg-[#1c2127] border border-gray-200 dark:border-border-dark rounded-xl shadow-xl p-8 lg:p-10">
            {/* Headline & Body Text */}
            <div className="mb-8">
              <h1 className="text-gray-900 dark:text-white tracking-tight text-[32px] font-bold leading-tight text-center pb-2">Welcome back</h1>
              <p className="text-gray-600 dark:text-gray-400 text-base font-normal leading-normal text-center">Manage your Haravan store's SEO with AI</p>
            </div>
            {/* Form Fields */}
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              {/* Email TextField */}
              <div className="flex flex-col gap-2">
                <label className="flex flex-col w-full">
                  <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Email Address</p>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-4 text-gray-400">mail</span>
                    <input className="form-input flex w-full rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-300 dark:border-border-dark bg-gray-50 dark:bg-[#1c2127] h-14 placeholder:text-gray-400 dark:placeholder:text-[#9dabb9] pl-12 pr-4 text-base font-normal" placeholder="Enter your store email" type="email" />
                  </div>
                </label>
              </div>
              {/* Password TextField */}
              <div className="flex flex-col gap-2">
                <label className="flex flex-col w-full">
                  <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Password</p>
                  <div className="flex w-full items-stretch rounded-lg group">
                    <div className="relative flex flex-1 items-center">
                      <span className="material-symbols-outlined absolute left-4 text-gray-400">lock</span>
                      <input className="form-input flex w-full rounded-l-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-gray-300 dark:border-border-dark bg-gray-50 dark:bg-[#1c2127] h-14 placeholder:text-gray-400 dark:placeholder:text-[#9dabb9] pl-12 pr-2 text-base font-normal border-r-0" placeholder="Enter your password" type="password" />
                    </div>
                    <button className="text-gray-400 dark:text-[#9dabb9] flex border border-gray-300 dark:border-border-dark bg-gray-50 dark:bg-[#1c2127] items-center justify-center px-4 rounded-r-lg border-l-0 hover:text-primary transition-colors" type="button">
                      <span className="material-symbols-outlined">visibility</span>
                    </button>
                  </div>
                </label>
              </div>
              {/* Utility Links */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input className="rounded border-gray-300 dark:border-border-dark bg-gray-50 dark:bg-[#1c2127] text-primary focus:ring-primary" type="checkbox" />
                  <span className="text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-white transition-colors">Remember me</span>
                </label>
                <a className="text-primary font-medium hover:underline" href="#">Forgot password?</a>
              </div>
              {/* Primary Action Button */}
              <button className="w-full flex items-center justify-center rounded-lg h-14 bg-primary text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-[0.98]" type="submit">
                Sign In
              </button>
            </form>
            {/* Footer Links Inside Card */}
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-[#283039] text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Don't have an account? 
                <a className="text-primary font-semibold hover:underline ml-1" href="#">Get started</a>
              </p>
            </div>
          </div>
          {/* Global Footer Links */}
          <div className="mt-8 flex gap-6 text-sm font-medium text-gray-500 dark:text-gray-500">
            <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="hover:text-primary transition-colors" href="#">Contact Support</a>
          </div>
        </div>
      </main>
      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden opacity-20 dark:opacity-40">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary blur-[120px]"></div>
        <div className="absolute top-[60%] -right-[5%] w-[30%] h-[30%] rounded-full bg-primary/40 blur-[100px]"></div>
      </div>
    </div>
  );
};