import React, { useMemo, useState } from 'react';
import AppIcon from '../ui/AppIcon';
import BrandLogo from '../ui/BrandLogo';
import NavigationSidebar, { ALL_NAV_ITEMS } from './NavigationSidebar';
import AthletesDirectoryTab from './AthletesDirectoryTab';
import AthletePerformanceTab from './AthletePerformanceTab';
import AthleteOpportunitiesTab from './AthleteOpportunitiesTab';
import ProfileSettingsTab from './ProfileSettingsTab';
import { getAllProfiles, getAthleteAssessments } from '../../lib/auth';

const getStorageKey = (scoutId, suffix) => `sports_talent_scout_${scoutId}_${suffix}`;

const STAGES = ['Discovered', 'Reviewing', 'Shortlisted', 'Under Evaluation', 'Contacted', 'Trial Invited'];

function getSavedAthletes() {
  return getAllProfiles().filter((profile) => profile.role !== 'scout').map((profile) => {
    const assessments = getAthleteAssessments(profile.id);
    const latest = assessments[0]?.resultData?.metrics || {};
    const rating = latest.technique_score || latest.measurement_confidence || latest.detection_confidence || 0;
    return {
      id: profile.id,
      name: profile.fullName,
      sport: profile.primarySport,
      position: profile.position || 'Athlete',
      age: profile.age,
      location: profile.location,
      team: profile.currentTeam || 'Independent athlete',
      rating: Math.round(rating),
      speed: latest.approach_velocity_mps || '--',
      strength: '--',
      skill: latest.technique_score || '--',
      stage: 'Discovered',
      verified: assessments.length > 0,
    };
  });
}

function Metric({ label, value, color = 'text-[#fff9f2]' }) {
  return (
    <div className="bg-[#151311] hairline-border rounded-xl p-4">
      <p className="text-[10px] uppercase font-bold text-[#a8a29e]">{label}</p>
      <p className={`font-mono text-2xl font-bold mt-1 tabular-nums ${color}`}>{value}</p>
    </div>
  );
}

