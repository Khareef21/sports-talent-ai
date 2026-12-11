import React from 'react';
import AppIcon from '../ui/AppIcon';
import BrandLogo from '../ui/BrandLogo';
import ProfileDropdown from './ProfileDropdown';
import { ALL_NAV_ITEMS } from './NavigationSidebar';

export default function AthleteNavHeader({
  activeTab,
  onSelectTab,
  athlete,
  onLogout,
  onStartAssessment,
}) {
  return (
    <header className="bg-[#0b0a09] hairline-border border-t-0 border-x-0 sticky top-0 z-40">
      <div className="px-4 sm:px-6">
        {/* Main Top Bar */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl overflow-hidden hairline-border bg-black shrink-0">
              <BrandLogo width={72} height={48} priority />
            </div>

            <div className="flex flex-col">
              <h1 className="font-title text-base font-semibold text-[#fff9f2] leading-tight">
                AthleteX
              </h1>
              <p className="font-label text-[10px] tracking-[0.2em] text-[#a8a29e] uppercase leading-tight">
                Athlete Portal
              </p>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartAssessment}
              className="btn-grad-primary py-2 px-4 rounded-xl text-xs font-semibold text-[#fff9f2] hidden sm:inline-flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
            >
              <AppIcon name="plus" size={15} strokeWidth={2.5} />
              <span>New Assessment</span>
            </button>

            <ProfileDropdown
              athlete={athlete}
              onSelectTab={(tabId) => onSelectTab(tabId)}
              onLogout={onLogout}
            />
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-[rgba(255,249,242,0.08)] no-scrollbar">
          {ALL_NAV_ITEMS.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-md whitespace-nowrap transition ${
                  isActive
                    ? 'bg-[#1d1a17] text-[#f59e0b] hairline-border'
                    : 'text-[#a8a29e]'
                }`}
              >
                <AppIcon name={tab.icon} size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}