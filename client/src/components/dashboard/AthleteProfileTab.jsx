import React, { useState } from 'react';

export default function AthleteProfileTab({ athlete, onUpdateProfile }) {
  const [visibility, setVisibility] = useState('Scouts only');
  const [saved, setSaved] = useState(false);

  const completion =
    [
      athlete.fullName,
      athlete.age,
      athlete.location,
      athlete.primarySport,
      athlete.position,
    ].filter(Boolean).length * 20;

  const update = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onUpdateProfile({
      fullName: form.get('fullName'),
      location: form.get('location'),
      primarySport: form.get('primarySport'),
      position: form.get('position'),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Profile Hero Card (Navy Depth) */}
      <section className="panel-navy-depth hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-xl bg-[#0b0a09]/60 hairline-border flex items-center justify-center font-display text-3xl text-[#f59e0b] shrink-0">
              {athlete.fullName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-[#0b0a09]/60 hairline-border font-label text-xs font-medium text-[#22c55e]">
                  Verified athlete
                </span>
                <span className="px-3 py-0.5 rounded-full bg-[#0b0a09]/60 hairline-border font-label text-xs font-medium text-[#fff9f2]">
                  {athlete.primarySport || 'Vertical Jump'}
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2]">
                {athlete.fullName}
              </h2>
              <p className="font-body text-sm text-[#a8a29e]">
                {athlete.age} yrs · {athlete.gender} · {athlete.location}
              </p>
              <p className="font-body text-sm text-[#a8a29e] max-w-xl">
                Explosive multi-sport athlete building a verified performance profile through computer-vision assessments and competition results.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById('athlete-profile-form')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="btn-grad-primary px-6 py-2.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
          >
            Edit Profile
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-label text-xs">
            <span className="text-[#a8a29e]">Profile completion</span>
            <span className="font-mono text-xs text-[#f59e0b] tabular-nums">{completion}%</span>
          </div>
          <div className="w-full h-2 bg-[#0b0a09]/60 rounded-full overflow-hidden hairline-border">
            <div
              className="h-full bar-grad-primary rounded-full transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      </section>

      {/* 4 Attribute Tiles */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Current Team / Club
          </span>
          <p className="font-title text-base font-semibold text-[#fff9f2]">
            {athlete.currentTeam || 'Independent athlete'}
          </p>
        </article>
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Experience
          </span>
          <p className="font-title text-base font-semibold text-[#fff9f2]">Youth competitive</p>
        </article>
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Dominant Foot
          </span>
          <p className="font-title text-base font-semibold text-[#fff9f2]">Right</p>
        </article>
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Nationality
          </span>
          <p className="font-title text-base font-semibold text-[#fff9f2]">India</p>
        </article>
      </section>

      {/* Sport CV + Privacy & Visibility */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-xs font-medium text-[#f59e0b] uppercase">
              Athlete Information
            </span>
            <h3 className="font-headline text-xl text-[#fff9f2]">Sport CV</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#1d1a17] hairline-border rounded-lg p-3">
              <span className="font-label text-xs text-[#a8a29e] uppercase block">
                Preferred Position
              </span>
              <span className="font-title text-base font-semibold text-[#fff9f2]">
                {athlete.position || 'Long jump specialist'}
              </span>
            </div>
            <div className="bg-[#1d1a17] hairline-border rounded-lg p-3">
              <span className="font-label text-xs text-[#a8a29e] uppercase block">Coach</span>
              <span className="font-title text-base font-semibold text-[#a8a29e]">
                Add coach details
              </span>
            </div>
            <div className="bg-[#1d1a17] hairline-border rounded-lg p-3">
              <span className="font-label text-xs text-[#a8a29e] uppercase block">Height</span>
              <span className="font-title text-base font-semibold text-[#a8a29e]">Add height</span>
            </div>
            <div className="bg-[#1d1a17] hairline-border rounded-lg p-3">
              <span className="font-label text-xs text-[#a8a29e] uppercase block">Weight</span>
              <span className="font-title text-base font-semibold text-[#a8a29e]">Add weight</span>
            </div>
          </div>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-xs font-medium text-[#f59e0b] uppercase">
                Privacy &amp; Visibility
              </span>
              <h3 className="font-headline text-xl text-[#fff9f2]">
                Who can view your profile?
              </h3>
            </div>

            <select
              aria-label="Profile visibility"
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
              className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
            >
              <option>Scouts only</option>
              <option>Verified Academies &amp; Scouts</option>
              <option>Private (Only me)</option>
            </select>
          </div>
          <p className="font-body text-sm text-[#a8a29e]">
            Assessment metrics and videos follow this visibility setting.
          </p>
        </article>
      </section>

      {/* Profile Editor */}
      <section
        id="athlete-profile-form"
        className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-xs font-medium text-[#f59e0b] uppercase">
            Profile Editor
          </span>
          <h3 className="font-headline text-xl text-[#fff9f2]">
            Keep your scouting profile current
          </h3>
        </div>

        {saved && (
          <p className="bg-[#1d1a17] border border-[#22c55e]/50 text-[#22c55e] px-3 py-2 rounded-xl text-xs font-semibold">
            Profile saved successfully.
          </p>
        )}

        <form onSubmit={update} className="grid md:grid-cols-2 gap-3">
          <input
            name="fullName"
            defaultValue={athlete.fullName}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
            placeholder="Full name"
          />
          <input
            name="location"
            defaultValue={athlete.location}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
            placeholder="Location"
          />
          <input
            name="primarySport"
            defaultValue={athlete.primarySport}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
            placeholder="Primary sport"
          />
          <input
            name="position"
            defaultValue={athlete.position}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
            placeholder="Position / role"
          />
          <button
            type="submit"
            className="btn-grad-primary py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] md:col-span-2 hover:opacity-90 transition cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      </section>
    </div>
  );
}