function AthleteCard({ athlete, shortlisted, onShortlist, onEvaluate }) {
  return (
    <div className="bg-[#1d1a17] hairline-border rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#151311] hairline-border text-[#f59e0b] flex items-center justify-center font-mono font-bold">
            {athlete.name[0]}
          </div>
          <div>
            <p className="font-bold text-[#fff9f2]">{athlete.name}</p>
            <p className="text-xs text-[#a8a29e]">{athlete.position} · {athlete.sport}</p>
          </div>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-[#151311] hairline-border text-[#f59e0b]">
          {athlete.rating}/100
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div><span className="text-[#a8a29e]">Age</span><p className="text-[#fff9f2] font-bold">{athlete.age}</p></div>
        <div><span className="text-[#a8a29e]">Location</span><p className="text-[#fff9f2] font-bold">{athlete.location}</p></div>
        <div><span className="text-[#a8a29e]">Status</span><p className="text-[#22c55e] font-bold">{athlete.verified ? 'Verified' : 'Pending'}</p></div>
      </div>
      <div className="flex gap-2">
        <button onClick={onEvaluate} className="btn-grad-primary flex-1 py-2 rounded-xl text-xs font-semibold text-[#fff9f2]">
          View &amp; Evaluate
        </button>
        <button
          onClick={onShortlist}
          className={`flex-1 py-2 text-xs rounded-xl hairline-border font-bold ${shortlisted ? 'border-[#f59e0b] text-[#f59e0b]' : 'text-[#a8a29e]'}`}
        >
          <AppIcon name="star" size={14} /> {shortlisted ? 'Shortlisted' : 'Shortlist'}
        </button>
      </div>
    </div>
  );
}

export default function ScoutWorkspace({ scout, onLogout }) {
  const athletes = useMemo(() => getSavedAthletes(), []);
  const [activeTab, setActiveTab] = useState('overview');
  const [shortlist, setShortlistState] = useState(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(getStorageKey(scout.id, 'shortlist')) || '[]'); } catch { return []; }
  });
  const [stages, setStages] = useState(() => {
    if (typeof window === 'undefined') return Object.fromEntries(athletes.map((athlete) => [athlete.id, athlete.stage]));
    try {
      return {
        ...Object.fromEntries(athletes.map((athlete) => [athlete.id, athlete.stage])),
        ...JSON.parse(localStorage.getItem(getStorageKey(scout.id, 'stages')) || '{}'),
      };
    } catch {
      return Object.fromEntries(athletes.map((athlete) => [athlete.id, athlete.stage]));
    }
  });
  const [selected, setSelected] = useState(null);

  const persist = (suffix, value) => {
    if (typeof window !== 'undefined') localStorage.setItem(getStorageKey(scout.id, suffix), JSON.stringify(value));
  };

  const setShortlist = (updater) => setShortlistState((current) => {
    const next = typeof updater === 'function' ? updater(current) : updater;
    persist('shortlist', next);
    return next;
  });

  const move = (id, direction) => {
    const index = STAGES.indexOf(stages[id]);
    const next = STAGES[Math.max(0, Math.min(STAGES.length - 1, index + direction))];
    setStages((current) => {
      const updated = { ...current, [id]: next };
      persist('stages', updated);
      return updated;
    });
  };

  return (
    <div className="kp-shell min-h-screen flex flex-col">
      <header className="bg-[#0b0a09] hairline-border border-t-0 border-x-0 sticky top-0 z-40">
        <div className="px-4 sm:px-6">
          <div className="flex items-center justify-between min-h-16 gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl overflow-hidden hairline-border bg-black shrink-0">
                <BrandLogo width={72} height={48} priority />
              </div>
              <div className="kp-brand-stack" style={{ transform: 'translateY(-1px)' }}>
                <h1 className="kp-brand-name text-base" style={{ fontSize: '1.02rem' }}>AthleteX</h1>
                <p className="kp-brand-sub" style={{ fontSize: '0.46rem', letterSpacing: '0.18em' }}>Recruitment Intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right text-xs">
                <p className="font-bold text-[#fff9f2]">{scout.fullName}</p>
                <p className="text-[10px] text-[#a8a29e]">{scout.organizationName || 'Scouting team'} · {scout.recruiterId || 'Recruiter ID not provided'}</p>
              </div>
              <button onClick={onLogout} title="Sign out" className="text-[#a8a29e] hover:text-[#f59e0b]">
                <AppIcon name="logout" size={16} />
              </button>
            </div>
          </div>

          <nav className="lg:hidden flex gap-1 overflow-x-auto py-2 hairline-border border-b-0 border-x-0 no-scrollbar" aria-label="Mobile navigation">
            {ALL_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold rounded-md whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-[#1d1a17] text-[#f59e0b] hairline-border'
                    : 'text-[#a8a29e]'
                }`}
              >
                <AppIcon name={item.icon} size={14} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <NavigationSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="flex-1 min-w-0 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
          <div key={activeTab} className="section-float-in space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="panel-navy-depth hairline-border rounded-xl p-6">
                <div className="font-label text-xs text-[#f59e0b] uppercase">Scouting Operations</div>
                <h2 className="font-headline text-3xl text-[#fff9f2] mt-1">Recruitment command center</h2>
                <p className="text-sm text-[#a8a29e] mt-2">Find high-potential athletes, record evaluations, and move prospects through your pipeline.</p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <Metric label="Discovered" value={athletes.length} />
                <Metric label="Shortlisted" value={shortlist.length} color="text-[#f59e0b]" />
                <Metric label="Evaluating" value={Object.values(stages).filter((stage) => stage === 'Under Evaluation').length} color="text-[#22c55e]" />
                <Metric label="Opportunities" value="4" />
                <Metric label="Conversion" value={athletes.length ? `${Math.round(shortlist.length / athletes.length * 100)}%` : '0%'} color="text-[#22c55e]" />
              </div>
              <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
                <div className="bg-[#151311] hairline-border rounded-xl p-5">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="font-label text-xs text-[#f59e0b] uppercase">Priority prospects</div>
                      <h3 className="font-headline text-xl text-[#fff9f2]">Shortlist review</h3>
                    </div>
                    <button onClick={() => setActiveTab('athletes')} className="text-xs text-[#f59e0b] hover:underline">View all →</button>
                  </div>
                  <div className="space-y-3">
                    {athletes.filter((athlete) => shortlist.includes(athlete.id)).map((athlete) => (
                      <AthleteCard
                        key={athlete.id}
                        athlete={athlete}
                        shortlisted
                        onShortlist={() => setShortlist((current) => current.filter((id) => id !== athlete.id))}
                        onEvaluate={() => setSelected(athlete)}
                      />
                    ))}
                    {!shortlist.length && <p className="text-sm text-[#a8a29e]">No saved athletes yet.</p>}
                  </div>
                </div>
                <div className="bg-[#151311] hairline-border rounded-xl p-5">
                  <div className="font-label text-xs text-[#f59e0b] uppercase">Activity</div>
                  <h3 className="font-headline text-xl text-[#fff9f2] mb-4">Team pulse</h3>
                  <div className="space-y-4 text-sm">
                    <p className="text-[#a8a29e]">Registered athletes <strong className="float-right text-[#fff9f2]">{athletes.length}</strong></p>
                    <p className="text-[#a8a29e]">Evaluations due <strong className="float-right text-[#f59e0b]">{Object.values(stages).filter((stage) => stage === 'Under Evaluation').length}</strong></p>
                    <p className="text-[#a8a29e]">Shortlisted prospects <strong className="float-right text-[#22c55e]">{shortlist.length}</strong></p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'athletes' && (
            <AthletesDirectoryTab currentAthlete={scout} />
          )}

          {activeTab === 'assessments' && (
            <div className="bg-[#151311] hairline-border rounded-xl p-6">
              <div className="font-label text-xs text-[#f59e0b] uppercase">Evaluation Desk</div>
              <h2 className="font-headline text-2xl text-[#fff9f2] mb-2">Assessments</h2>
              <p className="text-sm text-[#a8a29e] mb-5">Review athlete evaluations and move prospects across evaluation stages.</p>
              <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-3">
                {STAGES.map((stage) => (
                  <div key={stage} className="bg-[#1d1a17] hairline-border rounded-xl p-3 min-h-36">
                    <p className="text-xs font-bold text-[#a8a29e] uppercase mb-3">{stage}</p>
                    {athletes.filter((athlete) => stages[athlete.id] === stage).map((athlete) => (
                      <div key={athlete.id} className="bg-[#151311] hairline-border rounded-lg p-3 mb-2">
                        <button type="button" onClick={() => setSelected(athlete)} className="text-left w-full">
                          <p className="text-sm font-bold text-[#fff9f2]">{athlete.name}</p>
                          <p className="text-[11px] text-[#a8a29e]">{athlete.position} · {athlete.rating || '--'}/100</p>
                        </button>
                        <div className="flex gap-2 mt-2">
                          <button type="button" onClick={() => move(athlete.id, -1)} className="text-xs text-[#a8a29e]">←</button>
                          <button type="button" onClick={() => move(athlete.id, 1)} className="text-xs text-[#f59e0b]">→</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'performance' && <AthletePerformanceTab />}

          {activeTab === 'opportunities' && (
            <AthleteOpportunitiesTab
              onInspectTelemetry={() => setActiveTab('performance')}
              onViewAthlete={() => setActiveTab('athletes')}
            />
          )}

          {activeTab === 'settings' && (
            <ProfileSettingsTab
              athlete={scout}
              onUpdateProfile={() => {}}
              onLogout={onLogout}
            />
          )}

          {activeTab === 'profile' && (
            <div className="panel-navy-depth hairline-border rounded-xl p-6 max-w-2xl">
              <div className="font-label text-xs text-[#f59e0b] uppercase">Account Profile</div>
              <h2 className="font-headline text-2xl text-[#fff9f2] mt-1">{scout.fullName}</h2>
              <p className="text-sm text-[#a8a29e] mt-1">{scout.organizationName || 'Scouting team'} · {scout.location || 'Organization location'}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                <Metric label="Recruiter ID" value={scout.recruiterId || 'Not provided'} color="text-[#f59e0b]" />
                <Metric label="Athletes Tracked" value={athletes.length} color="text-[#22c55e]" />
              </div>
            </div>
          )}
          </div>
        </main>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-[#151311] hairline-border rounded-xl p-6 max-w-lg w-full" onClick={(event) => event.stopPropagation()}>
            <div className="flex justify-between">
              <div>
                <div className="font-label text-xs text-[#f59e0b] uppercase">Private evaluation</div>
                <h2 className="font-headline text-2xl text-[#fff9f2]">{selected.name}</h2>
                <p className="text-sm text-[#a8a29e]">{selected.position} · {selected.team}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-[#a8a29e]"><AppIcon name="x" size={15} /></button>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-5">
              <Metric label="Overall" value={`${selected.rating}/100`} color="text-[#f59e0b]" />
              <Metric label="Speed" value={selected.speed} color="text-[#22c55e]" />
              <Metric label="Skill" value={selected.skill} />
            </div>
            <label className="block text-xs text-[#a8a29e] mt-5">
              Scout notes
              <textarea className="w-full bg-[#1d1a17] hairline-border rounded-xl p-3 mt-1 min-h-24 text-[#fff9f2]" placeholder="Strengths, risks, recommendation..." />
            </label>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  setStages((current) => ({ ...current, [selected.id]: 'Under Evaluation' }));
                  setSelected(null);
                }}
                className="btn-grad-primary flex-1 py-3 rounded-xl font-semibold text-[#fff9f2]"
              >
                Save Evaluation
              </button>
              <button onClick={() => setSelected(null)} className="bg-[#1d1a17] hairline-border px-4 rounded-xl text-[#a8a29e]">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
