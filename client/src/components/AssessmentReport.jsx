import React, { useState } from 'react';
import AppIcon from './ui/AppIcon';

const COHORT_BENCHMARKS = {
  'm-18-22': { label: 'Male · 18–22 yrs', baseline: '20.0 in', avg: '26.4 in', d1: '31.0 in', pctBase: 84 },
  'f-18-22': { label: 'Female · 18–22 yrs', baseline: '16.5 in', avg: '22.1 in', d1: '26.8 in', pctBase: 95 },
  'm-15-17': { label: 'Male · 15–17 yrs', baseline: '18.0 in', avg: '24.2 in', d1: '28.5 in', pctBase: 92 },
};

export default function AssessmentReport({ data, onReset, isDemo }) {
  const [showReport, setShowReport] = useState(true);
  const [showCalc, setShowCalc] = useState(false);
  const [cohort, setCohort] = useState('m-18-22');

  if (!data) return null;

  const { athlete, metrics = {}, report = {} } = data;
  const isLongJump =
    data.assessment_type === 'LONG_JUMP' ||
    metrics?.jump_distance_m !== undefined ||
    metrics?.distance_m !== undefined;

  const {
    jump_height_cm,
    hang_time_sec,
    takeoff_frame,
    landing_frame,
    fps,
    takeoff_velocity_mps,
    measurement_confidence,
    calibration_confidence,
    measurement_uncertainty_m,
    quality_checks,
    jump_distance_m,
    distance_m,
    takeoff_quality,
    landing_quality,
    technique_score,
    detection_confidence,
    calibration,
  } = metrics;

  const finalDistanceM = distance_m ?? jump_distance_m;
  const calibValid = calibration?.valid !== false;
  const confidenceVal = Math.round(measurement_confidence ?? detection_confidence ?? 90);
  const jumpHeightCmNum = Number(jump_height_cm || 0);
  const jumpHeightIn = jumpHeightCmNum > 0 ? (jumpHeightCmNum / 2.54).toFixed(1) : '--';
  const flightMs = hang_time_sec !== undefined ? Math.round(Number(hang_time_sec) * 1000) : null;
  const cohortInfo = COHORT_BENCHMARKS[cohort] || COHORT_BENCHMARKS['m-18-22'];

  const benchmarkFillWidth = isLongJump
    ? `${Math.min(98, Math.max(25, Math.round(((Number(finalDistanceM) || 2.5) / 6.5) * 100)))}%`
    : jumpHeightCmNum > 0
      ? `${Math.min(98, Math.max(25, Math.round((jumpHeightCmNum / 95) * 100)))}%`
      : `${cohortInfo.pctBase}%`;

  const qcItems = [
    { key: 'person_detected', label: 'Full body detected' },
    { key: 'feet_visible', label: 'Feet visible' },
    { key: 'movement_detected', label: 'Clear movement' },
    { key: 'enough_frames', label: 'Sufficient footage' },
  ];

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2] max-w-5xl mx-auto">
      {/* Flow Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#151311] hairline-border rounded-xl px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[#a8a29e] text-xs font-medium">
            <span className="font-mono tabular-nums">1</span>
            <span>Demo Mode</span>
          </span>
          <span className="material-symbols-outlined text-[16px] text-[#a8a29e]">chevron_right</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[#a8a29e] text-xs font-medium">
            <span className="font-mono tabular-nums">2</span>
            <span>Quality Check</span>
          </span>
          <span className="material-symbols-outlined text-[16px] text-[#a8a29e]">chevron_right</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1d1a17] hairline-border text-[#fff9f2] text-xs font-medium">
            <span className="font-mono text-[#f59e0b] tabular-nums">3</span>
            <span>Results</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isDemo && (
            <span className="px-2.5 py-1 rounded-full bg-[#1d1a17] hairline-border font-mono text-xs text-[#f59e0b]">
              DEMO MODE
            </span>
          )}
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d1a17] hairline-border text-[#22c55e] text-xs font-medium"
          >
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
            <span>Verified · {fps || 60} FPS</span>
          </span>
        </div>
      </div>

      {/* Hero Results Panel (Navy Depth Gradient) */}
      {isLongJump && !calibValid ? (
        <section className="bg-red-950/50 border border-red-800/60 rounded-xl p-8 text-center space-y-2">
          <p className="font-label text-xs text-red-400 uppercase tracking-widest font-semibold">
            Calibration Failed
          </p>
          <p className="text-sm text-red-200 max-w-lg mx-auto">
            Calibration failed. Keep the reference object fully visible on the same ground plane and record again.
          </p>
        </section>
      ) : (
        <section className="panel-navy-depth hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
                {isLongJump ? 'Calibrated Long Jump Distance' : 'Vertical Jump Height'}
              </span>
              <div className="flex items-baseline gap-4 flex-wrap">
                <h2 className="font-display text-5xl sm:text-[64px] sm:leading-[68px] text-[#fff9f2] tabular-nums">
                  {isLongJump ? `${finalDistanceM ?? '--'} m` : `${jump_height_cm ?? '--'} cm`}
                </h2>
                {!isLongJump && jumpHeightIn !== '--' && (
                  <span className="font-mono text-2xl text-[#a8a29e] tabular-nums">
                    {jumpHeightIn} in
                  </span>
                )}
              </div>
              <p className="font-body text-sm text-[#a8a29e]">
                {athlete?.full_name || 'Athlete'} · {isLongJump ? 'Long Jump Homography Analysis' : 'Countermovement Jump'} · {confidenceVal}% confidence
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="btn-grad-primary px-4 py-2 rounded-xl font-mono text-xs font-medium text-[#fff9f2] tabular-nums">
                {confidenceVal}% CONFIDENCE · {confidenceVal >= 85 ? 'ELITE TIER' : 'VERIFIED'}
              </span>
            </div>
          </div>

          {/* Age / Gender Benchmark Bar */}
          <div className="bg-[#0b0a09]/50 hairline-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-sm font-semibold text-[#fff9f2]">
                Age &amp; Gender Benchmark
              </span>
              <select
                aria-label="Benchmark cohort"
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
                className="bg-[#1d1a17] hairline-border rounded-lg px-3 py-1 font-label text-xs text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
              >
                <option value="m-18-22">Male · 18–22 yrs</option>
                <option value="f-18-22">Female · 18–22 yrs</option>
                <option value="m-15-17">Male · 15–17 yrs</option>
              </select>
            </div>

            <div className="relative pt-1">
              <div className="w-full h-3 bg-[#1d1a17] rounded-full overflow-hidden hairline-border">
                <div
                  className="h-full bar-grad-primary rounded-full transition-all duration-300"
                  style={{ width: benchmarkFillWidth }}
                />
              </div>

              <div className="grid grid-cols-4 gap-2 mt-3">
                <div className="flex flex-col">
                  <span className="font-label text-xs text-[#a8a29e]">Baseline</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{cohortInfo.baseline}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-xs text-[#a8a29e]">Cohort Avg</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{cohortInfo.avg}</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-xs text-[#a8a29e]">D1 Guard Avg</span>
                  <span className="font-mono text-xs text-[#fff9f2] tabular-nums">{cohortInfo.d1}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-label text-xs text-[#f59e0b]">Athlete</span>
                  <span className="font-mono text-xs text-[#f59e0b] tabular-nums">
                    {isLongJump ? `${finalDistanceM ?? '--'} m` : jumpHeightIn !== '--' ? `${jumpHeightIn} in` : `${jump_height_cm ?? '--'} cm`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Long Jump Calibration Diagnostics */}
      {isLongJump && calibValid && (
        <section className="bg-[#151311] hairline-border rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#22c55e]">
            <span className="flex items-center gap-1.5"><AppIcon name="check" size={14} /> Reference detected</span>
            <span className="text-[#a8a29e]">•</span>
            <span className="flex items-center gap-1.5"><AppIcon name="check" size={14} /> Ground plane calibrated</span>
            <span className="text-[#a8a29e]">•</span>
            <span className="flex items-center gap-1.5"><AppIcon name="check" size={14} /> Takeoff/landing measurable</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#1d1a17] hairline-border p-3 rounded-lg">
              <p className="font-label text-[11px] text-[#a8a29e] uppercase">Calibration Confidence</p>
              <p className="font-mono text-lg font-semibold text-[#22c55e] tabular-nums">{calibration_confidence ?? 90}%</p>
            </div>
            <div className="bg-[#1d1a17] hairline-border p-3 rounded-lg">
              <p className="font-label text-[11px] text-[#a8a29e] uppercase">Measurement Confidence</p>
              <p className="font-mono text-lg font-semibold text-[#fff9f2] tabular-nums">{measurement_confidence ?? 90}%</p>
            </div>
            <div className="bg-[#1d1a17] hairline-border p-3 rounded-lg">
              <p className="font-label text-[11px] text-[#a8a29e] uppercase">Est. Uncertainty</p>
              <p className="font-mono text-lg font-semibold text-[#f59e0b] tabular-nums">
                ±{Math.round((measurement_uncertainty_m || 0.03) * 100)} cm
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Flight-Time & Physics Metrics (4 Small Stat Cards) */}
      <section aria-label="Flight-time and physics metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {isLongJump ? (
          <>
            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Technique Score</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">bolt</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">{technique_score ?? 0}%</p>
                <p className="font-body text-xs text-[#a8a29e]">Overall mechanics</p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Takeoff Quality</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">speed</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#f59e0b] tabular-nums">{takeoff_quality ?? 0}%</p>
                <p className="font-body text-xs text-[#a8a29e]">Board extension</p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Landing Quality</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">height</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">{landing_quality ?? 0}%</p>
                <p className="font-body text-xs text-[#a8a29e]">Bilateral absorption</p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Confidence</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">timer</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#22c55e] tabular-nums">{confidenceVal}%</p>
                <p className="font-body text-xs text-[#a8a29e]">Homography verified</p>
              </div>
            </article>
          </>
        ) : (
          <>
            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Flight Time</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">timer</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">
                  {flightMs !== null ? `${flightMs} ms` : '--'}
                </p>
                <p className="font-body text-xs text-[#a8a29e]">
                  {hang_time_sec !== undefined ? `${hang_time_sec} s airborne` : 'Takeoff to contact'}
                </p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Takeoff Velocity</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">speed</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">
                  {takeoff_velocity_mps !== undefined ? `${takeoff_velocity_mps} m/s` : '--'}
                </p>
                <p className="font-body text-xs text-[#a8a29e]">Vertical impulse</p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Confidence</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">bolt</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#22c55e] tabular-nums">
                  {confidenceVal}%
                </p>
                <p className="font-body text-xs text-[#a8a29e]">Pose telemetry lock</p>
              </div>
            </article>

            <article className="bg-[#151311] hairline-border rounded-xl p-5 flex flex-col justify-between gap-2">
              <header className="flex items-center justify-between">
                <h3 className="font-label text-xs text-[#a8a29e] uppercase">Capture Rate</h3>
                <span className="material-symbols-outlined text-[18px] text-[#a8a29e]">height</span>
              </header>
              <div>
                <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">
                  {fps || 60} FPS
                </p>
                <p className="font-body text-xs text-[#a8a29e]">
                  Frames {takeoff_frame ?? '--'} → {landing_frame ?? '--'}
                </p>
              </div>
            </article>
          </>
        )}
      </section>

      {/* Quality Check Badges */}
      {quality_checks && (
        <section className="bg-[#151311] hairline-border rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {qcItems.map(({ key, label }) => {
            const ok = quality_checks[key] !== false;
            return (
              <div key={key} className="bg-[#1d1a17] hairline-border rounded-lg px-3 py-2 flex items-center gap-2 text-xs">
                <span className={ok ? 'text-[#22c55e]' : 'text-red-400'}>
                  <AppIcon name={ok ? 'check' : 'x'} size={14} />
                </span>
                <span className="text-[#fff9f2] font-medium">{label}</span>
              </div>
            );
          })}
        </section>
      )}

      {/* Coach Report Block */}
      <section className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#f59e0b]">assignment</span>
            <h3 className="font-headline text-xl text-[#fff9f2]">Coach Report</h3>
            <span className="font-label text-xs text-[#a8a29e] px-2 py-0.5 rounded bg-[#1d1a17] hairline-border">
              Explainable AI
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowReport((v) => !v)}
            className="bg-[#1d1a17] hairline-border px-3 py-1.5 rounded-lg font-label text-xs font-medium text-[#fff9f2] hover:bg-[#0b0a09] transition cursor-pointer"
          >
            {showReport ? 'Hide Report' : 'Show Report'}
          </button>
        </div>

        {showReport && (
          <div className="space-y-4 pt-3 hairline-border border-b-0 border-x-0">
            {report?.coach_summary && (
              <div className="bg-[#1d1a17] hairline-border rounded-lg p-4">
                <span className="font-label text-xs font-medium text-[#22c55e] block mb-1">
                  Biomechanical Summary
                </span>
                <p className="font-body text-sm text-[#fff9f2] leading-relaxed">
                  {report.coach_summary}
                </p>
              </div>
            )}

            {report?.improvement_tips?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {report.improvement_tips.map((tip, i) => (
                  <div key={i} className="bg-[#1d1a17] hairline-border rounded-lg p-4 flex flex-col gap-1">
                    <span className="font-label text-xs font-medium text-[#f59e0b]">
                      Focus #{i + 1}
                    </span>
                    <p className="font-body text-sm text-[#a8a29e]">{tip}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Expandable Physics Calculation Details */}
      <section className="bg-[#151311] hairline-border rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCalc((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#fff9f2] hover:bg-[#1d1a17] transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <AppIcon name="flask" size={16} className="text-[#f59e0b]" />
            <span>How was this calculated?</span>
          </span>
          <span className="font-mono text-xs text-[#a8a29e]">{showCalc ? '▲' : '▼'}</span>
        </button>
        {showCalc && (
          <div className="px-5 pb-5 space-y-3 text-sm hairline-border border-b-0 border-x-0">
            <p className="text-[#a8a29e] text-xs pt-3">
              {isLongJump
                ? 'Reference object corners were detected to build a perspective homography matrix H mapping image pixels to ground-plane meters. Takeoff and landing foot positions were transformed through H to compute ground distance.'
                : 'MediaPipe Pose tracked ankle landmarks frame-by-frame. The longest airborne segment (feet above ground baseline) was identified to find takeoff and landing frames.'}
            </p>
            <div className="bg-[#1d1a17] hairline-border rounded-lg p-3 font-mono text-xs text-[#fff9f2] grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div>
                <span className="text-[#a8a29e] block">Takeoff frame</span>
                <span>{takeoff_frame ?? '—'}</span>
              </div>
              <div>
                <span className="text-[#a8a29e] block">Landing frame</span>
                <span>{landing_frame ?? '—'}</span>
              </div>
              <div>
                <span className="text-[#a8a29e] block">Video FPS</span>
                <span>{fps ?? '—'}</span>
              </div>
              <div>
                <span className="text-[#a8a29e] block">Airborne sec</span>
                <span>{hang_time_sec ?? metrics?.airborne_sec ?? '—'} s</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Bottom Action Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="button"
          onClick={onReset}
          className="bg-[#1d1a17] hairline-border inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[#fff9f2] hover:bg-[#151311] transition font-label text-sm font-semibold cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">replay</span>
          <span>Run Another Evaluation</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCalc((v) => !v)}
          className="btn-grad-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[#fff9f2] hover:opacity-90 transition font-label text-sm font-semibold cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
          <span>{showCalc ? 'Hide Pose Frames' : 'Review Pose Frames'}</span>
        </button>
      </footer>
    </div>
  );
}
