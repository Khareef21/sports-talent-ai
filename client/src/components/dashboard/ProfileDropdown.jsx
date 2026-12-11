import React, { useEffect, useRef, useState } from 'react';
import AppIcon from '../ui/AppIcon';

export default function ProfileDropdown({ athlete, onSelectTab, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!athlete) return null;

  const initials =
    (athlete.fullName || 'Athlete')
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'A';

  const select = (tab) => {
    setOpen(false);
    onSelectTab?.(tab);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2.5 rounded-xl bg-[#151311] hairline-border px-3 py-1.5 text-left transition hover:bg-[#1d1a17] hover:border-[#f59e0b]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]/60 cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1d1a17] hairline-border font-mono text-xs font-semibold text-[#f59e0b] shrink-0">
          {initials}
        </span>
        <span className="hidden md:block min-w-0">
          <span className="block max-w-[120px] truncate text-xs font-semibold text-[#fff9f2] leading-tight">
            {athlete.fullName}
          </span>
          <span className="block max-w-[120px] truncate text-[10px] text-[#a8a29e] leading-tight">
            {athlete.primarySport || 'Athlete'}
          </span>
        </span>
        <AppIcon
          name="chevron"
          size={14}
          className={`text-[#a8a29e] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="kp-dropdown-enter absolute right-0 top-full z-[60] mt-2 w-56 overflow-hidden rounded-2xl hairline-border bg-[#151311] p-1.5 shadow-2xl"
          role="menu"
        >
          <div className="border-b border-[rgba(255,249,242,0.08)] px-3 py-3">
            <p className="truncate text-sm font-bold text-[#fff9f2]">{athlete.fullName}</p>
            <p className="truncate text-[11px] text-[#a8a29e]">{athlete.location || 'Athlete Portal'}</p>
          </div>
          <button type="button" role="menuitem" onClick={() => select('profile')} className="kp-dropdown-item cursor-pointer">
            <AppIcon name="userCircle" size={16} /><span>Account profile</span>
          </button>
          <button type="button" role="menuitem" onClick={() => select('settings')} className="kp-dropdown-item cursor-pointer">
            <AppIcon name="settings" size={16} /><span>Settings</span>
          </button>
          <div className="my-1 border-t border-[rgba(255,249,242,0.08)]" />
          <button type="button" role="menuitem" onClick={onLogout} className="kp-dropdown-item text-[#f87171] hover:text-[#fca5a5] cursor-pointer">
            <AppIcon name="logout" size={16} /><span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
