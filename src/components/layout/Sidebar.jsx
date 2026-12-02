import React from 'react';
import { NavLink } from 'react-router-dom';
import { Leaf, ChevronLeft, ChevronRight, X, ShieldCheck } from 'lucide-react';
import { NAV_ITEMS } from './navItems';

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1.5" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-[15px] font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#24845B] text-white shadow-sm font-semibold'
                  : 'text-[#68756B] hover:bg-[#E4EFE3] hover:text-[#204C35]'
              } ${collapsed && !isMobile ? 'justify-center px-2.5' : ''}`
            }
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <Icon className="w-[19px] h-[19px] shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-[#E6EBE3] shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[82px]' : 'w-[276px]'
        }`}
      >
        <div className="h-[72px] px-4 flex items-center justify-between border-b border-[#E6EBE3]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#24845B] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-lg font-extrabold tracking-tight text-[#204C35] leading-none">
                  CropGuard
                </p>
                <p className="text-[13px] text-[#68756B] mt-1 truncate">Botanical AI Suite</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-xl text-[#68756B] hover:bg-[#E4EFE3] hover:text-[#204C35] transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavLinks(false)}

        {!collapsed && (
          <div className="p-4 m-3.5 rounded-2xl bg-[#F3F5EA] border border-[#E6EBE3]">
            <div className="flex items-center gap-2 text-[#204C35] font-bold text-[13px]">
              <ShieldCheck className="w-4 h-4 text-[#24845B] shrink-0" />
              <span>100% Local &amp; Private</span>
            </div>
            <p className="text-[13px] text-[#68756B] mt-1 leading-relaxed">
              In-browser image analysis &amp; offline agronomy tools.
            </p>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E2C23]/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#E6EBE3] shadow-2xl">
            <div className="h-[72px] px-4 flex items-center justify-between border-b border-[#E6EBE3]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#24845B] text-white flex items-center justify-center">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[#204C35] leading-none">CropGuard</p>
                  <p className="text-[13px] text-[#68756B] mt-1">Botanical AI Suite</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl text-[#68756B] hover:bg-[#E4EFE3]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      )}
    </>
  );
}
