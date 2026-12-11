import React from 'react';
import BrandLogo from '../ui/BrandLogo';

export default function Navbar() {
  return (
    <header className="kp-nav">
      <div className="kp-nav-inner">
        <a href="#top" className="kp-brand" aria-label="AthleteX home">
          <span className="rounded-xl overflow-hidden border border-[#1d2a3d] bg-black shrink-0"><BrandLogo width={72} height={48} priority /></span>
          <span className="kp-brand-stack">
            <span className="kp-brand-name">AthleteX</span>
            <span className="kp-brand-sub">Athlete Portal</span>
          </span>
        </a>

        <nav className="kp-nav-links" aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#assessment">Assessment</a>
          <a href="#discover">Discover Talent</a>
          <a href="#scout">Scouts</a>
          <a href="#ai-lab">AI Lab</a>
          <a href="#about">About</a>
        </nav>

        <div className="flex items-center gap-3">
          <button className="kp-button-ghost hidden sm:inline-flex">Log in</button>
          <button className="kp-button">Start Assessment</button>
        </div>
      </div>
    </header>
  );
}
