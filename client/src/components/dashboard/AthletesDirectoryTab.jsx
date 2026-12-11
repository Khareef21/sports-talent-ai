import React, { useMemo, useState } from 'react';
import { getAllProfiles, getAthleteAssessments } from '../../lib/auth';

const COMBINE_ROSTER = [
  {
    id: 'marcus',
    initials: 'MV',
    name: 'Marcus Vance',
    sport: 'Basketball',
    position: 'Guard',
    ageGroup: 'U23',
    age: 19,
    gender: 'Male',
    vj: '34.2 in',
    trend: '+1.8 in trend',
    tests: 14,
    percentile: '91st PCTL',
    height: '191 cm',
    mass: '84 kg',
    reach: '248 cm',
    pctGain: '+5.6% (90d)',
    bars: [48, 58, 52, 68, 78, 96],
    history: [
      { title: 'CMJ Combine Test', meta: '34.2 in · 642 ms', highlight: true },
      { title: 'Approach Vertical', meta: '36.1 in · 660 ms', highlight: false },
      { title: 'CMJ Baseline', meta: '32.4 in · 624 ms', highlight: false },
    ],
  },
  {
    id: 'elena',
    initials: 'ER',
    name: 'Elena Rostova',
    sport: 'Volleyball',
    position: 'Outside',
    ageGroup: 'U23',
    age: 20,
    gender: 'Female',
    vj: '29.8 in',
    trend: '+1.2 in trend',
    tests: 11,
    percentile: '89th PCTL',
    height: '183 cm',
    mass: '71 kg',
    reach: '239 cm',
    pctGain: '+4.2% (90d)',
    bars: [45, 52, 60, 66, 74, 88],
    history: [
      { title: 'Block Jump Trial', meta: '29.8 in · 608 ms', highlight: true },
      { title: 'Approach Vertical', meta: '31.4 in · 621 ms', highlight: false },
      { title: 'CMJ Baseline', meta: '28.6 in · 592 ms', highlight: false },
    ],
  },
  {
    id: 'devon',
    initials: 'DB',
    name: 'Devon Brooks',
    sport: 'Track & Field',
    position: 'Jumper',
    ageGroup: 'U18',
    age: 17,
    gender: 'Male',
    vj: '31.5 in',
    trend: '+2.1 in trend',
    tests: 9,
    percentile: '86th PCTL',
    height: '185 cm',
    mass: '76 kg',
    reach: '241 cm',
    pctGain: '+7.1% (90d)',
    bars: [42, 49, 58, 63, 76, 90],
    history: [
      { title: 'Long Jump Combine', meta: '6.42 m · 91% conf', highlight: true },
      { title: 'CMJ Power Check', meta: '31.5 in · 618 ms', highlight: false },
      { title: 'Sprint Takeoff', meta: '29.4 in · 598 ms', highlight: false },
    ],
  },
  {
    id: 'kai',
    initials: 'KT',
    name: 'Kai Takahashi',
    sport: 'Basketball',
    position: 'Point',
    ageGroup: 'U18',
    age: 16,
    gender: 'Male',
    vj: '28.4 in',
    trend: '+0.4 in trend',
    tests: 7,
    percentile: '79th PCTL',
    height: '178 cm',
    mass: '70 kg',
    reach: '231 cm',
    pctGain: '+2.0% (90d)',
    bars: [50, 52, 54, 58, 62, 70],
    history: [
      { title: 'CMJ Combine Test', meta: '28.4 in · 584 ms', highlight: true },
      { title: 'CMJ Baseline', meta: '28.0 in · 579 ms', highlight: false },
    ],
  },
  {
    id: 'nia',
    initials: 'NO',
    name: 'Nia Okafor',
    sport: 'Track & Field',
    position: 'Sprinter',
    ageGroup: 'U23',
    age: 21,
    gender: 'Female',
    vj: '30.9 in',
    trend: '+1.5 in trend',
    tests: 19,
    percentile: '92nd PCTL',
    height: '175 cm',
    mass: '65 kg',
    reach: '226 cm',
    pctGain: '+5.1% (90d)',
    bars: [52, 58, 64, 70, 82, 92],
    history: [
      { title: 'CMJ Power Trial', meta: '30.9 in · 612 ms', highlight: true },
      { title: 'Broad Jump Trial', meta: '2.78 m · 94% conf', highlight: false },
    ],
  },
  {
    id: 'lucas',
    initials: 'LM',
    name: 'Lucas Meyer',
    sport: 'Volleyball',
    position: 'Middle',
    ageGroup: 'U18',
    age: 17,
    gender: 'Male',
    vj: '32.1 in',
    trend: '+0.9 in trend',
    tests: 12,
    percentile: '88th PCTL',
    height: '196 cm',
    mass: '86 kg',
    reach: '256 cm',
    pctGain: '+3.4% (90d)',
    bars: [48, 54, 62, 69, 77, 86],
    history: [
      { title: 'Approach Vertical', meta: '32.1 in · 624 ms', highlight: true },
      { title: 'CMJ Baseline', meta: '31.2 in · 614 ms', highlight: false },
    ],
  },
];

