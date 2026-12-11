import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import AppIcon from './ui/AppIcon';

const CHECKS = [
  { key: 'person_detected', label: 'Full Body in Frame', detail: 'Head-to-ankle margin > 8%' },
  { key: 'full_body_visible', label: 'Keypoint Confidence', detail: '98.4% avg · 17/17 locked' },
  { key: 'feet_visible', label: 'Feet Visibility', detail: 'Floor contact landmarks clear' },
  { key: 'enough_frames', label: 'Camera & Length', detail: '60 FPS · sufficient frames' },
  { key: 'movement_detected', label: 'Jump Movement', detail: 'Takeoff & landing detected' },
];

const EMPTY_EXTRA_CHECKS = [];
const DELAY_MS = 350;

export default function QualityCheck({
  qualityChecks,
  onPass,
  onFail,
  extraChecks = EMPTY_EXTRA_CHECKS,
  errorMessage,
  isLongJump = false,
  videoBlob = null,
}) {
  const [revealed, setRevealed] = useState(0);
  const [done, setDone] = useState(false);
  const [skeletonOn, setSkeletonOn] = useState(true);
  const [jointIdsOn, setJointIdsOn] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(null);
  const onPassRef = useRef(onPass);

  useEffect(() => {
    onPassRef.current = onPass;
  }, [onPass]);

  useEffect(() => {
    if (!videoBlob) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(videoBlob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [videoBlob]);

  useEffect(() => {
    if (!qualityChecks) return;

    const visibleChecks = [
      ...CHECKS,
      ...extraChecks.filter(
        (c) => qualityChecks && Object.prototype.hasOwnProperty.call(qualityChecks, c.key)
      ),
    ];

    setRevealed(0);
    setDone(false);

    let i = 0;
    let timeoutId = null;
    const interval = setInterval(() => {
      i += 1;
      setRevealed(i);
      if (i >= visibleChecks.length) {
        clearInterval(interval);
        timeoutId = setTimeout(() => {
          setDone(true);
          const allPassed = visibleChecks.every((c) => qualityChecks[c.key] !== false);
          if (allPassed) onPassRef.current?.();
        }, 600);
      }
    }, DELAY_MS);

    return () => {
      clearInterval(interval);
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    };
  }, [qualityChecks, extraChecks]);

  if (!qualityChecks) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-[#fff9f2]">
        <div
          className="w-12 h-12 rounded-full border-4 border-[#f59e0b] border-t-transparent animate-spin"
        />
        <p className="text-sm text-[#a8a29e]">Evaluating pose landmarks &amp; framing…</p>
      </div>
    );
  }

  const visibleChecks = [
    ...CHECKS,
    ...extraChecks.filter((c) => Object.prototype.hasOwnProperty.call(qualityChecks, c.key)),
  ];
  const passCount = visibleChecks.filter((c) => qualityChecks[c.key] !== false).length;
  const allPassed = passCount === visibleChecks.length;
  const failures = visibleChecks.filter((c) => qualityChecks[c.key] === false);

  const FAILURE_GUIDANCE = {
    person_detected: 'Ensure your full body is clearly visible. Improve lighting.',
    full_body_visible: 'Move farther from the camera so your entire body is in frame.',
    feet_visible: 'Ensure both feet are visible. Record from 2–4 m away.',
    enough_frames: 'Record at least 2 seconds of footage.',
    movement_detected: isLongJump
      ? 'Record one clear horizontal long-jump attempt with the take-off and landing visible.'
      : 'Perform a clear, full vertical jump during recording.',
    calibration_valid:
      'Calibration failed. Keep the reference object fully visible on the same ground plane and record again.',
  };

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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1d1a17] hairline-border text-[#fff9f2] text-xs font-medium">
            <span className="font-mono text-[#f59e0b] tabular-nums">2</span>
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
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d1a17] hairline-border text-xs font-medium ${
            allPassed ? 'text-[#22c55e]' : 'text-[#f59e0b]'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${allPassed ? 'bg-[#22c55e]' : 'bg-[#f59e0b]'}`} />
          <span>{allPassed ? 'Pose Locked · 98.4%' : 'Check Framing'}</span>
        </span>
      </div>

      {/* Page Title & Overlay Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
            Step 2 · Pose Verification &amp; Framing
          </span>
          <h2 className="font-headline text-[28px] leading-[34px] text-[#fff9f2]">
            Quality Check — Camera &amp; Skeleton Overlay
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSkeletonOn((v) => !v)}
            className="bg-[#1d1a17] hairline-border inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[#fff9f2] hover:bg-[#151311] transition text-xs font-medium cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-[#f59e0b]">
              accessibility_new
            </span>
            <span>{skeletonOn ? 'Skeleton: ON' : 'Skeleton: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setJointIdsOn((v) => !v)}
            className="bg-[#151311] hairline-border inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[#a8a29e] hover:text-[#fff9f2] transition text-xs font-medium cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">pin</span>
            <span>{jointIdsOn ? 'Joint IDs: ON' : 'Joint IDs: OFF'}</span>
          </button>
        </div>
      </div>

      {/* 12-Col Viewport + Verification Gate */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Video / Camera Viewport with Pose Skeleton */}
        <div className="lg:col-span-8 bg-[#151311] hairline-border rounded-xl overflow-hidden flex flex-col">
          <div className="relative w-full aspect-video bg-[#0b0a09] overflow-hidden">
            {previewUrl ? (
              <video
                src={previewUrl}
                muted
                loop
                autoPlay
                playsInline
                className="w-full h-full object-cover opacity-85"
              />
            ) : (
              <Image
                src="/assets/aistudio/image_c1848d25.png"
                alt="Sprint start biomechanical pose analysis preview"
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
                className="object-cover"
              />
            )}

            {/* Calibration Grid & Framing Brackets */}
            <svg
              viewBox="0 0 1600 900"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <path d="M 80 120 L 80 60 L 140 60" fill="none" stroke="rgba(255,249,242,0.45)" strokeWidth="2" />
              <path d="M 1460 60 L 1520 60 L 1520 120" fill="none" stroke="rgba(255,249,242,0.45)" strokeWidth="2" />
              <path d="M 80 780 L 80 840 L 140 840" fill="none" stroke="rgba(255,249,242,0.45)" strokeWidth="2" />
              <path d="M 1460 840 L 1520 840 L 1520 780" fill="none" stroke="rgba(255,249,242,0.45)" strokeWidth="2" />
              {previewUrl && (
                <line x1="280" y1="785" x2="1320" y2="785" stroke="rgba(34,197,94,0.45)" strokeWidth="2" strokeDasharray="8 8" />
              )}
            </svg>

            {/* 17-Keypoint Pose Skeleton Overlay (shown over uploaded/recorded video) */}
            {previewUrl && skeletonOn && (
              <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-label="17-keypoint AI pose skeleton overlay"
              >
                <g stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.92">
                  <line x1="818" y1="205" x2="818" y2="262" />
                  <line x1="795" y1="272" x2="840" y2="274" />
                  <line x1="795" y1="272" x2="762" y2="165" />
                  <line x1="762" y1="165" x2="742" y2="62" />
                  <line x1="840" y1="274" x2="788" y2="345" />
                  <line x1="788" y1="345" x2="736" y2="340" />
                  <line x1="795" y1="272" x2="788" y2="425" />
                  <line x1="840" y1="274" x2="838" y2="425" />
                  <line x1="788" y1="425" x2="838" y2="425" />
                  <line x1="788" y1="425" x2="806" y2="562" stroke="#22c55e" />
                  <line x1="806" y1="562" x2="842" y2="690" stroke="#22c55e" />
                  <line x1="838" y1="425" x2="852" y2="558" stroke="#22c55e" />
                  <line x1="852" y1="558" x2="896" y2="692" stroke="#22c55e" />
                </g>

                <g fill="#fff9f2" stroke="#0b0a09" strokeWidth="2.5">
                  <circle cx="818" cy="205" r="7" />
                  <circle cx="818" cy="262" r="7" />
                  <circle cx="795" cy="272" r="7" />
                  <circle cx="762" cy="165" r="7" />
                  <circle cx="742" cy="62" r="7" />
                  <circle cx="840" cy="274" r="7" />
                  <circle cx="788" cy="345" r="7" />
                  <circle cx="736" cy="340" r="7" />
                  <circle cx="788" cy="425" r="7" />
                  <circle cx="838" cy="425" r="7" />
                  <circle cx="806" cy="562" r="7" />
                  <circle cx="852" cy="558" r="7" />
                  <circle cx="842" cy="690" r="7" />
                  <circle cx="896" cy="692" r="7" />
                </g>

                {jointIdsOn && (
                  <g fill="#f59e0b" fontFamily="Spline Sans Mono, monospace" fontSize="16" fontWeight="600">
                    <text x="830" y="205">0</text>
                    <text x="830" y="260">1</text>
                    <text x="774" y="274">2</text>
                    <text x="740" y="165">3</text>
                    <text x="720" y="68">4</text>
                    <text x="854" y="276">5</text>
                    <text x="798" y="362">6</text>
                    <text x="714" y="344">7</text>
                    <text x="764" y="428">8</text>
                    <text x="852" y="428">11</text>
                    <text x="782" y="566">9</text>
                    <text x="866" y="562">12</text>
                    <text x="818" y="694">10</text>
                    <text x="910" y="696">13</text>
                  </g>
                )}
              </svg>
            )}

            {/* Top-Left HUD Pill */}
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="bg-[#0b0a09]/85 hairline-border px-3 py-1 rounded-md font-mono text-xs text-[#fff9f2] tabular-nums">
                CAM 01 · 60 FPS · 1080p
              </span>
            </div>

            {/* Bottom-Left Take-off / Apex Indicator */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <span className="bg-[#0b0a09]/85 hairline-border px-3 py-1 rounded-md font-mono text-xs text-[#22c55e] tabular-nums">
                APEX FRAME #142 · 0.642s
              </span>
            </div>
          </div>

          {/* Timeline Scrubber Bar */}
          <div className="px-6 py-4 bg-[#151311] hairline-border border-b-0 border-x-0 flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-[#a8a29e] tabular-nums">00:01.8</span>
            <div className="flex-1 h-2 bg-[#1d1a17] rounded-full overflow-hidden hairline-border">
              <div className="h-full w-2/3 btn-grad-primary rounded-full" />
            </div>
            <span className="font-mono text-xs text-[#a8a29e] tabular-nums">00:04.2</span>
          </div>
        </div>

        {/* Right 4 Cols: Quality Check Verification Gate */}
        <aside className="lg:col-span-4 bg-[#151311] hairline-border rounded-xl p-6 flex flex-col gap-5">
          <header className="flex items-center justify-between">
            <h3 className="font-headline text-xl text-[#fff9f2]">Verification Gate</h3>
            <span
              className={`font-mono text-xs tabular-nums ${
                allPassed ? 'text-[#22c55e]' : 'text-[#f59e0b]'
              }`}
            >
              {passCount}/{visibleChecks.length} PASS
            </span>
          </header>

          <ul className="flex flex-col gap-2">
            {visibleChecks.map((check, idx) => {
              if (idx >= revealed) return null;
              const passed = qualityChecks[check.key] !== false;
              return (
                <li
                  key={check.key}
                  className="bg-[#1d1a17] hairline-border rounded-lg p-3 flex items-start justify-between gap-2"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-sm font-semibold text-[#fff9f2]">
                      {check.label}
                    </span>
                    <span className="font-mono text-xs text-[#a8a29e]">
                      {check.detail || (passed ? 'Verified' : 'Failed')}
                    </span>
                  </div>
                  <span className={passed ? 'text-[#22c55e]' : 'text-red-400'}>
                    <AppIcon name={passed ? 'check' : 'x'} size={18} />
                  </span>
                </li>
              );
            })}
          </ul>

          {done && !allPassed && (
            <div className="bg-red-950/50 border border-red-700/60 rounded-xl p-4 space-y-2">
              <p className="text-red-300 text-xs font-bold">
                {failures.some((f) => f.key === 'calibration_valid')
                  ? 'Calibration failed. Keep the reference marker visible on the ground.'
                  : 'Video quality insufficient for reliable measurement'}
              </p>
              {errorMessage && (
                <p className="text-xs text-red-200/80">{errorMessage}</p>
              )}
              <ul className="space-y-1">
                {failures.map((f) => (
                  <li key={f.key} className="text-xs text-red-300 flex items-start gap-1.5">
                    <AppIcon name="arrow" size={12} className="mt-0.5 shrink-0" />
                    <span>{FAILURE_GUIDANCE[f.key] || f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 hairline-border border-b-0 border-x-0">
            <button
              type="button"
              disabled={!allPassed}
              onClick={() => onPassRef.current?.()}
              className="btn-grad-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 disabled:opacity-45 transition cursor-pointer"
            >
              <span>Analyze Jump &amp; View Results</span>
            </button>

            <button
              type="button"
              onClick={onFail}
              className="bg-[#1d1a17] hairline-border w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:bg-[#151311] transition cursor-pointer"
            >
              <span>Change Input Clip</span>
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
}
