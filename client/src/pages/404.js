import React from 'react';
import Link from 'next/link';
import AppIcon from '../components/ui/AppIcon';

export default function Custom404() {
  return (
    <div className="min-h-screen bg-[#06121a] text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="kp-card p-8 max-w-md w-full">
        <div className="mb-3">
          <AppIcon name="warning" size={34} className="mx-auto text-[#ffc75b]" />
        </div>
        <h1 className="text-2xl font-black mb-2">404 — Page Not Found</h1>
        <p className="text-sm text-[#a1afc7] mb-6">
          The page you are looking for could not be found.
        </p>
        <Link href="/" className="kp-button inline-block py-2.5 px-5 text-sm w-full">
          Return to Athlete Dashboard
        </Link>
      </div>
    </div>
  );
}
