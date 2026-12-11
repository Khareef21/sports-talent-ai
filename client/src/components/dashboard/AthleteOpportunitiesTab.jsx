import React, { useMemo, useState } from 'react';
import AppIcon from '../ui/AppIcon';

const INITIAL_ATHLETES = [
  {
    id: 'marcus',
    name: 'Marcus Vance',
    meta: 'Basketball · Guard · U23',
    status: 'Shortlisted',
    verticalIn: 34.2,
    powerWkg: '54.8 W/kg',
    percentile: 91,
    sessions: 14,
  },
  {
    id: 'lucas',
    name: 'Lucas Meyer',
    meta: 'Volleyball · Middle · U18',
    status: 'Evaluated',
    verticalIn: 32.1,
    powerWkg: '51.6 W/kg',
    percentile: 88,
    sessions: 12,
  },
  {
    id: 'devon',
    name: 'Devon Brooks',
    meta: 'Track & Field · Jumper · U18',
    status: 'Pending Review',
    verticalIn: 31.5,
    powerWkg: '50.2 W/kg',
    percentile: 86,
    sessions: 9,
  },
  {
    id: 'nia',
    name: 'Nia Okafor',
    meta: 'Track & Field · Sprinter · U23',
    status: 'Shortlisted',
    verticalIn: 30.9,
    powerWkg: '49.4 W/kg',
    percentile: 92,
    sessions: 19,
  },
];

