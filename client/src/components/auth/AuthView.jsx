import React, { useState } from 'react';

const PRIMARY_SPORTS_OPTIONS = [
  'Vertical Jump',
  'Long Jump',
  'Others',
];

export default function AuthView({ onAuthenticate, onLogin }) {
  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [form, setForm] = useState({
    fullName: '',
    age: '',
    gender: 'Male',
    location: '',
    primarySport: 'Vertical Jump',
    role: 'athlete',
    recruiterId: '',
    organizationName: '',
    organizationType: 'Scouting organization',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, val) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!form.fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (form.role === 'athlete') {
      const ageNum = parseInt(form.age, 10);
      if (!form.age || isNaN(ageNum) || ageNum < 5 || ageNum > 80) {
        newErrors.age = 'Enter a valid age (5–80).';
      }
    }
    if (!form.location.trim()) newErrors.location = 'State/District is required.';
    if (form.role === 'scout' && !form.recruiterId.trim()) newErrors.recruiterId = 'Recruiter ID is required.';
    if (form.role === 'scout' && !form.organizationName.trim()) newErrors.organizationName = 'Organization name is required.';
    if (form.role === 'athlete' && !form.primarySport) newErrors.primarySport = 'Primary sport is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onAuthenticate({
      ...form,
      position: '', // position removed per instructions
    });
  };

  const handleQuickLogin = (e) => {
    e.preventDefault();
    if (form.role === 'scout' && !form.recruiterId.trim()) {
      setErrors({ recruiterId: 'Recruiter ID is required to log in.' });
      return;
    }
    if (!form.fullName.trim()) {
      setErrors({ fullName: 'Enter your registered name to log in.' });
      return;
    }
    const profile = onLogin?.({
      fullName: form.fullName.trim(),
      role: form.role,
      recruiterId: form.recruiterId.trim(),
    });
    if (!profile) {
      setErrors({ fullName: 'No matching saved profile was found.' });
    }
  };

  const inputClass =
    'w-full rounded-xl bg-[#1d1a17] hairline-border px-4 py-3 font-body text-sm text-[#fff9f2] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#f59e0b] focus:ring-2 focus:ring-[#f59e0b]/25 transition';
  const labelClass = 'font-label text-xs font-medium text-[#a8a29e] mb-1.5 block';

  return (
    <section
      aria-label={mode === 'signup' ? 'Portal Profile Registration' : 'Athlete Portal Sign In'}
      className="w-full max-w-[540px] mx-auto bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6"
    >
      {/* Card Header + Mode Toggle */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[rgba(255,249,242,0.08)]">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" aria-hidden="true" />
            <span className="font-label text-xs font-medium text-[#22c55e] uppercase tracking-wider">
              Authenticated Portal
            </span>
          </div>
          <h2 className="font-headline text-2xl sm:text-[28px] sm:leading-[34px] text-[#fff9f2]">
            {mode === 'signup' ? 'Create Your Portal Profile' : 'Athlete Sign In'}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Portal Authentication Mode"
          className="bg-[#1d1a17] hairline-border rounded-lg p-1 inline-flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => setMode('signup')}
            className={`px-3 py-1.5 rounded-md font-label text-xs transition cursor-pointer ${
              mode === 'signup'
                ? 'btn-grad-primary font-semibold text-[#fff9f2]'
                : 'font-medium text-[#a8a29e] hover:text-[#fff9f2]'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => setMode('login')}
            className={`px-3 py-1.5 rounded-md font-label text-xs transition cursor-pointer ${
              mode === 'login'
                ? 'btn-grad-primary font-semibold text-[#fff9f2]'
                : 'font-medium text-[#a8a29e] hover:text-[#fff9f2]'
            }`}
          >
            Log In
          </button>
        </div>
      </div>

      {mode === 'signup' ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="signup-portal-type" className={labelClass}>
              Portal Type *
            </label>
            <select
              id="signup-portal-type"
              value={form.role}
              onChange={(e) => handleChange('role', e.target.value)}
              className={inputClass}
            >
              <option value="athlete">Athlete</option>
              <option value="scout">Scouting Team</option>
            </select>
          </div>

          <div>
            <label htmlFor="signup-full-name" className={labelClass}>
              Full Name *
            </label>
            <input
              id="signup-full-name"
              type="text"
              placeholder="e.g. Rahul Sharma"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className={inputClass}
            />
            {errors.fullName && <p className="text-xs text-[#f87171] mt-1.5">{errors.fullName}</p>}
          </div>

          {form.role === 'athlete' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="signup-age" className={labelClass}>
                  Age *
                </label>
                <input
                  id="signup-age"
                  type="number"
                  min="5"
                  max="80"
                  placeholder="e.g. 18"
                  value={form.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className={`${inputClass} tabular-nums`}
                />
                {errors.age && <p className="text-xs text-[#f87171] mt-1.5">{errors.age}</p>}
              </div>

              <div>
                <label htmlFor="signup-gender" className={labelClass}>
                  Gender *
                </label>
                <select
                  id="signup-gender"
                  value={form.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className={inputClass}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="signup-location" className={labelClass}>
              State / District *
            </label>
            <input
              id="signup-location"
              type="text"
              placeholder="e.g. Bangalore, Karnataka"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className={inputClass}
            />
            {errors.location && <p className="text-xs text-[#f87171] mt-1.5">{errors.location}</p>}
          </div>

          {form.role === 'scout' && (
            <div>
              <label htmlFor="signup-recruiter-id" className={labelClass}>
                Recruiter ID *
              </label>
              <input
                id="signup-recruiter-id"
                type="text"
                placeholder="e.g. REC-1024"
                value={form.recruiterId}
                onChange={(e) => handleChange('recruiterId', e.target.value)}
                className={inputClass}
              />
              {errors.recruiterId && <p className="text-xs text-[#f87171] mt-1.5">{errors.recruiterId}</p>}
            </div>
          )}

          {form.role === 'scout' && (
            <div>
              <label htmlFor="signup-organization" className={labelClass}>
                Organization Name *
              </label>
              <input
                id="signup-organization"
                type="text"
                placeholder="e.g. Horizon Talent Group"
                value={form.organizationName}
                onChange={(e) => handleChange('organizationName', e.target.value)}
                className={inputClass}
              />
              {errors.organizationName && (
                <p className="text-xs text-[#f87171] mt-1.5">{errors.organizationName}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="signup-sport" className={labelClass}>
              Primary Sport *
            </label>
            <select
              id="signup-sport"
              value={form.primarySport}
              onChange={(e) => handleChange('primarySport', e.target.value)}
              className={inputClass}
            >
              {PRIMARY_SPORTS_OPTIONS.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="btn-grad-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] cursor-pointer"
            >
              <span>Create Profile</span>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleQuickLogin} className="flex flex-col gap-4">
          <div>
            <label htmlFor="login-portal-type" className={labelClass}>
              Portal Type
            </label>
            <select
              id="login-portal-type"
              value={form.role}
              onChange={(e) => handleChange('role', e.target.value)}
              className={inputClass}
            >
              <option value="athlete">Athlete</option>
              <option value="scout">Scouting Team</option>
            </select>
          </div>

          <p className="font-body text-sm text-[#a8a29e]">
            {form.role === 'scout'
              ? 'Use your recruiter credentials to access the scouting workspace.'
              : 'Enter your registered name to access your athlete dashboard and past performance records.'}
          </p>

          <div>
            <label htmlFor="login-athlete-name" className={labelClass}>
              {form.role === 'scout' ? 'Recruiter Name' : 'Athlete Name'}
            </label>
            <input
              id="login-athlete-name"
              type="text"
              placeholder="Enter your registered name"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className={inputClass}
            />
            {errors.fullName && <p className="text-xs text-[#f87171] mt-1.5">{errors.fullName}</p>}
          </div>

          {form.role === 'scout' && (
            <div>
              <label htmlFor="login-recruiter-id" className={labelClass}>
                Recruiter ID
              </label>
              <input
                id="login-recruiter-id"
                type="text"
                placeholder="e.g. REC-1024"
                value={form.recruiterId}
                onChange={(e) => handleChange('recruiterId', e.target.value)}
                className={inputClass}
              />
              {errors.recruiterId && <p className="text-xs text-[#f87171] mt-1.5">{errors.recruiterId}</p>}
            </div>
          )}

          <div className="pt-2 flex flex-col items-center gap-4">
            <button
              type="submit"
              className="btn-grad-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] cursor-pointer"
            >
              <span>{form.role === 'scout' ? 'Log In to Scout Workspace' : 'Log In to Dashboard'}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMode('signup')}
              className="font-label text-sm font-semibold text-[#f59e0b] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded cursor-pointer"
            >
              Don&apos;t have an account? Create one now
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
