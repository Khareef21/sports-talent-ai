import React, { useState } from 'react';
import AppIcon from '../ui/AppIcon';

const INPUT_SOURCES = [
  {
    id: 'cmj-guard',
    label: 'CMJ Guard · 60 FPS',
    title: 'Countermovement Jump — Guard',
    subtitle: 'Combine court · 45° side angle',
    badge: '60 FPS',
    status: '17/17 keypoints',
    statusTone: 'ok',
    duration: '00:04.2',
    isCamera: false,
  },
  {
    id: 'approach-forward',
    label: 'Approach Vertical · 120 FPS',
    title: 'Approach Vertical — Forward',
    subtitle: 'Two-step run-up · Vertec frame',
    badge: '120 FPS',
    status: '17/17 keypoints',
    statusTone: 'ok',
    duration: '00:05.8',
    isCamera: false,
  },
  {
    id: 'standing-reach',
    label: 'Standing Reach + Jump · 60 FPS',
    title: 'Standing Reach + Jump',
    subtitle: 'Baseline calibration + takeoff',
    badge: '60 FPS',
    status: 'Low-light sample',
    statusTone: 'warn',
    duration: '00:06.1',
    isCamera: false,
  },
  {
    id: 'live-camera',
    label: 'Live Camera Feed · 60 FPS',
    title: 'Live Camera or Video Upload',
    subtitle: 'WebRTC webcam or MP4 / MOV',
    badge: '1080p+',
    status: 'Requires 3m distance',
    statusTone: 'muted',
    duration: 'Live / File',
    isCamera: true,
  },
];

