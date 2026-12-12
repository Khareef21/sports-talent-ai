import React, { useState, useEffect, useCallback } from 'react';
import CameraRecorder from '../components/CameraRecorder';
import VideoUploader from '../components/VideoUploader';
import QualityCheck from '../components/QualityCheck';
import AssessmentReport from '../components/AssessmentReport';
import AuthView from '../components/auth/AuthView';
import PreTestInstructions from '../components/assessment/PreTestInstructions';
import AthleteNavHeader from '../components/dashboard/AthleteNavHeader';
import NavigationSidebar from '../components/dashboard/NavigationSidebar';
import OverviewTab from '../components/dashboard/OverviewTab';
import AthletesDirectoryTab from '../components/dashboard/AthletesDirectoryTab';
import ProfileSettingsTab from '../components/dashboard/ProfileSettingsTab';
import ScoutWorkspace from '../components/dashboard/ScoutWorkspace';
import AthleteProfileTab from '../components/dashboard/AthleteProfileTab';
import AthletePerformanceTab from '../components/dashboard/AthletePerformanceTab';
import AthleteOpportunitiesTab from '../components/dashboard/AthleteOpportunitiesTab';
import Footer from '../components/layout/Footer';
import AppIcon from '../components/ui/AppIcon';
import BrandLogo from '../components/ui/BrandLogo';

import { API_BASE, parseApiError } from '../lib/api';
import {
  getCurrentAthlete,
  saveAthleteProfile,
  logoutAthlete,
  getAthleteAssessments,
  saveAssessmentRecord,
  findProfile,
} from '../lib/auth';

const LONG_JUMP_EXTRA_CHECKS = [
  { key: 'calibration_valid', label: 'Ground plane calibrated' },
];
const NO_EXTRA_CHECKS = [];

