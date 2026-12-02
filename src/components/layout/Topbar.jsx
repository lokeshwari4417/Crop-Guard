import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ScanSearch, CheckCircle2 } from 'lucide-react';
import { NAV_ITEMS } from './navItems';

export function Topbar({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname) || NAV_ITEMS[0];

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 5);
  }, [query]);

  return (
    <header className="h-[72px] bg-white/95 backdrop-blur-sm border-b border-[#E6EBE3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2.5 rounded-xl border border-[#E6EBE3] text-[#1E2C23] hover:bg-[#E4EFE3] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#68756B] hidden sm:block leading-none mb-0.5">
            {currentNav.group}
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#204C35] truncate leading-tight">
            {currentNav.label}
          </h2>
        </div>
      </div>

      {/* Quick Module Search */}
      <div className="relative flex-1 max-w-xs hidden md:block">
        <div className="relative">
          <Search className="w-4 h-4 text-[#68756B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder="Jump to module..."
            aria-label="Jump to module"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F6F8F2] border border-[#E6EBE3] text-sm text-[#1E2C23] placeholder:text-[#68756B] focus:bg-white focus:border-[#24845B] outline-none transition-colors"
          />
        </div>
        {focused && searchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white border border-[#E6EBE3] rounded-2xl shadow-xl py-2 z-30">
            {searchResults.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onMouseDown={() => {
                    navigate(item.path);
                    setQuery('');
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] font-medium text-[#1E2C23] hover:bg-[#E4EFE3] flex items-center gap-3 cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[#24845B]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E4EFE3] text-[#204C35] border border-[#A7C4A0]/50 text-[13px] font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#24845B]" />
          <span className="hidden sm:inline">Local Analysis Ready</span>
        </span>
        <button
          type="button"
          onClick={() => navigate('/disease-detection')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#24845B] text-white text-[15px] font-semibold hover:bg-[#1d6d4b] transition-colors shadow-sm cursor-pointer"
        >
          <ScanSearch className="w-4 h-4" />
          <span className="hidden sm:inline">Scan Leaf</span>
        </button>
      </div>
    </header>
  );
}
