import React from 'react';
import AppIcon from '../ui/AppIcon';

export const NAV_SECTIONS = [
  [
    { id: 'overview', label: 'Dashboard', icon: 'dashboard' },
  ],
  [
    { id: 'athletes', label: 'Athletes', icon: 'users' },
    { id: 'assessments', label: 'Assessments', icon: 'clipboard' },
    { id: 'performance', label: 'Performance', icon: 'trend' },
    { id: 'opportunities', label: 'Opportunities', icon: 'trophy' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ],
  [
    { id: 'profile', label: 'Account profile', icon: 'userCircle' },
  ],
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flat();

export default function NavigationSidebar({ activeTab, onSelectTab }) {
  return (
    <aside
      className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0b0a09] hairline-border border-t-0 border-b-0 border-l-0 py-6 px-4"
      aria-label="Sidebar navigation"
    >
      <nav className="flex flex-col flex-1" aria-label="Main navigation">
        {NAV_SECTIONS.map((group, groupIndex) => (
          <React.Fragment key={groupIndex}>
            {groupIndex > 0 && (
              <div className="my-3 border-t border-[rgba(255,249,242,0.08)]" />
            )}
            <div className="space-y-1">
              {group.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#1d1a17] hairline-border text-[#fff9f2]'
                        : 'text-[#a8a29e] hover:text-[#fff9f2] hover:bg-[#151311]'
                    }`}
                  >
                    <AppIcon
                      name={item.icon}
                      size={18}
                      className={isActive ? 'text-[#f59e0b]' : 'text-[#a8a29e]'}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </React.Fragment>
        ))}
      </nav>
    </aside>
  );
}
