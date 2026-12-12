import React from 'react';
import AppIcon from '../components/ui/AppIcon';

export default function Custom404() {
  return (
    <div className="min-h-screen bg-[#0b0a09] text-[#fff9f2] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-[#151311] hairline-border rounded-xl p-8 max-w-md w-full">
        <div className="mb-3">
          <AppIcon name="warning" size={34} className="mx-auto text-[#f59e0b]" />
        </div>
        <h1 className="font-headline text-2xl mb-2">404 — Page Not Found</h1>
        <p className="text-sm text-[#a8a29e] mb-6">
          The page you are looking for could not be found.
        </p>
        <button
          type="button"
          onClick={() => window.location.assign('/')}
          className="btn-grad-primary inline-block py-2.5 px-5 rounded-xl text-sm font-semibold text-[#fff9f2] w-full cursor-pointer"
        >
          Return to Athlete Dashboard
        </button>
      </div>
    </div>
  );
}