export default function AthleteOpportunitiesTab({ onInspectTelemetry, onViewAthlete }) {
  const [minVertical, setMinVertical] = useState(30.0);
  const [minPercentile, setMinPercentile] = useState(80);
  const [statusFilter, setStatusFilter] = useState('All');
  const [shortlistedIds, setShortlistedIds] = useState(['marcus', 'nia']);

  const cards = useMemo(() => {
    return INITIAL_ATHLETES.map((item) => ({
      ...item,
      effectiveStatus: shortlistedIds.includes(item.id)
        ? 'Shortlisted'
        : item.status === 'Shortlisted'
          ? 'Evaluated'
          : item.status,
    }));
  }, [shortlistedIds]);

  const filtered = useMemo(() => {
    return cards.filter((item) => {
      if (item.verticalIn < minVertical) return false;
      if (item.percentile < minPercentile) return false;
      if (statusFilter !== 'All' && item.effectiveStatus !== statusFilter) return false;
      return true;
    });
  }, [cards, minVertical, minPercentile, statusFilter]);

  const toggleShortlist = (id) => {
    setShortlistedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const spotlightShortlisted = shortlistedIds.includes('marcus');

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Scouting Discovery
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] text-[#fff9f2] mt-0.5">
            Opportunities &amp; Talent Shortlist
          </h2>
        </div>
        <span className="font-mono text-xs text-[#f59e0b] px-3 py-1.5 rounded-full bg-[#151311] hairline-border tabular-nums">
          {shortlistedIds.length} Shortlisted
        </span>
      </div>

      {/* Scouting Recommendation Spotlight (Navy Depth) */}
      <section className="panel-navy-depth hairline-border rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 flex flex-col gap-2">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Top Scouting Recommendation · 90th+ Percentile
          </span>
          <h3 className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2]">
            Marcus Vance — Combine Standout
          </h3>
          <p className="font-body text-sm text-[#a8a29e] max-w-prose">
            34.2 in vertical jump (91st percentile, U23 Male) with 54.8 W/kg peak power and 96.2% bilateral landing symmetry across 14 verified sessions.
          </p>
        </div>
        <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => onInspectTelemetry?.('marcus')}
            className="btn-grad-primary inline-flex items-center gap-1.5 px-6 py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
          >
            <span>Inspect Telemetry</span>
          </button>
          <button
            type="button"
            onClick={() => toggleShortlist('marcus')}
            className={`hairline-border px-4 py-3 rounded-xl font-label text-sm font-semibold transition cursor-pointer ${
              spotlightShortlisted
                ? 'bg-[#0b0a09]/70 text-[#22c55e] border-[#22c55e]/40'
                : 'bg-[#0b0a09]/60 text-[#fff9f2] hover:bg-[#1d1a17]'
            }`}
          >
            {spotlightShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
          </button>
        </div>
      </section>

      {/* Performance-Based Filters */}
      <section className="bg-[#151311] hairline-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase mr-2">
            Performance Filters
          </span>
          <select
            aria-label="Minimum vertical jump"
            value={minVertical}
            onChange={(e) => setMinVertical(Number(e.target.value))}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-1.5 font-mono text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value={30}>Vertical ≥ 30.0 in</option>
            <option value={32}>Vertical ≥ 32.0 in</option>
            <option value={28}>Vertical ≥ 28.0 in</option>
          </select>
          <select
            aria-label="Minimum percentile"
            value={minPercentile}
            onChange={(e) => setMinPercentile(Number(e.target.value))}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-1.5 font-mono text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value={80}>Percentile ≥ 80th</option>
            <option value={90}>Percentile ≥ 90th</option>
            <option value={0}>All Percentiles</option>
          </select>
          <select
            aria-label="Evaluation status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-1.5 font-label text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value="All">Status: All</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Evaluated">Evaluated</option>
            <option value="Pending Review">Pending Review</option>
          </select>
        </div>
        <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
          {filtered.length} matching athlete{filtered.length === 1 ? '' : 's'}
        </span>
      </section>

      {/* Talent Shortlist & Discovery Cards */}
      {filtered.length === 0 ? (
        <div className="bg-[#151311] hairline-border rounded-xl p-10 text-center">
          <AppIcon name="trophy" size={32} className="mx-auto text-[#f59e0b] mb-3" />
          <p className="font-title text-base font-semibold text-[#fff9f2]">
            No athletes match these filters
          </p>
          <p className="text-sm text-[#a8a29e] mt-1">
            Lower the vertical or percentile threshold to inspect more combine prospects.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {filtered.map((item) => {
            const isShortlisted = item.effectiveStatus === 'Shortlisted';
            const isPending = item.effectiveStatus === 'Pending Review';
            return (
              <article
                key={item.id}
                className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#f59e0b]/40 transition"
              >
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-title text-base font-semibold text-[#fff9f2]">
                      {item.name}
                    </h4>
                    <span className="font-body text-sm text-[#a8a29e]">{item.meta}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(item.id)}
                    className={`px-2.5 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium cursor-pointer transition ${
                      isPending
                        ? 'text-[#f59e0b]'
                        : isShortlisted
                          ? 'text-[#22c55e] border-[#22c55e]/30'
                          : 'text-[#22c55e]'
                    }`}
                  >
                    {item.effectiveStatus}
                  </button>
                </header>

                <div className="grid grid-cols-3 gap-2 bg-[#1d1a17] hairline-border rounded-lg p-3">
                  <div>
                    <span className="font-label text-xs text-[#a8a29e] block">Vertical</span>
                    <span className="font-mono text-xs font-semibold text-[#f59e0b] tabular-nums">
                      {item.verticalIn.toFixed(1)} in
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-xs text-[#a8a29e] block">Power</span>
                    <span className="font-mono text-xs font-semibold text-[#fff9f2] tabular-nums">
                      {item.powerWkg}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-xs text-[#a8a29e] block">Cohort</span>
                    <span className="font-mono text-xs font-semibold text-[#22c55e] tabular-nums">
                      {item.percentile}th pctl
                    </span>
                  </div>
                </div>

                <footer className="flex items-center justify-between pt-1">
                  <span className="font-label text-xs text-[#a8a29e]">
                    {item.sessions} verified sessions
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewAthlete?.(item.id)}
                    className="font-label text-xs font-semibold text-[#f59e0b] hover:underline cursor-pointer"
                  >
                    View Profile
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