export default function Home() {
  // ── Authentication State ──
  const [athlete, setAthlete] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [authLoaded, setAuthLoaded] = useState(false);

  // ── Navigation & View State ──
  // View mode: 'dashboard' | 'assessment_flow' | 'view_report'
  const [viewMode, setViewMode] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('overview'); // overview | athletes | assessments | performance | opportunities | settings | profile

  // ── Assessment Workflow State ──
  // Workflow step: 'select_test' | 'instructions' | 'input_method' | 'record' | 'upload' | 'quality_check' | 'analyzing' | 'results'
  const [assessmentStep, setAssessmentStep] = useState('select_test');
  const [selectedTest, setSelectedTest] = useState('VERTICAL_JUMP');
  const [videoSource, setVideoSource] = useState(null);
  const [videoBlob, setVideoBlob] = useState(null);
  const [qualityChecks, setQualityChecks] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [refWidthM, setRefWidthM] = useState(1.0);
  const [refHeightM, setRefHeightM] = useState(0.5);
  const [demoMode, setDemoMode] = useState(true);
  const [demoSample, setDemoSample] = useState(null);

  // Load authenticated athlete on mount
  useEffect(() => {
    const saved = getCurrentAthlete();
    if (saved) {
      setAthlete(saved);
      const history = getAthleteAssessments(saved.id);
      setAssessments(history);
    }
    setAuthLoaded(true);
  }, []);

  // ── Auth Actions ──
  const handleAuthenticate = (profileData) => {
    const saved = saveAthleteProfile(profileData);
    setAthlete(saved);
    const history = getAthleteAssessments(saved.id);
    setAssessments(history);
    setViewMode('dashboard');
    setActiveTab('overview');
  };

  const handleLogin = (credentials) => {
    const saved = findProfile(credentials);
    if (!saved) return null;
    setAthlete(saved);
    setAssessments(getAthleteAssessments(saved.id));
    setViewMode('dashboard');
    setActiveTab('overview');
    return saved;
  };

  const handleLogout = () => {
    logoutAthlete();
    setAthlete(null);
    setAssessments([]);
    setViewMode('dashboard');
    setActiveTab('overview');
  };

  const handleUpdateProfile = (updatedData) => {
    if (!athlete) return;
    const merged = { ...athlete, ...updatedData };
    const saved = saveAthleteProfile(merged);
    setAthlete(saved);
  };

  // ── Assessment Flow Actions ──
  const startNewAssessment = (testType = 'VERTICAL_JUMP') => {
    setSelectedTest(testType);
    setAssessmentStep('select_test');
    setVideoBlob(null);
    setDemoSample(null);
    setQualityChecks(null);
    setAnalysisError(null);
    setCurrentReport(null);
    setViewMode('assessment_flow');
  };

  const handleSelectTest = (testType) => {
    setSelectedTest(testType);
    setAssessmentStep('instructions');
  };

  const handleProceedFromInstructions = () => {
    setDemoSample(null);
    setAssessmentStep('input_method');
  };

  const handleRunDemoSample = (source, cohortParams) => {
    setVideoBlob(null);
    setVideoSource('demo');
    setDemoSample({ source, cohortParams });
    setAnalysisError(null);
    setCurrentReport(null);
    setQualityChecks({
      person_detected: true,
      full_body_visible: true,
      feet_visible: true,
      enough_frames: true,
      movement_detected: true,
      ...(selectedTest === 'LONG_JUMP' ? { calibration_valid: true } : {}),
    });
    setAssessmentStep('quality_check');
  };

  const chooseInputMethod = (method) => {
    setVideoSource(method);
    setAssessmentStep(method); // 'record' | 'upload'
  };

  // Build multipart form data for endpoints
  const buildVideoForm = (blob, source) => {
    const fd = new FormData();
    fd.append('video', blob, source === 'camera' ? 'jump.webm' : blob.name || 'jump.mp4');
    return fd;
  };

  // Execute full analysis against backend
  const runAssessment = useCallback(
    async (blob, source) => {
      setAssessmentStep('analyzing');
      setAnalysisError(null);

      const fd = buildVideoForm(blob, source);
      fd.append('full_name', athlete?.fullName || 'Athlete');
      fd.append('age', athlete?.age || 18);
      fd.append('gender', athlete?.gender || 'Male');
      fd.append('state_district', athlete?.location || 'District');
      const isLongJump = selectedTest === 'LONG_JUMP';
      fd.append('test_type', isLongJump ? 'LONG_JUMP' : 'VERTICAL_JUMP');
      if (isLongJump) {
        fd.append('ref_width_m', String(refWidthM));
        fd.append('ref_height_m', String(refHeightM));
        fd.append('demo_mode', demoMode ? 'true' : 'false');
      }

      try {
        const endpoint = isLongJump ? `${API_BASE}/assess/long-jump` : `${API_BASE}/assess`;
        const res = await fetch(endpoint, { method: 'POST', body: fd });

        if (res.status === 422) {
          const errData = await res.json();
          const parsed = parseApiError(errData, 'Video quality is insufficient for reliable measurement.');
          setQualityChecks(
            parsed.qualityChecks || {
              person_detected: false,
              full_body_visible: false,
              feet_visible: false,
              enough_frames: false,
              movement_detected: false,
            }
          );
          setAnalysisError(parsed.message);
          setAssessmentStep('quality_check');
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ detail: 'Server processing error.' }));
          const parsed = parseApiError(errData, `HTTP ${res.status}`);
          throw new Error(parsed.message);
        }

        const data = await res.json();
        setCurrentReport(data);

        // Persist assessment result against athlete
        if (athlete?.id) {
          const updatedHistory = saveAssessmentRecord(athlete.id, data);
          setAssessments(updatedHistory);
        }

        setAssessmentStep('results');
      } catch (err) {
        setAnalysisError(`Analysis failed: ${err.message}. Check that the backend server is running.`);
        setAssessmentStep('analyzing');
      }
    },
    [athlete, selectedTest, refWidthM, refHeightM, demoMode]
  );

  // Quality check step execution
  const handleVideoReady = useCallback(
    async (blob, source) => {
      setVideoBlob(blob);
      setVideoSource(source);
      setQualityChecks(null);
      setAnalysisError(null);
      setCurrentReport(null);
      setAssessmentStep('quality_check');

      try {
        const res = await fetch(`${API_BASE}/quality-check`, {
          method: 'POST',
          body: buildVideoForm(blob, source),
        });
        const data = await res.json().catch(() => ({}));

        if (res.status === 422) {
          const parsed = parseApiError(data, 'We couldn’t clearly detect your full body. Move farther from the camera and make sure your head and feet remain visible.');
          setQualityChecks(
            parsed.qualityChecks || {
              person_detected: false,
              full_body_visible: false,
              feet_visible: false,
              enough_frames: false,
              movement_detected: false,
            }
          );
          setAnalysisError(parsed.message);
          return;
        }

        if (!res.ok) {
          const parsed = parseApiError(data, `Quality check failed (HTTP ${res.status}).`);
          throw new Error(parsed.message);
        }

        setQualityChecks(data.quality_checks);
      } catch (err) {
        setAnalysisError(`Quality check failed: ${err.message}. Ensure backend is running.`);
      }
    },
    []
  );

  const onQualityPass = useCallback(() => {
    if (videoBlob) {
      runAssessment(videoBlob, videoSource);
      return;
    }
    if (demoSample) {
      const isLong = selectedTest === 'LONG_JUMP';
      const fps = demoSample.source?.badge?.includes('120') ? 120 : 60;
      const sampleReport = {
        assessment_id: `demo_${Date.now()}`,
        assessment_type: isLong ? 'LONG_JUMP' : 'VERTICAL_JUMP',
        athlete: {
          full_name: athlete?.fullName || 'Marcus Vance',
          age: athlete?.age || 19,
          gender: demoSample.cohortParams?.division || athlete?.gender || 'Male',
          location: athlete?.location || 'Combine Court',
        },
        metrics: isLong
          ? {
              distance_m: 6.42,
              jump_distance_m: 6.42,
              takeoff_quality: 94,
              landing_quality: 96,
              technique_score: 95,
              measurement_confidence: 96,
              calibration_confidence: 95,
              measurement_uncertainty_m: 0.02,
              fps,
              takeoff_frame: 92,
              landing_frame: 142,
              hang_time_sec: 0.642,
              calibration: { valid: true, reprojection_error: 0.014 },
              quality_checks: qualityChecks,
            }
          : {
              jump_height_cm: 86.9,
              hang_time_sec: 0.642,
              takeoff_velocity_mps: 4.12,
              measurement_confidence: 98,
              fps,
              takeoff_frame: 104,
              landing_frame: 142,
              quality_checks: qualityChecks,
            },
        report: {
          coach_summary:
            'Full hip (176°), knee (174°), and ankle plantarflexion achieved within 16 ms of toe-off with 96.2% bilateral landing symmetry.',
          improvement_tips: [
            'Shortening countermovement dip by 25 ms can yield +0.8 in via faster stretch-shortening recoil.',
            'Maintain symmetrical knee alignment (< 3.5° frontal-plane valgus) on ground contact.',
            'Keep arm swing synchronized with hip extension through takeoff apex.',
          ],
        },
      };
      setCurrentReport(sampleReport);
      setAssessmentStep('results');
    }
  }, [videoBlob, videoSource, runAssessment, demoSample, selectedTest, athlete, qualityChecks]);

  const onQualityFail = () => {
    setAssessmentStep(demoSample ? 'instructions' : 'input_method');
    setDemoSample(null);
    setQualityChecks(null);
    setAnalysisError(null);
  };

  const handleViewPastReport = (reportData) => {
    setCurrentReport(reportData);
    setViewMode('view_report');
  };

  const returnToDashboard = () => {
    setViewMode('dashboard');
    setActiveTab('overview');
  };

  if (!authLoaded) {
    return (
      <div className="min-h-screen bg-[#06121a] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#74c9ff] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#a1afc7]">Loading AthleteX…</p>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // Unauthenticated State (Signup / Login)
  // ─────────────────────────────────────────────
  if (!athlete) {
    return (
      <div className="kp-shell min-h-screen flex flex-col justify-between">
        <main className="w-full max-w-[680px] mx-auto px-6 py-10 flex-1 flex flex-col items-center justify-center gap-8">
          <header className="flex flex-col items-center text-center gap-4">
            <div className="inline-flex items-center justify-center rounded-xl overflow-hidden hairline-border bg-black shadow-lg">
              <BrandLogo width={180} height={120} priority />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1d1a17] hairline-border">
              <span className="material-symbols-outlined text-[16px] text-[#f59e0b]" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-xs font-medium text-[#f59e0b]">
                AthleteX Scout Portal
              </span>
            </div>

            <div className="flex flex-col items-center gap-2">
              <h1 className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2] tracking-[-0.02em] text-balance">
                Biomechanical Identification &amp; Assessment
              </h1>
              <p className="font-body text-sm text-[#a8a29e] max-w-prose text-pretty">
                Create an athlete profile to access computer-vision performance analysis and explainable reports.
              </p>
            </div>
          </header>

          <AuthView onAuthenticate={handleAuthenticate} onLogin={handleLogin} />
        </main>
        <Footer />
      </div>
    );
  }

  if (athlete.role === 'scout') {
    return <ScoutWorkspace scout={athlete} onLogout={handleLogout} />;
  }

  // ─────────────────────────────────────────────
  // Authenticated Application Architecture
  // ─────────────────────────────────────────────
  return (
    <div className="kp-shell min-h-screen flex flex-col">
      <AthleteNavHeader
        activeTab={activeTab}
        onSelectTab={(tabId) => {
          setViewMode('dashboard');
          setActiveTab(tabId);
        }}
        athlete={athlete}
        onLogout={handleLogout}
        onStartAssessment={() => startNewAssessment('VERTICAL_JUMP')}
      />

      <div className="flex flex-1 min-h-0">
        <NavigationSidebar
          activeTab={activeTab}
          onSelectTab={(tabId) => {
            setViewMode('dashboard');
            setActiveTab(tabId);
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
          {/* VIEW: Viewing Past Report */}
          {viewMode === 'view_report' && currentReport && (
            <div key={currentReport.id || 'report'} className="space-y-4 section-float-in">
              <button
                onClick={returnToDashboard}
                className="text-xs text-[#f59e0b] hover:underline flex items-center gap-1 font-bold cursor-pointer"
              >
                ← Return to Athlete Dashboard
              </button>
              <AssessmentReport
                data={currentReport}
                onReset={returnToDashboard}
                isDemo={false}
              />
            </div>
          )}

          {/* VIEW: Active Assessment Workflow */}
          {viewMode === 'assessment_flow' && (
            <div className="max-w-5xl mx-auto space-y-5">
              <div className="flex items-center justify-between pb-1">
                <button
                  onClick={returnToDashboard}
                  className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-[#a8a29e] hover:text-[#fff9f2] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                  <span>Cancel &amp; Return to Dashboard</span>
                </button>
                <span className="inline-flex items-center px-3 py-1 rounded bg-[#1d1a17] hairline-border font-mono text-xs text-[#a8a29e] tabular-nums">
                  {assessmentStep === 'select_test'
                    ? 'Step 1 of 3'
                    : assessmentStep === 'instructions' || assessmentStep === 'input_method'
                    ? 'Step 2 of 3'
                    : 'Step 3 of 3'}
                </span>
              </div>

              <div key={assessmentStep} className="section-float-in">
              {/* Step 1: Select Test */}
              {assessmentStep === 'select_test' && (
                <section className="bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
                      New Assessment
                    </span>
                    <h2 className="font-headline text-2xl sm:text-[28px] text-[#fff9f2] leading-tight">
                      Select Athletic Test
                    </h2>
                    <p className="font-body text-sm text-[#a8a29e]">
                      Select a computer-vision powered movement test to baseline your performance.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSelectTest('VERTICAL_JUMP')}
                      className="w-full text-left bg-[#1d1a17] hairline-border rounded-xl p-5 sm:p-6 flex items-center justify-between gap-4 hover:border-[#f59e0b] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-9 h-9 rounded-lg bg-[#151311] hairline-border flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[18px] text-[#f59e0b]" aria-hidden="true">
                            arrow_upward
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-title text-base font-semibold text-[#fff9f2]">Vertical Jump</h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures explosive lower-body performance and flight time using smartphone video.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#151311] hairline-border font-label text-xs font-medium text-[#22c55e] shrink-0">
                        Available
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTest('LONG_JUMP')}
                      className="w-full text-left bg-[#1d1a17] hairline-border rounded-xl p-5 sm:p-6 flex items-center justify-between gap-4 hover:border-[#f59e0b] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-9 h-9 rounded-lg bg-[#151311] hairline-border flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[18px] text-[#f59e0b]" aria-hidden="true">
                            directions_run
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-title text-base font-semibold text-[#fff9f2]">Long Jump</h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures run-up velocity, takeoff quality, landing angle, and horizontal jump distance.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#151311] hairline-border font-label text-xs font-medium text-[#22c55e] shrink-0">
                        Available
                      </span>
                    </button>

                    <div className="w-full text-left bg-[#151311] hairline-border rounded-xl p-5 sm:p-6 flex items-center justify-between gap-4 opacity-60">
                      <div className="flex items-start gap-4">
                        <div className="w-9 h-9 rounded-lg bg-[#1d1a17] hairline-border flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[18px] text-[#a8a29e]" aria-hidden="true">
                            speed
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-title text-base font-semibold text-[#a8a29e]">
                            Sprint Speed (10m / 30m)
                          </h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Calculates top speed, acceleration curve, and stride frequency.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#a8a29e] shrink-0">
                        Coming Soon
                      </span>
                    </div>

                    <div className="w-full text-left bg-[#151311] hairline-border rounded-xl p-5 sm:p-6 flex items-center justify-between gap-4 opacity-60">
                      <div className="flex items-start gap-4">
                        <div className="w-9 h-9 rounded-lg bg-[#1d1a17] hairline-border flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[18px] text-[#a8a29e]" aria-hidden="true">
                            sync_alt
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-title text-base font-semibold text-[#a8a29e]">Pro Shuttle Run</h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures change-of-direction acceleration, braking power, and agility.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#a8a29e] shrink-0">
                        Coming Soon
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {/* Step 2: Protocol Instructions */}
              {assessmentStep === 'instructions' && (
                <PreTestInstructions
                  testType={selectedTest}
                  refWidthM={refWidthM}
                  setRefWidthM={setRefWidthM}
                  refHeightM={refHeightM}
                  setRefHeightM={setRefHeightM}
                  demoMode={demoMode}
                  setDemoMode={setDemoMode}
                  onProceed={handleProceedFromInstructions}
                  onRunDemoSample={handleRunDemoSample}
                  onBack={() => setAssessmentStep('select_test')}
                />
              )}

              {/* Step 3: Choose Input Method */}
              {assessmentStep === 'input_method' && (
                <section className="bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setAssessmentStep('instructions')}
                        className="inline-flex items-center gap-1 font-label text-xs font-semibold text-[#a8a29e] hover:text-[#fff9f2] transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                        <span>Back to Protocol Instructions</span>
                      </button>
                      <span className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
                        Video Input
                      </span>
                    </div>
                    <h2 className="font-headline text-2xl sm:text-[28px] text-[#fff9f2] leading-tight">
                      Select Video Submission Method
                    </h2>
                    <p className="font-body text-sm text-[#a8a29e]">
                      For optimal pose detection, submit a 3-second video keeping your full body visible.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    <button
                      type="button"
                      onClick={() => chooseInputMethod('record')}
                      className="bg-[#1d1a17] hairline-border rounded-xl p-8 flex flex-col items-center text-center justify-center gap-4 hover:border-[#f59e0b] transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#151311] hairline-border flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px] text-[#f59e0b]" aria-hidden="true">
                          videocam
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-title text-base font-semibold text-[#fff9f2]">Record Live Video</h3>
                        <p className="font-body text-sm text-[#a8a29e]">Use device camera in real-time</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => chooseInputMethod('upload')}
                      className="bg-[#1d1a17] hairline-border rounded-xl p-8 flex flex-col items-center text-center justify-center gap-4 hover:border-[#f59e0b] transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#151311] hairline-border flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px] text-[#f59e0b]" aria-hidden="true">
                          upload
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-title text-base font-semibold text-[#fff9f2]">
                          Upload Pre-recorded Video
                        </h3>
                        <p className="font-mono text-xs text-[#a8a29e]">MP4 · MOV · WebM (Max 5s)</p>
                      </div>
                    </button>
                  </div>
                </section>
              )}

              {/* Step 4A: Record */}
              {assessmentStep === 'record' && (
                <div className="bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
                      Camera Session
                    </span>
                    <h2 className="font-headline text-2xl sm:text-[28px] sm:leading-[34px] text-[#fff9f2]">
                      Record Assessment Video
                    </h2>
                  </div>
                  <CameraRecorder
                    onVideoReady={handleVideoReady}
                    onBack={() => setAssessmentStep('input_method')}
                  />
                </div>
              )}

              {/* Step 4B: Upload */}
              {assessmentStep === 'upload' && (
                <div className="bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
                      Video File
                    </span>
                    <h2 className="font-headline text-2xl sm:text-[28px] sm:leading-[34px] text-[#fff9f2]">
                      Upload Assessment Video
                    </h2>
                  </div>
                  <VideoUploader
                    onVideoReady={(file) => handleVideoReady(file, 'upload')}
                    onBack={() => setAssessmentStep('input_method')}
                  />
                </div>
              )}

              {/* Step 5: Quality Check */}
              {assessmentStep === 'quality_check' && (
                <div>
                  {!qualityChecks && !analysisError && (
                    <div className="bg-[#151311] hairline-border rounded-xl p-8 flex flex-col items-center gap-4">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full border-4 border-[#1d1a17]" />
                        <div className="w-16 h-16 rounded-full border-4 border-[#f59e0b] border-t-transparent animate-spin absolute inset-0" />
                      </div>
                      <p className="text-[#a8a29e] text-sm">
                        Evaluating person detection, framing, and full-body visibility…
                      </p>
                    </div>
                  )}

                  {analysisError && !qualityChecks && (
                    <div className="bg-[#151311] hairline-border rounded-xl p-6 space-y-4">
                      <div className="kp-status-danger rounded-xl p-4 text-sm">
                        <p className="font-bold mb-1 flex items-center gap-2">
                          <AppIcon name="warning" size={16} /> Video Quality Check Failed
                        </p>
                        <p className="text-xs text-red-200 mt-1">{analysisError}</p>
                      </div>
                      <button
                        onClick={onQualityFail}
                        className="btn-grad-primary w-full py-3 rounded-xl text-sm font-bold text-[#fff9f2] cursor-pointer"
                      >
                        <AppIcon name="refresh" size={15} /> TRY AGAIN (Record / Upload New Video)
                      </button>
                    </div>
                  )}

                  {qualityChecks && (
                    <QualityCheck
                      qualityChecks={qualityChecks}
                      onPass={onQualityPass}
                      onFail={onQualityFail}
                      extraChecks={
                        selectedTest === 'LONG_JUMP'
                          ? LONG_JUMP_EXTRA_CHECKS
                          : NO_EXTRA_CHECKS
                      }
                      isLongJump={selectedTest === 'LONG_JUMP'}
                      errorMessage={analysisError}
                      videoBlob={videoBlob}
                    />
                  )}
                </div>
              )}

              {/* Step 6: AI Analysis Progress */}
              {assessmentStep === 'analyzing' && (
                <div className="bg-[#151311] hairline-border rounded-xl p-6">
                  <div className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider mb-1">
                    Computer Vision Pipeline
                  </div>
                  <h2 className="font-headline text-2xl text-[#fff9f2] mb-4">
                    Analyzing Biomechanics &amp; Movement
                  </h2>

                  <div className="flex flex-col items-center gap-5 py-8">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-4 border-[#1d1a17]" />
                      <div className="w-20 h-20 rounded-full border-4 border-[#f59e0b] border-t-transparent animate-spin absolute inset-0" />
                    </div>

                    <div className="text-center space-y-2 max-w-sm">
                      <p className="text-[#fff9f2] font-bold text-base">
                        {selectedTest === 'LONG_JUMP'
                          ? 'Running Long Jump Calibration Pipeline'
                          : 'Running Pose Estimation Pipeline'}
                      </p>
                      <div className="space-y-1 text-xs text-[#a8a29e]">
                        {selectedTest === 'LONG_JUMP' ? (
                          <>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#22c55e]"><AppIcon name="check" size={15} /></span> Detecting reference object corners
                            </p>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#f59e0b]"><AppIcon name="check" size={15} /></span> Building ground-plane homography
                            </p>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#f59e0b]"><AppIcon name="check" size={15} /></span> Mapping takeoff/landing to meters
                            </p>
                            <p className="flex items-center justify-center gap-2 text-[#a8a29e]">
                              ⏳ Scoring confidence and uncertainty…
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#22c55e]"><AppIcon name="check" size={15} /></span> Detecting body landmarks frame-by-frame
                            </p>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#f59e0b]"><AppIcon name="check" size={15} /></span> Identifying exact takeoff &amp; landing frames
                            </p>
                            <p className="flex items-center justify-center gap-2">
                              <span className="text-[#f59e0b]"><AppIcon name="check" size={15} /></span> Calculating physics parameters (h = g·t²/8)
                            </p>
                            <p className="flex items-center justify-center gap-2 text-[#a8a29e]">
                              ⏳ Generating AI coach evaluation report…
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {analysisError && (
                    <div className="space-y-4">
                      <div className="kp-status-danger rounded-xl p-4 text-sm">
                        <p className="font-bold mb-1 flex items-center gap-2"><AppIcon name="warning" size={16} /> Analysis Processing Error</p>
                        <p className="text-xs text-red-200 mt-1">{analysisError}</p>
                      </div>
                      <button
                        onClick={onQualityFail}
                        className="btn-grad-primary w-full py-3 rounded-xl text-sm font-bold text-[#fff9f2] cursor-pointer"
                      >
                        <><AppIcon name="refresh" size={15} /> TRY AGAIN</>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Step 7: Results & Persistence */}
              {assessmentStep === 'results' && currentReport && (
                <div className="space-y-4">
                  <div className="kp-status-success rounded-xl p-4 flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-2"><AppIcon name="check" size={16} /> Assessment Analysis Completed &amp; Saved to your Profile History!</span>
                    <button
                      onClick={returnToDashboard}
                      className="underline text-[#fff9f2] hover:text-[#f59e0b] cursor-pointer"
                    >
                      Return to Dashboard →
                    </button>
                  </div>

                  <AssessmentReport
                    data={currentReport}
                    onReset={() => startNewAssessment('VERTICAL_JUMP')}
                    isDemo={Boolean(demoSample) || (selectedTest === 'LONG_JUMP' && demoMode)}
                  />
                </div>
              )}
              </div>
            </div>
          )}

          {/* VIEW: Main Authenticated Dashboard */}
          {viewMode === 'dashboard' && (
            <div key={activeTab} className="section-float-in">
              {activeTab === 'overview' && (
                <OverviewTab
                  athlete={athlete}
                  assessments={assessments}
                  onStartAssessment={() => startNewAssessment('VERTICAL_JUMP')}
                  onViewReport={handleViewPastReport}
                />
              )}

              {activeTab === 'assessments' && (
                <div className="flex flex-col gap-6">
                  {/* Header Panel (Navy Depth) */}
                  <section className="panel-navy-depth hairline-border rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
                        Available Tests
                      </span>
                      <h2 className="font-headline text-2xl sm:text-[28px] text-[#fff9f2] leading-tight">
                        Athletic Assessments Catalog
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => startNewAssessment('VERTICAL_JUMP')}
                      className="btn-grad-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
                      <span>Start Vertical Jump</span>
                    </button>
                  </section>

                  {/* 2x2 Test Cards */}
                  <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    {/* Vertical Jump (Highlighted) */}
                    <article
                      onClick={() => startNewAssessment('VERTICAL_JUMP')}
                      className="bg-[#151311] hairline-border border-[#f59e0b] rounded-xl p-6 flex flex-col justify-between gap-6 cursor-pointer hover:bg-[#1d1a17]/60 transition-colors group"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-[#1d1a17] hairline-border flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-[#f59e0b]" aria-hidden="true">
                              arrow_upward
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#22c55e]">
                            Available
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-xl text-[#fff9f2] group-hover:text-[#f59e0b] transition-colors">
                            Vertical Jump Assessment
                          </h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures lower-body explosive power, flight time, takeoff velocity, and movement quality using computer vision physics.
                          </p>
                        </div>
                      </div>
                      <footer className="pt-4 hairline-border border-b-0 border-x-0 flex items-center justify-between">
                        <span className="font-mono text-xs text-[#a8a29e]">Protocol: 3s camera trial</span>
                        <span className="font-label text-xs font-semibold text-[#f59e0b] group-hover:underline inline-flex items-center gap-1">
                          <span>Start Test</span>
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_forward
                          </span>
                        </span>
                      </footer>
                    </article>

                    {/* Long Jump */}
                    <article
                      onClick={() => startNewAssessment('LONG_JUMP')}
                      className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-6 cursor-pointer hover:border-[#f59e0b] transition-colors group"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-[#1d1a17] hairline-border flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-[#fff9f2]" aria-hidden="true">
                              directions_run
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#22c55e]">
                            Available
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-xl text-[#fff9f2] group-hover:text-[#f59e0b] transition-colors">
                            Long Jump Assessment
                          </h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures horizontal jump distance, approach speed, takeoff quality, and landing mechanics.
                          </p>
                        </div>
                      </div>
                      <footer className="pt-4 hairline-border border-b-0 border-x-0 flex items-center justify-between">
                        <span className="font-mono text-xs text-[#a8a29e]">Protocol: Video recording or upload</span>
                        <span className="font-label text-xs font-semibold text-[#f59e0b] group-hover:underline inline-flex items-center gap-1">
                          <span>Start Test</span>
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            arrow_forward
                          </span>
                        </span>
                      </footer>
                    </article>

                    {/* Sprint Speed (Coming Soon) */}
                    <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-6 opacity-75">
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-[#1d1a17] hairline-border flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-[#a8a29e]" aria-hidden="true">
                              speed
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#a8a29e]">
                            Coming Soon
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-xl text-[#a8a29e]">Sprint Speed (10m / 30m)</h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Measures acceleration, top stride speed, and velocity breakdown across split gates.
                          </p>
                        </div>
                      </div>
                    </article>

                    {/* Pro Shuttle Run (Coming Soon) */}
                    <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-6 opacity-75">
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-[#1d1a17] hairline-border flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-[#a8a29e]" aria-hidden="true">
                              sync_alt
                            </span>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-[#1d1a17] hairline-border font-label text-xs font-medium text-[#a8a29e]">
                            Coming Soon
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-xl text-[#a8a29e]">Pro Shuttle Run</h3>
                          <p className="font-body text-sm text-[#a8a29e]">
                            Evaluates lateral agility, deceleration mechanics, and direction change speed.
                          </p>
                        </div>
                      </div>
                    </article>
                  </section>
                </div>
              )}

              {activeTab === 'athletes' && (
                <AthletesDirectoryTab
                  currentAthlete={athlete}
                  onOpenReport={handleViewPastReport}
                />
              )}

              {activeTab === 'performance' && (
                <AthletePerformanceTab assessments={assessments} />
              )}

              {activeTab === 'opportunities' && (
                <AthleteOpportunitiesTab
                  onInspectTelemetry={() => setActiveTab('performance')}
                  onViewAthlete={() => setActiveTab('athletes')}
                />
              )}

              {activeTab === 'profile' && (
                <AthleteProfileTab athlete={athlete} onUpdateProfile={handleUpdateProfile} />
              )}

              {activeTab === 'settings' && (
                <ProfileSettingsTab
                  athlete={athlete}
                  onUpdateProfile={handleUpdateProfile}
                  onLogout={handleLogout}
                />
              )}
            </div>
          )}
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}