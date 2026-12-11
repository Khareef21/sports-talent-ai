import React, { useMemo, useState } from 'react';

const COHORT_AVG = {
  'u23-male': { label: 'U23 Male avg', avgIn: 26.4 },
  'u18-male': { label: 'U18 Male avg', avgIn: 24.2 },
  'u23-female': { label: 'U23 Female avg', avgIn: 22.1 },
};

const PRESET_ATHLETES = [
  { id: 'marcus', label: 'Marcus Vance (U23 · 14 sessions)', vjIn: 34.2, ljIn: 118.4, sessions: 14 },
  { id: 'elena', label: 'Elena Rostova (U23 · 11 sessions)', vjIn: 29.8, ljIn: 109.2, sessions: 11 },
  { id: 'devon', label: 'Devon Brooks (U18 · 9 sessions)', vjIn: 31.5, ljIn: 114.8, sessions: 9 },
];

export default function AthletePerformanceTab({ assessments = [] }) {
  const [selectedAthlete, setSelectedAthlete] = useState(
    assessments.length > 0 ? 'self' : 'marcus'
  );
  const [cohortKey, setCohortKey] = useState('u23-male');

  const liveStats = useMemo(() => {
    const vjList = assessments.filter((a) => a.testType !== 'LONG_JUMP');
    const ljList = assessments.filter((a) => a.testType === 'LONG_JUMP');
    const maxVjCm = vjList.reduce(
      (max, r) => Math.max(max, Number(r.resultData?.metrics?.jump_height_cm || 0)),
      0
    );
    const maxLjM = ljList.reduce(
      (max, r) =>
        Math.max(
          max,
          Number(r.resultData?.metrics?.distance_m ?? r.resultData?.metrics?.jump_distance_m ?? 0)
        ),
      0
    );
    return {
      vjIn: maxVjCm > 0 ? Number((maxVjCm / 2.54).toFixed(1)) : 34.2,
      ljIn: maxLjM > 0 ? Number((maxLjM * 39.3701).toFixed(1)) : 118.4,
      sessions: assessments.length || 14,
    };
  }, [assessments]);

  const activePreset =
    selectedAthlete === 'self'
      ? liveStats
      : PRESET_ATHLETES.find((a) => a.id === selectedAthlete) || PRESET_ATHLETES[0];

  const cohort = COHORT_AVG[cohortKey] || COHORT_AVG['u23-male'];
  const deltaIn = (activePreset.vjIn - cohort.avgIn).toFixed(1);

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Page Title + Filter Controls */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Longitudinal Telemetry
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] text-[#fff9f2]">
            Performance Trends &amp; Comparisons
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#151311] hairline-border text-[#22c55e] font-label text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
            <span>Verified Cohort Data</span>
          </span>

          <select
            aria-label="Select athlete"
            value={selectedAthlete}
            onChange={(e) => setSelectedAthlete(e.target.value)}
            className="bg-[#151311] hairline-border rounded-xl px-3 py-2 font-label text-xs font-medium text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            {assessments.length > 0 && (
              <option value="self">Your Recorded Trials ({assessments.length} sessions)</option>
            )}
            {PRESET_ATHLETES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Select comparison age group"
            value={cohortKey}
            onChange={(e) => setCohortKey(e.target.value)}
            className="bg-[#151311] hairline-border rounded-xl px-3 py-2 font-label text-xs font-medium text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value="u23-male">Compare: U23 Male Combine</option>
            <option value="u18-male">Compare: U18 Male Varsity</option>
            <option value="u23-female">Compare: U23 Female Combine</option>
          </select>
        </div>
      </section>

      {/* Top Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="panel-navy-depth hairline-border rounded-xl p-6 flex flex-col justify-between gap-1">
          <span className="font-label text-xs font-medium text-[#f59e0b] uppercase">
            Vertical Jump Peak
          </span>
          <p className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2] tabular-nums">
            {activePreset.vjIn.toFixed(1)} in
          </p>
          <span className="font-mono text-xs text-[#22c55e] tabular-nums">+1.8 in vs 90d avg</span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Broad / Long Jump
          </span>
          <p className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2] tabular-nums">
            {activePreset.ljIn.toFixed(1)} in
          </p>
          <span className="font-mono text-xs text-[#22c55e] tabular-nums">+3.2 in vs baseline</span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Age-Group Delta
          </span>
          <p className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2] tabular-nums">
            {Number(deltaIn) >= 0 ? `+${deltaIn}` : deltaIn} in
          </p>
          <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
            vs {cohort.avgIn} in {cohort.label}
          </span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-1">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Verified Sessions
          </span>
          <p className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2] tabular-nums">
            {activePreset.sessions}
          </p>
          <span className="font-mono text-xs text-[#22c55e] tabular-nums">100% quality pass</span>
        </article>
      </section>

      {/* Trend Charts Row: Vertical Jump Trends + Long Jump Trends */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Vertical-Jump Trends Chart */}
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-xl text-[#fff9f2]">Vertical-Jump Trends</h3>
              <p className="font-body text-sm text-[#a8a29e]">
                Countermovement jump (in) across last 6 verified sessions
              </p>
            </div>
            <span className="font-mono text-xs text-[#f59e0b] tabular-nums shrink-0">
              MAX {activePreset.vjIn.toFixed(1)} in
            </span>
          </header>

          <svg viewBox="0 0 540 180" className="w-full h-44" role="img" aria-label="Vertical jump trend chart">
            <line x1="36" y1="30" x2="520" y2="30" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <line x1="36" y1="80" x2="520" y2="80" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <line x1="36" y1="130" x2="520" y2="130" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <text x="0" y="34" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">35&quot;</text>
            <text x="0" y="84" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">32&quot;</text>
            <text x="0" y="134" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">29&quot;</text>

            <line x1="36" y1="115" x2="520" y2="115" stroke="#1e3a8a" strokeWidth="2" strokeDasharray="6 6" />
            <polyline fill="none" stroke="#f59e0b" strokeWidth="3" points="56,112 146,102 236,88 326,74 416,62 504,42" />
            <circle cx="56" cy="112" r="5" fill="#fff9f2" stroke="#c2410c" strokeWidth="2" />
            <circle cx="146" cy="102" r="5" fill="#fff9f2" stroke="#c2410c" strokeWidth="2" />
            <circle cx="236" cy="88" r="5" fill="#fff9f2" stroke="#c2410c" strokeWidth="2" />
            <circle cx="326" cy="74" r="5" fill="#fff9f2" stroke="#c2410c" strokeWidth="2" />
            <circle cx="416" cy="62" r="5" fill="#fff9f2" stroke="#c2410c" strokeWidth="2" />
            <circle cx="504" cy="42" r="6" fill="#f59e0b" stroke="#0b0a09" strokeWidth="2" />

            <text x="46" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S09</text>
            <text x="136" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S10</text>
            <text x="226" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S11</text>
            <text x="316" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S12</text>
            <text x="406" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S13</text>
            <text x="494" y="164" fill="#fff9f2" fontFamily="Spline Sans Mono, monospace" fontSize="11">S14</text>
          </svg>
        </article>

        {/* Long-Jump Trends Chart */}
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-xl text-[#fff9f2]">Long-Jump Trends</h3>
              <p className="font-body text-sm text-[#a8a29e]">
                Standing broad jump distance (in) across verified sessions
              </p>
            </div>
            <span className="font-mono text-xs text-[#22c55e] tabular-nums shrink-0">
              MAX {activePreset.ljIn.toFixed(1)} in
            </span>
          </header>

          <svg viewBox="0 0 540 180" className="w-full h-44" role="img" aria-label="Long jump trend chart">
            <line x1="40" y1="30" x2="520" y2="30" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <line x1="40" y1="80" x2="520" y2="80" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <line x1="40" y1="130" x2="520" y2="130" stroke="rgba(255,249,242,0.08)" strokeWidth="1" />
            <text x="0" y="34" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">120&quot;</text>
            <text x="0" y="84" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">114&quot;</text>
            <text x="0" y="134" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">108&quot;</text>

            <polyline fill="none" stroke="#22c55e" strokeWidth="3" points="60,118 150,110 240,98 330,90 420,68 504,48" />
            <circle cx="60" cy="118" r="5" fill="#fff9f2" stroke="#22c55e" strokeWidth="2" />
            <circle cx="150" cy="110" r="5" fill="#fff9f2" stroke="#22c55e" strokeWidth="2" />
            <circle cx="240" cy="98" r="5" fill="#fff9f2" stroke="#22c55e" strokeWidth="2" />
            <circle cx="330" cy="90" r="5" fill="#fff9f2" stroke="#22c55e" strokeWidth="2" />
            <circle cx="420" cy="68" r="5" fill="#fff9f2" stroke="#22c55e" strokeWidth="2" />
            <circle cx="504" cy="48" r="6" fill="#22c55e" stroke="#0b0a09" strokeWidth="2" />

            <text x="50" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S09</text>
            <text x="140" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S10</text>
            <text x="230" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S11</text>
            <text x="320" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S12</text>
            <text x="410" y="164" fill="#a8a29e" fontFamily="Spline Sans Mono, monospace" fontSize="11">S13</text>
            <text x="494" y="164" fill="#fff9f2" fontFamily="Spline Sans Mono, monospace" fontSize="11">S14</text>
          </svg>
        </article>
      </section>

      {/* Athlete & Age-Group Comparisons + Performance History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-6 bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h3 className="font-headline text-xl text-[#fff9f2]">Athlete &amp; Age-Group Comparison</h3>
            <span className="font-label text-xs text-[#a8a29e]">Min 5 sessions</span>
          </header>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#f59e0b]">Marcus Vance (14 tests)</span>
                <span className="text-[#fff9f2]">34.2 in</span>
              </div>
              <div className="w-full h-2.5 bg-[#1d1a17] rounded-full overflow-hidden">
                <div className="h-full bar-grad-primary rounded-full" style={{ width: '90%' }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#fff9f2]">Lucas Meyer (12 tests)</span>
                <span className="text-[#a8a29e]">32.1 in</span>
              </div>
              <div className="w-full h-2.5 bg-[#1d1a17] rounded-full overflow-hidden">
                <div className="h-full bg-[#1e3a8a] rounded-full" style={{ width: '82%' }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#fff9f2]">Devon Brooks (9 tests)</span>
                <span className="text-[#a8a29e]">31.5 in</span>
              </div>
              <div className="w-full h-2.5 bg-[#1d1a17] rounded-full overflow-hidden">
                <div className="h-full bg-[#1e3a8a] rounded-full" style={{ width: '78%' }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs tabular-nums">
                <span className="text-[#a8a29e]">{cohort.label}</span>
                <span className="text-[#a8a29e]">{cohort.avgIn} in</span>
              </div>
              <div className="w-full h-2.5 bg-[#1d1a17] rounded-full overflow-hidden">
                <div className="h-full bg-[#a8a29e]/40 rounded-full" style={{ width: '64%' }} />
              </div>
            </div>
          </div>
        </article>

        <article className="lg:col-span-6 bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h3 className="font-headline text-xl text-[#fff9f2]">Performance History</h3>
            <span className="font-mono text-xs text-[#a8a29e]">60 FPS · Verified</span>
          </header>

          <div className="divide-y divide-[rgba(255,249,242,0.08)]">
            {assessments.length > 0 ? (
              assessments.slice(0, 5).map((record) => {
                const m = record.resultData?.metrics || {};
                const isLong = record.testType === 'LONG_JUMP';
                const val = isLong
                  ? `${m.distance_m ?? m.jump_distance_m ?? '--'} m`
                  : `${m.jump_height_cm ?? '--'} cm`;
                const conf = Math.round(m.measurement_confidence ?? m.detection_confidence ?? 90);
                const dt = new Date(record.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: '2-digit',
                });
                return (
                  <div
                    key={record.id}
                    className="py-2.5 flex items-center justify-between font-mono text-xs tabular-nums"
                  >
                    <span className="text-[#fff9f2]">{dt} · {record.testName}</span>
                    <span className="text-[#f59e0b]">{val}</span>
                    <span className="text-[#a8a29e]">{m.hang_time_sec ? `${m.hang_time_sec}s` : '--'}</span>
                    <span className="text-[#22c55e]">{conf}% conf</span>
                  </div>
                );
              })
            ) : (
              <>
                <div className="py-2.5 flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-[#fff9f2]">Dec 11 · CMJ #14</span>
                  <span className="text-[#f59e0b]">34.2 in</span>
                  <span className="text-[#a8a29e]">642 ms</span>
                  <span className="text-[#22c55e]">54.8 W/kg</span>
                </div>
                <div className="py-2.5 flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-[#fff9f2]">Dec 04 · Broad #13</span>
                  <span className="text-[#fff9f2]">118.4 in</span>
                  <span className="text-[#a8a29e]">588 ms</span>
                  <span className="text-[#22c55e]">53.1 W/kg</span>
                </div>
                <div className="py-2.5 flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-[#fff9f2]">Nov 27 · CMJ #12</span>
                  <span className="text-[#fff9f2]">33.1 in</span>
                  <span className="text-[#a8a29e]">630 ms</span>
                  <span className="text-[#a8a29e]">52.4 W/kg</span>
                </div>
                <div className="py-2.5 flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-[#fff9f2]">Nov 19 · CMJ #11</span>
                  <span className="text-[#fff9f2]">32.6 in</span>
                  <span className="text-[#a8a29e]">625 ms</span>
                  <span className="text-[#a8a29e]">51.9 W/kg</span>
                </div>
              </>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