export default function PreTestInstructions({
  testType = 'VERTICAL_JUMP',
  refWidthM = 1.0,
  setRefWidthM,
  refHeightM = 0.5,
  setRefHeightM,
  demoMode = true,
  setDemoMode,
  onProceed,
  onRunDemoSample,
  onBack,
}) {
  const isVerticalJump = testType === 'VERTICAL_JUMP';
  const [selectedSourceId, setSelectedSourceId] = useState('cmj-guard');
  const [ageBracket, setAgeBracket] = useState('18-22');
  const [division, setDivision] = useState('Male');
  const [heightCm, setHeightCm] = useState(191);
  const [massKg, setMassKg] = useState(84);

  const selectedSource =
    INPUT_SOURCES.find((item) => item.id === selectedSourceId) || INPUT_SOURCES[0];

  const handlePrimaryAction = () => {
    if (selectedSource.isCamera || !onRunDemoSample) {
      onProceed?.();
    } else {
      onRunDemoSample(selectedSource, { ageBracket, division, heightCm, massKg });
    }
  };

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2] max-w-5xl mx-auto">
      {/* Flow Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#151311] hairline-border rounded-xl px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-[#a8a29e] hover:text-[#fff9f2] mr-2 cursor-pointer"
          >
            ← Tests
          </button>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1d1a17] hairline-border text-[#fff9f2] text-xs font-medium">
            <span className="font-mono text-[#f59e0b] tabular-nums">1</span>
            <span>Demo Mode</span>
          </span>
          <span className="material-symbols-outlined text-[16px] text-[#a8a29e]">chevron_right</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[#a8a29e] text-xs font-medium">
            <span className="font-mono tabular-nums">2</span>
            <span>Quality Check</span>
          </span>
          <span className="material-symbols-outlined text-[16px] text-[#a8a29e]">chevron_right</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[#a8a29e] text-xs font-medium">
            <span className="font-mono tabular-nums">3</span>
            <span>Results</span>
          </span>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d1a17] hairline-border text-[#22c55e] text-xs font-medium"
        >
          <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
          <span>Pose Engine Ready</span>
        </span>
      </div>

      {/* Hero Setup Panel (Navy Depth Gradient) */}
      <section className="panel-navy-depth hairline-border rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 flex flex-col gap-3">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Step 1 · Input Source &amp; Calibration
          </span>
          <h2 className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2]">
            {isVerticalJump ? 'Vertical Jump Evaluation' : 'Long Jump Evaluation'}
          </h2>
          <p className="font-body text-sm text-[#a8a29e] max-w-prose">
            Select a pre-recorded combine clip in Demo Mode or connect a live camera feed. Pose estimation verifies framing and 17-keypoint confidence before computing physics metrics.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-2">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="btn-grad-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[#fff9f2] font-label text-sm font-semibold hover:opacity-90 transition cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              play_arrow
            </span>
            <span>{selectedSource.isCamera ? 'Choose Video Source' : 'Run Quality Check'}</span>
          </button>
          <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
            Selected: {selectedSource.label}
          </span>
        </div>
      </section>

      {/* Source Mode & Athlete Context Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 8 Cols: Demo Clips + Live Camera */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-xl text-[#fff9f2]">Select Demo Clip or Camera</h3>
            <span className="font-label text-xs text-[#a8a29e]">4 input sources</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {INPUT_SOURCES.map((source) => {
              const isSelected = source.id === selectedSourceId;
              return (
                <button
                  key={source.id}
                  type="button"
                  onClick={() => setSelectedSourceId(source.id)}
                  className={`text-left bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-4 transition hover:bg-[#1d1a17] cursor-pointer ${
                    isSelected ? 'clip-card-active' : ''
                  }`}
                >
                  <header className="flex items-start justify-between gap-2 w-full">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-title text-base font-semibold text-[#fff9f2]">
                        {source.title}
                      </h4>
                      <span className="font-body text-sm text-[#a8a29e]">{source.subtitle}</span>
                    </div>
                    {source.isCamera ? (
                      <span className="material-symbols-outlined text-[20px] text-[#a8a29e]">
                        videocam
                      </span>
                    ) : (
                      <span
                        className={`font-mono text-xs px-2 py-0.5 rounded hairline-border tabular-nums ${
                          isSelected
                            ? 'text-[#f59e0b] bg-[#151311]'
                            : 'text-[#a8a29e] bg-[#1d1a17]'
                        }`}
                      >
                        {source.badge}
                      </span>
                    )}
                  </header>

                  <div className="flex items-center justify-between w-full pt-2 hairline-border border-b-0 border-x-0">
                    <span
                      className={`font-label text-xs inline-flex items-center gap-1 ${
                        source.statusTone === 'ok'
                          ? 'text-[#22c55e]'
                          : source.statusTone === 'warn'
                            ? 'text-[#f59e0b]'
                            : 'text-[#a8a29e]'
                      }`}
                    >
                      {source.statusTone === 'ok' && (
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      )}
                      {source.statusTone === 'warn' && (
                        <span className="material-symbols-outlined text-[16px]">warning</span>
                      )}
                      <span>{source.status}</span>
                    </span>
                    <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
                      {source.isCamera ? source.badge : source.duration}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between bg-[#151311] hairline-border rounded-xl px-4 py-3 text-xs text-[#a8a29e]">
            <span>Prefer to record or upload directly with your device camera?</span>
            <button
              type="button"
              onClick={onProceed}
              className="font-semibold text-[#f59e0b] hover:underline cursor-pointer"
            >
              Open Live Camera / Upload →
            </button>
          </div>
        </div>

        {/* Right 4 Cols: Athlete Benchmark & Calibration Parameters */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-xl text-[#fff9f2]">Athlete Cohort</h3>
            <span className="font-label text-xs text-[#a8a29e]">Benchmarking</span>
          </div>

          <div className="bg-[#151311] hairline-border rounded-xl p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="athlete-age" className="font-label text-xs text-[#a8a29e]">
                  Age Bracket
                </label>
                <select
                  id="athlete-age"
                  value={ageBracket}
                  onChange={(e) => setAgeBracket(e.target.value)}
                  className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2.5 font-body text-sm text-[#fff9f2] focus:border-[#f59e0b] focus:outline-none"
                >
                  <option value="18-22">18–22 years (Collegiate / U23)</option>
                  <option value="15-17">15–17 years (Varsity / U18)</option>
                  <option value="23-29">23–29 years (Pro / Open)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-xs text-[#a8a29e]">Division</span>
                <div className="grid grid-cols-2 gap-2">
                  {['Male', 'Female'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDivision(opt)}
                      className={`rounded-xl py-2 px-3 font-label text-sm font-semibold hairline-border transition cursor-pointer ${
                        division === opt
                          ? 'bg-[#1d1a17] border-[#f59e0b] text-[#fff9f2]'
                          : 'bg-[#151311] text-[#a8a29e] hover:text-[#fff9f2]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="athlete-height" className="font-label text-xs text-[#a8a29e]">
                    Height (cm)
                  </label>
                  <input
                    id="athlete-height"
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-mono text-xs text-[#fff9f2] tabular-nums focus:border-[#f59e0b] focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="athlete-mass" className="font-label text-xs text-[#a8a29e]">
                    Mass (kg)
                  </label>
                  <input
                    id="athlete-mass"
                    type="number"
                    value={massKg}
                    onChange={(e) => setMassKg(e.target.value)}
                    className="bg-[#1d1a17] hairline-border rounded-xl px-3 py-2 font-mono text-xs text-[#fff9f2] tabular-nums focus:border-[#f59e0b] focus:outline-none"
                  />
                </div>
              </div>

              {!isVerticalJump && (
                <div className="pt-3 hairline-border border-b-0 border-x-0 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f59e0b]">
                    <AppIcon name="target" size={15} />
                    <span>ArUco Ground Calibration</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="font-label text-[11px] text-[#a8a29e]">
                      Ref width (m)
                      <input
                        type="number"
                        step="0.01"
                        min="0.05"
                        max="10"
                        value={refWidthM}
                        onChange={(e) => setRefWidthM && setRefWidthM(e.target.value)}
                        className="mt-1 w-full bg-[#1d1a17] hairline-border rounded-xl px-2.5 py-1.5 font-mono text-xs text-[#fff9f2]"
                      />
                    </label>
                    <label className="font-label text-[11px] text-[#a8a29e]">
                      Ref length (m)
                      <input
                        type="number"
                        step="0.01"
                        min="0.05"
                        max="10"
                        value={refHeightM}
                        onChange={(e) => setRefHeightM && setRefHeightM(e.target.value)}
                        className="mt-1 w-full bg-[#1d1a17] hairline-border rounded-xl px-2.5 py-1.5 font-mono text-xs text-[#fff9f2]"
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#fff9f2] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={demoMode}
                      onChange={(e) => setDemoMode && setDemoMode(e.target.checked)}
                      className="w-4 h-4 accent-[#f59e0b]"
                    />
                    <span>Enable Demo Calibration Mode</span>
                  </label>
                </div>
              )}
            </div>

            <div className="bg-[#1d1a17] hairline-border rounded-lg p-4 flex flex-col gap-1">
              <span className="font-label text-xs text-[#a8a29e]">Physics Calibration</span>
              <p className="font-body text-xs text-[#fff9f2]">
                Height scales pixel-to-meter ratio; mass enables relative peak power (W/kg).
              </p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
