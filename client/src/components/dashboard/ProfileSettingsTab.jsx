import React, { useEffect, useState } from 'react';
import AppIcon from '../ui/AppIcon';

const PREFS_KEY = 'sports_talent_workspace_prefs';

export default function ProfileSettingsTab({ athlete, onUpdateProfile, onLogout }) {
  const [form, setForm] = useState({
    fullName: athlete.fullName || '',
    age: athlete.age || '',
    gender: athlete.gender || 'Male',
    location: athlete.location || '',
    primarySport: athlete.primarySport || 'Basketball',
    position: athlete.position || '',
  });

  const [prefs, setPrefs] = useState({
    jumpUnit: 'Inches (in) + cm secondary',
    benchmarkCohort: 'Male · 18–22 (Collegiate)',
    targetFps: '60 FPS (Standard Combine)',
    captureRes: '1080p (1920x1080)',
    autoSkeleton: true,
    anonymizeExports: true,
    localProcessing: true,
  });

  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        setPrefs((prev) => ({ ...prev, ...JSON.parse(raw) }));
      }
    } catch {
      // ignore malformed preferences
    }
  }, []);

  const handleSave = (e) => {
    e?.preventDefault();
    onUpdateProfile(form);
    if (typeof window !== 'undefined') {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    }
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Workspace &amp; Calibration
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] text-[#fff9f2]">Settings</h2>
        </div>

        <button
          type="submit"
          className="btn-grad-primary px-5 py-2.5 rounded-xl font-label text-xs font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
        >
          Save Changes
        </button>
      </div>

      {savedMsg && (
        <div className="bg-[#151311] border border-[#22c55e]/50 text-[#22c55e] rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <AppIcon name="check" size={14} />
          <span>Profile and calibration preferences saved successfully.</span>
        </div>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: Account, Academy/Sport, Data & Privacy */}
        <div className="flex flex-col gap-6">
          <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-xl text-[#fff9f2]">Account Settings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-name" className="font-label text-xs text-[#a8a29e]">
                  Athlete / Scout Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-location" className="font-label text-xs text-[#a8a29e]">
                  State / District
                </label>
                <input
                  id="settings-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-age" className="font-label text-xs text-[#a8a29e]">
                  Age
                </label>
                <input
                  id="settings-age"
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-mono text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-gender" className="font-label text-xs text-[#a8a29e]">
                  Division / Gender
                </label>
                <select
                  id="settings-gender"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
          </article>

          <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-xl text-[#fff9f2]">Sport &amp; Combine Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-sport" className="font-label text-xs text-[#a8a29e]">
                  Primary Sport
                </label>
                <input
                  id="settings-sport"
                  type="text"
                  value={form.primarySport}
                  onChange={(e) => setForm({ ...form, primarySport: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="settings-position" className="font-label text-xs text-[#a8a29e]">
                  Position / Role
                </label>
                <input
                  id="settings-position"
                  type="text"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
            </div>
          </article>

          <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-xl text-[#fff9f2]">Data &amp; Privacy</h3>
            <label className="flex items-center justify-between gap-4 bg-[#1d1a17] hairline-border rounded-lg p-3 cursor-pointer">
              <div>
                <span className="font-label text-sm font-semibold text-[#fff9f2] block">
                  Anonymize Video Exports
                </span>
                <span className="font-body text-xs text-[#a8a29e]">
                  Strip athlete names from shared skeletal overlays
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.anonymizeExports}
                onChange={(e) => setPrefs({ ...prefs, anonymizeExports: e.target.checked })}
                className="w-4 h-4 rounded accent-[#f59e0b]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 bg-[#1d1a17] hairline-border rounded-lg p-3 cursor-pointer">
              <div>
                <span className="font-label text-sm font-semibold text-[#fff9f2] block">
                  Local-First Pose Processing
                </span>
                <span className="font-body text-xs text-[#a8a29e]">
                  Keep raw video frames on-device after telemetry extraction
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.localProcessing}
                onChange={(e) => setPrefs({ ...prefs, localProcessing: e.target.checked })}
                className="w-4 h-4 rounded accent-[#f59e0b]"
              />
            </label>

            <div className="pt-3 hairline-border border-b-0 border-x-0 flex items-center justify-between gap-3">
              <span className="font-body text-xs text-[#a8a29e]">
                Signed in as {athlete.fullName}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="bg-[#1d1a17] hairline-border px-4 py-2 rounded-xl font-label text-xs font-semibold text-[#f59e0b] hover:bg-[#0b0a09] transition cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </article>
        </div>

        {/* Right Column: User Preferences & Camera Preferences */}
        <div className="flex flex-col gap-6">
          <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-xl text-[#fff9f2]">User Preferences</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="pref-units" className="font-label text-xs text-[#a8a29e]">
                  Primary Jump Unit
                </label>
                <select
                  id="pref-units"
                  value={prefs.jumpUnit}
                  onChange={(e) => setPrefs({ ...prefs, jumpUnit: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option>Inches (in) + cm secondary</option>
                  <option>Centimeters (cm) + in secondary</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="pref-cohort" className="font-label text-xs text-[#a8a29e]">
                  Default Benchmark Cohort
                </label>
                <select
                  id="pref-cohort"
                  value={prefs.benchmarkCohort}
                  onChange={(e) => setPrefs({ ...prefs, benchmarkCohort: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option>Male · 18–22 (Collegiate)</option>
                  <option>Female · 18–22 (Collegiate)</option>
                  <option>Male · 15–17 (Varsity)</option>
                </select>
              </div>
            </div>
          </article>

          <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-xl text-[#fff9f2]">Camera Preferences</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="cam-fps" className="font-label text-xs text-[#a8a29e]">
                  Target Frame Rate
                </label>
                <select
                  id="cam-fps"
                  value={prefs.targetFps}
                  onChange={(e) => setPrefs({ ...prefs, targetFps: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-mono text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option>60 FPS (Standard Combine)</option>
                  <option>120 FPS (High-Speed Lab)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="cam-res" className="font-label text-xs text-[#a8a29e]">
                  Capture Resolution
                </label>
                <select
                  id="cam-res"
                  value={prefs.captureRes}
                  onChange={(e) => setPrefs({ ...prefs, captureRes: e.target.value })}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-mono text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option>1080p (1920x1080)</option>
                  <option>4K (3840x2160)</option>
                </select>
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 bg-[#1d1a17] hairline-border rounded-lg p-3 cursor-pointer">
              <div>
                <span className="font-label text-sm font-semibold text-[#fff9f2] block">
                  Auto-Enable Pose Skeleton Overlay
                </span>
                <span className="font-body text-xs text-[#a8a29e]">
                  Display 17-keypoint overlay by default during Quality Check
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.autoSkeleton}
                onChange={(e) => setPrefs({ ...prefs, autoSkeleton: e.target.checked })}
                className="w-4 h-4 rounded accent-[#f59e0b]"
              />
            </label>
          </article>
        </div>
      </section>
    </form>
  );
}
