import React, { useState, useRef, useEffect, useCallback } from 'react';
import AppIcon from './ui/AppIcon';

const RECORDING_LIMIT_SEC = 60;
const RECOMMENDED_SEC = 3;

const INSTRUCTIONS = [
  { icon: 'ruler', text: 'Stand 2–4 m from camera' },
  { icon: 'person', text: 'Keep full body visible' },
  { icon: 'camera', text: 'Keep camera stable' },
  { icon: 'trend', text: 'Perform one clear jump' },
];

export default function CameraRecorder({ onVideoReady, onBack }) {
  const [phase, setPhase] = useState('idle'); // idle | streaming | recording | preview
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoBlob, setVideoBlob] = useState(null);

  const videoRef = useRef(null);
  const previewRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  // Cleanup camera stream and recording timer on unmount
  useEffect(() => {
    return () => {
      stopStream();
      clearInterval(timerRef.current);
    };
  }, []);

  // Revoke previous or unmounted video object URL
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setError(null);
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPhase('streaming');
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError(
          'Camera permission was denied. Please allow camera access in your browser settings, or use the "Upload Video" option instead.'
        );
      } else if (err.name === 'NotFoundError') {
        setError('No camera found. Please use the "Upload Video" option instead.');
      } else {
        setError(`Camera error: ${err.message}`);
      }
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];

    // Pick best supported codec
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : 'video/mp4';

    try {
      const mr = new MediaRecorder(streamRef.current, { mimeType });
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setVideoBlob(blob);
        setVideoUrl(url);
        setPhase('preview');
        stopStream();
      };

      mr.start(100); // collect data every 100ms
      startTimeRef.current = Date.now();
      setElapsed(0);
      setPhase('recording');

      // Timer
      timerRef.current = setInterval(() => {
        const secs = (Date.now() - startTimeRef.current) / 1000;
        setElapsed(secs);
        if (secs >= RECORDING_LIMIT_SEC) {
          stopRecording();
        }
      }, 100);
    } catch (err) {
      setError(`Recording error: ${err.message}`);
    }
  };

  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setPhase('stopping');
  }, []);

  const retake = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setVideoBlob(null);
    setElapsed(0);
    setError(null);
    setPhase('idle');
  };

  const continueToAnalysis = () => {
    if (videoBlob) onVideoReady(videoBlob, 'camera');
  };

  const timerColor =
    elapsed >= RECORDING_LIMIT_SEC - 5
      ? 'text-red-400'
      : elapsed >= RECOMMENDED_SEC
      ? 'text-[#f59e0b]'
      : 'text-[#22c55e]';

  const tipIcons = ['straighten', 'accessibility_new', 'photo_camera', 'trending_up'];

  return (
    <div className="flex flex-col gap-6">
      {/* Navy Depth Recording Tips Panel */}
      <section
        aria-label="Recording Tips"
        className="panel-navy-depth hairline-border rounded-xl p-6 flex flex-col gap-4"
      >
        <h3 className="font-label text-xs font-semibold text-[#f59e0b] uppercase tracking-wider">
          Recording Tips
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {INSTRUCTIONS.map((tip, idx) => (
            <div key={tip.text} className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#f59e0b]" aria-hidden="true">
                {tipIcons[idx] || 'check_circle'}
              </span>
              <span className="font-body text-sm text-[#fff9f2]">{tip.text}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-[rgba(255,249,242,0.08)]">
          <span className="material-symbols-outlined text-[18px] text-[#f59e0b]" aria-hidden="true">
            timer
          </span>
          <p className="font-label text-sm font-semibold text-[#fff9f2]">
            Maximum recording duration: 60 seconds (1 minute).
          </p>
        </div>
      </section>

      {error && (
        <div className="kp-status-danger rounded-xl p-4 text-sm">
          <p className="font-semibold mb-1 flex items-center gap-2">
            <AppIcon name="warning" size={15} /> Camera Error
          </p>
          <p className="text-xs text-red-200">{error}</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-2 text-xs underline text-[#f59e0b] hover:text-[#fff9f2] cursor-pointer"
          >
            ← Use Upload Video instead
          </button>
        </div>
      )}

      {/* Video element — hidden when in preview */}
      {phase !== 'preview' && (
        <section
          aria-label="Camera Preview"
          className="relative aspect-video w-full bg-[#0b0a09] hairline-border rounded-xl overflow-hidden"
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />

          {/* Guide overlay */}
          {(phase === 'streaming' || phase === 'recording') && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div
                className="border-2 border-dashed border-[rgba(255,249,242,0.35)] rounded-lg"
                style={{ width: '60%', height: '85%' }}
              />
            </div>
          )}

          {/* Recording indicator */}
          {phase === 'recording' && (
            <div className="absolute top-3 right-3 flex items-center gap-2 bg-[#0b0a09]/85 hairline-border rounded-full px-3 py-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className={`text-sm font-mono font-bold tabular-nums ${timerColor}`}>
                {elapsed.toFixed(1)}s / 60s
              </span>
            </div>
          )}

          {/* Idle state */}
          {phase === 'idle' && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8">
              <div className="w-12 h-12 rounded-xl bg-[#1d1a17] hairline-border flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px] text-[#a8a29e]" aria-hidden="true">
                  videocam
                </span>
              </div>
              <p className="font-body text-sm text-[#a8a29e] text-center">
                Camera preview will appear here
              </p>
            </div>
          )}
        </section>
      )}

      {/* Preview */}
      {phase === 'preview' && videoUrl && (
        <div className="relative aspect-video w-full bg-[#0b0a09] hairline-border border-[#22c55e]/60 rounded-xl overflow-hidden">
          <video
            ref={previewRef}
            src={videoUrl}
            controls
            loop
            className="w-full h-full object-contain"
          />
          <div className="absolute top-3 left-3 bg-[#151311]/90 hairline-border text-[#22c55e] font-mono text-xs font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1.5 tabular-nums">
            <AppIcon name="check" size={14} /> Recorded ({elapsed.toFixed(1)}s)
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col items-center gap-4 pt-1">
        <div className="flex w-full gap-3">
          {phase === 'idle' && !error && (
            <button
              type="button"
              onClick={startCamera}
              className="btn-grad-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                videocam
              </span>
              <span>Start Camera Preview</span>
            </button>
          )}

          {phase === 'streaming' && (
            <button
              type="button"
              onClick={startRecording}
              className="btn-grad-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
            >
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span>Begin 60s Recording</span>
            </button>
          )}

          {phase === 'recording' && (
            <button
              type="button"
              onClick={stopRecording}
              className="bg-[#1d1a17] hairline-border border-[#f59e0b] w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold text-[#f59e0b] hover:bg-[#151311] transition cursor-pointer"
            >
              <span className="w-3 h-3 rounded bg-[#f59e0b]" />
              <span>Stop Recording</span>
            </button>
          )}

          {phase === 'stopping' && (
            <div className="bg-[#1d1a17] hairline-border w-full py-3.5 rounded-xl font-label text-sm font-semibold text-[#a8a29e] flex items-center justify-center gap-2 opacity-75">
              <span className="w-4 h-4 border-2 border-[#f59e0b] border-t-transparent rounded-full animate-spin" />
              <span>Processing…</span>
            </div>
          )}

          {phase === 'preview' && (
            <>
              <button
                type="button"
                onClick={retake}
                className="flex-1 bg-[#1d1a17] hairline-border hover:bg-[#151311] transition py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <AppIcon name="refresh" size={15} /> Retake
              </button>
              <button
                type="button"
                onClick={continueToAnalysis}
                className="btn-grad-primary flex-1 hover:opacity-90 transition py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <AppIcon name="check" size={15} /> Analyze
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-1.5 font-label text-sm font-semibold text-[#a8a29e] hover:text-[#fff9f2] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back</span>
        </button>
      </div>
    </div>
  );
}