export default function AthletesDirectoryTab({ currentAthlete, onOpenReport }) {
  const [query, setQuery] = useState('');
  const [sportFilter, setSportFilter] = useState('all');
  const [ageFilter, setAgeFilter] = useState('all');
  const [customRoster, setCustomRoster] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    sport: 'Basketball',
    position: 'Guard',
    age: 19,
    gender: 'Male',
  });

  const savedAthletes = useMemo(() => {
    return getAllProfiles()
      .filter((profile) => profile.role !== 'scout')
      .map((profile) => {
        const assessments = getAthleteAssessments(profile.id);
        const latest = assessments[0]?.resultData?.metrics || {};
        const cm = Number(latest.jump_height_cm || 0);
        const vj = cm > 0 ? `${(cm / 2.54).toFixed(1)} in` : '--';
        const score = Math.round(
          latest.technique_score || latest.measurement_confidence || latest.detection_confidence || 85
        );
        const ageNum = Number(profile.age) || 19;
        const initials = (profile.fullName || 'A')
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        return {
          id: profile.id,
          initials: initials || 'AT',
          name: profile.fullName,
          sport: profile.primarySport || 'Basketball',
          position: profile.position || 'Athlete',
          ageGroup: ageNum < 18 ? 'U18' : 'U23',
          age: ageNum,
          gender: profile.gender || 'Male',
          vj,
          trend: assessments.length > 0 ? 'Verified' : 'New profile',
          tests: assessments.length,
          percentile: assessments.length > 0 ? `${score}% CONF` : 'NEW',
          height: '185 cm',
          mass: '78 kg',
          reach: '240 cm',
          pctGain: assessments.length > 0 ? `${assessments.length} trials` : 'Baseline',
          bars: [44, 52, 58, 64, 72, 84],
          history: assessments.slice(0, 3).map((rec, idx) => ({
            title: rec.testName,
            meta:
              rec.testType === 'LONG_JUMP'
                ? `${rec.resultData?.metrics?.distance_m ?? rec.resultData?.metrics?.jump_distance_m ?? '--'} m`
                : `${rec.resultData?.metrics?.jump_height_cm ?? '--'} cm`,
            highlight: idx === 0,
            raw: rec.resultData,
          })),
          isSelf: currentAthlete?.id === profile.id,
        };
      });
  }, [currentAthlete]);

  const combinedAthletes = useMemo(() => {
    const names = new Set(savedAthletes.map((a) => a.name.toLowerCase()));
    const filteredCombine = COMBINE_ROSTER.filter((a) => !names.has(a.name.toLowerCase()));
    return [...savedAthletes, ...customRoster, ...filteredCombine];
  }, [savedAthletes, customRoster]);

  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combinedAthletes.filter((athlete) => {
      const matchesQuery =
        !q ||
        `${athlete.name} ${athlete.sport} ${athlete.position}`.toLowerCase().includes(q);
      const matchesSport =
        sportFilter === 'all' ||
        athlete.sport.toLowerCase().includes(sportFilter.toLowerCase());
      const matchesAge = ageFilter === 'all' || athlete.ageGroup === ageFilter;
      return matchesQuery && matchesSport && matchesAge;
    });
  }, [combinedAthletes, query, sportFilter, ageFilter]);

  const selected = useMemo(() => {
    return (
      filtered.find((a) => a.id === selectedId) ||
      combinedAthletes.find((a) => a.id === selectedId) ||
      filtered[0] ||
      combinedAthletes[0]
    );
  }, [filtered, combinedAthletes, selectedId]);

  const handleAddAthlete = (e) => {
    e.preventDefault();
    if (!newForm.name.trim()) return;
    const initials = newForm.name
      .trim()
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const ageNum = Number(newForm.age) || 18;
    const added = {
      id: `custom_${Date.now()}`,
      initials: initials || 'AT',
      name: newForm.name.trim(),
      sport: newForm.sport,
      position: newForm.position || 'Athlete',
      ageGroup: ageNum < 18 ? 'U18' : 'U23',
      age: ageNum,
      gender: newForm.gender,
      vj: '--',
      trend: 'New profile',
      tests: 0,
      percentile: 'NEW',
      height: '182 cm',
      mass: '75 kg',
      reach: '236 cm',
      pctGain: 'Baseline',
      bars: [40, 44, 48, 52, 56, 62],
      history: [],
    };
    setCustomRoster((prev) => [added, ...prev]);
    setSelectedId(added.id);
    setNewForm({ name: '', sport: 'Basketball', position: 'Guard', age: 19, gender: 'Male' });
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Page Title + Search/Filters + Add Athlete */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Roster &amp; Combine Profiles
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] text-[#fff9f2]">Athletes</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <span className="material-symbols-outlined text-[18px] text-[#a8a29e] absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name..."
              className="bg-[#151311] hairline-border rounded-xl pl-9 pr-3 py-2 font-body text-sm text-[#fff9f2] placeholder:text-[#a8a29e] focus:border-[#f59e0b] focus:outline-none w-56"
            />
          </div>

          <select
            aria-label="Filter by sport"
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="bg-[#151311] hairline-border rounded-xl px-3 py-2 font-label text-xs font-medium text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value="all">All Sports</option>
            <option value="Basketball">Basketball</option>
            <option value="Track">Track &amp; Field</option>
            <option value="Volleyball">Volleyball</option>
          </select>

          <select
            aria-label="Filter by age category"
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            className="bg-[#151311] hairline-border rounded-xl px-3 py-2 font-label text-xs font-medium text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
          >
            <option value="all">All Ages</option>
            <option value="U18">U18 (15–17)</option>
            <option value="U23">U23 (18–22)</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-grad-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-label text-xs font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person_add
            </span>
            <span>Add Athlete</span>
          </button>
        </div>
      </section>

      {/* 12-Col Directory + Profile Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Athlete Directory Table */}
        <div className="lg:col-span-7 bg-[#151311] hairline-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 hairline-border border-t-0 border-x-0 flex items-center justify-between">
            <h3 className="font-title text-base font-semibold text-[#fff9f2]">Athlete Directory</h3>
            <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
              Showing {filtered.length} of {combinedAthletes.length}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#a8a29e]">
              No athletes match your search or filter criteria.
            </div>
          ) : (
            <div className="divide-y divide-[rgba(255,249,242,0.08)]">
              {filtered.map((athlete) => {
                const isSelected = selected?.id === athlete.id;
                return (
                  <button
                    key={athlete.id}
                    type="button"
                    onClick={() => setSelectedId(athlete.id)}
                    className={`w-full px-6 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#1d1a17] transition cursor-pointer ${
                      isSelected ? 'row-selected' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full hairline-border flex items-center justify-center font-mono text-xs shrink-0 ${
                          isSelected ? 'bg-[#151311] text-[#f59e0b]' : 'bg-[#1d1a17] text-[#fff9f2]'
                        }`}
                      >
                        {athlete.initials}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-sm font-semibold text-[#fff9f2] truncate">
                          {athlete.name}
                          {athlete.isSelf && (
                            <span className="ml-2 text-[10px] font-mono text-[#f59e0b] uppercase">
                              You
                            </span>
                          )}
                        </span>
                        <span className="font-label text-xs text-[#a8a29e] truncate">
                          {athlete.sport} · {athlete.ageGroup} ({athlete.age} yrs)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-right">
                        <span className="font-mono text-xs text-[#fff9f2] tabular-nums block">
                          {athlete.vj}
                        </span>
                        <span
                          className={`font-label text-xs ${
                            athlete.trend.startsWith('+') || athlete.trend === 'Verified'
                              ? 'text-[#22c55e]'
                              : 'text-[#a8a29e]'
                          }`}
                        >
                          {athlete.trend}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
                        {athlete.tests} tests
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 5 Cols: Selected Athlete Profile + DNA + Assessment History */}
        {selected && (
          <aside className="lg:col-span-5 flex flex-col gap-4">
            {/* Profile Header Card (Navy Depth) */}
            <div className="panel-navy-depth hairline-border rounded-xl p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="w-12 h-12 rounded-xl bg-[#0b0a09]/60 hairline-border flex items-center justify-center font-mono text-xl font-semibold text-[#f59e0b]">
                    {selected.initials}
                  </span>
                  <div className="flex flex-col">
                    <h3 className="font-headline text-xl text-[#fff9f2]">{selected.name}</h3>
                    <span className="font-body text-sm text-[#a8a29e]">
                      {selected.sport} · {selected.position} · {selected.ageGroup} {selected.gender}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#0b0a09]/60 hairline-border font-mono text-xs text-[#22c55e] tabular-nums shrink-0">
                  {selected.percentile}
                </span>
              </div>

              {/* Athlete DNA / Physical Attributes */}
              <div className="grid grid-cols-4 gap-2 pt-3 hairline-border border-b-0 border-x-0">
                <div>
                  <span className="font-label text-xs text-[#a8a29e] block">Height</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{selected.height}</span>
                </div>
                <div>
                  <span className="font-label text-xs text-[#a8a29e] block">Mass</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{selected.mass}</span>
                </div>
                <div>
                  <span className="font-label text-xs text-[#a8a29e] block">Reach</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{selected.reach}</span>
                </div>
                <div>
                  <span className="font-label text-xs text-[#a8a29e] block">Peak VJ</span>
                  <span className="font-mono text-xs text-[#f59e0b] tabular-nums">{selected.vj}</span>
                </div>
              </div>
            </div>

            {/* Performance Progress */}
            <div className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h4 className="font-title text-base font-semibold text-[#fff9f2]">
                  Performance Progress
                </h4>
                <span className="font-mono text-xs text-[#22c55e] tabular-nums">
                  {selected.pctGain}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5 items-end h-20 pt-2">
                {selected.bars.map((pct, idx) => (
                  <div
                    key={idx}
                    className={`rounded-sm ${
                      idx === selected.bars.length - 1 ? 'bar-grad-primary' : 'bg-[#1d1a17]'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between font-mono text-xs text-[#a8a29e] tabular-nums">
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec ({selected.vj})</span>
              </div>
            </div>

            {/* Assessment History */}
            <div className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h4 className="font-title text-base font-semibold text-[#fff9f2]">
                  Assessment History
                </h4>
                {selected.history[0]?.raw && onOpenReport && (
                  <button
                    type="button"
                    onClick={() => onOpenReport(selected.history[0].raw)}
                    className="font-label text-xs font-medium text-[#f59e0b] hover:underline cursor-pointer"
                  >
                    Latest Report
                  </button>
                )}
              </div>

              {selected.history.length === 0 ? (
                <p className="text-xs text-[#a8a29e] py-2">
                  No completed assessments recorded yet for this athlete.
                </p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {selected.history.map((item, idx) => (
                    <li
                      key={idx}
                      className="bg-[#1d1a17] hairline-border rounded-lg px-3 py-2 flex items-center justify-between"
                    >
                      <span className="font-body text-sm text-[#fff9f2]">{item.title}</span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          item.highlight ? 'text-[#fff9f2]' : 'text-[#a8a29e]'
                        }`}
                      >
                        {item.meta}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        )}
      </section>

      {/* Add Athlete Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddAthlete}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#151311] hairline-border rounded-xl p-6 max-w-md w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-xl text-[#fff9f2]">Add Athlete to Roster</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-[#a8a29e] hover:text-[#fff9f2] text-sm"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="font-label text-xs text-[#a8a29e] block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  placeholder="e.g. Jordan Silva"
                  className="w-full bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label text-xs text-[#a8a29e] block mb-1">Sport</label>
                  <select
                    value={newForm.sport}
                    onChange={(e) => setNewForm({ ...newForm, sport: e.target.value })}
                    className="w-full bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 text-sm text-[#fff9f2]"
                  >
                    <option>Basketball</option>
                    <option>Track &amp; Field</option>
                    <option>Volleyball</option>
                  </select>
                </div>
                <div>
                  <label className="font-label text-xs text-[#a8a29e] block mb-1">Age</label>
                  <input
                    type="number"
                    min="12"
                    max="40"
                    value={newForm.age}
                    onChange={(e) => setNewForm({ ...newForm, age: e.target.value })}
                    className="w-full bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 text-sm text-[#fff9f2] font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-label text-xs text-[#a8a29e] block mb-1">Position</label>
                  <input
                    type="text"
                    value={newForm.position}
                    onChange={(e) => setNewForm({ ...newForm, position: e.target.value })}
                    className="w-full bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 text-sm text-[#fff9f2]"
                  />
                </div>
                <div>
                  <label className="font-label text-xs text-[#a8a29e] block mb-1">Division</label>
                  <select
                    value={newForm.gender}
                    onChange={(e) => setNewForm({ ...newForm, gender: e.target.value })}
                    className="w-full bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 text-sm text-[#fff9f2]"
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="btn-grad-primary flex-1 py-2.5 rounded-xl font-label text-xs font-semibold text-[#fff9f2] cursor-pointer"
              >
                Save Athlete
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="bg-[#1d1a17] hairline-border px-4 py-2.5 rounded-xl font-label text-xs text-[#a8a29e] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
