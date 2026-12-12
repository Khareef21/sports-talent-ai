import React, { useState, useRef, useCallback } from 'react';
import AppIcon from './ui/AppIcon';

const MAX_DURATION_SEC = 60;
const ACCEPTED_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const ACCEPTED_EXT = ['.mp4', '.mov', '.webm'];

function formatDuration(sec) {
  const s = Math.floor(sec);
  const ms = Math.round((sec - s) * 10);
  return `${s}.${ms}s`;
}

function validateFile(file) {
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  const typeOk =
    ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXT.includes(ext);
  if (!typeOk) {
    return `Unsupported format "${ext}". Please use MP4, MOV, or WebM.`;
  }
  if (file.size > 200 * 1024 * 1024) {
    return 'File is too large (max 200 MB).';
  }
  return null;
}

export default function VideoUploader({ onVideoReady, onBack }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [duration, setDuration] = useState(null);
  const [durationError, setDurationError] = useState(null);

  const inputRef = useRef(null);
  const previewRef = useRef(null);

  const handleFile = useCallback((file) => {
    setError(null);
    setDurationError(null);
    setVideoFile(null);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setDuration(null);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setVideoFile(file);

    // Check duration via a hidden video element
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    vid.src = url;
    vid.onloadedmetadata = () => {
      const d = vid.duration;
      setDuration(d);
      if (d > MAX_DURATION_SEC) {
        setDurationError(
          `Video is ${d.toFixed(1)}s long. Please upload a video of 60 seconds (1 min) or less.`
        );
      }
      URL.revokeObjectURL(vid.src);
    };
    vid.onerror = () => {
      setError('Could not read the video file. Please try a different file.');
    };
  }, [videoUrl]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const retake = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setVideoFile(null);
    setDuration(null);
    setError(null);
    setDurationError(null);
  };

  const canContinue = videoFile && !durationError && !error && duration !== null && duration <= MAX_DURATION_SEC;

  return (
    <div className="flex flex-col gap-6">
      {/* Navy Depth Video Requirements Panel */}
      <section
        aria-label="Video Requirements"
        className="panel-navy-depth hairline-border rounded-xl p-6 flex flex-col gap-2"
      >
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-[#f59e0b]" aria-hidden="true">
            description
          </span>
          <h3 className="font-title text-base font-semibold text-[#fff9f2]">Video Requirements</h3>
        </div>

        <ul className="flex flex-col gap-1 font-body text-sm text-[#a8a29e] pl-1">
          <li>• Formats: MP4, MOV, WebM</li>
          <li>• Duration: Up to 1 minute (60 seconds max)</li>
          <li>• Full body visible, both feet in frame</li>
          <li>• One clear assessment attempt</li>
        </ul>
      </section>

      {/* Drop zone — shown when no file selected */}
      {!videoFile && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`bg-[#1d1a17] border border-dashed rounded-xl p-8 min-h-[220px] flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors ${
            dragOver
              ? 'border-[#f59e0b] bg-[#1d1a17]/80'
              : 'border-[#2a2724] hover:border-[#f59e0b]'
          }`}
        >
          <span className="material-symbols-outlined text-[40px] text-[#a8a29e]" aria-hidden="true">
            cloud_upload
          </span>
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="font-title text-base font-semibold text-[#fff9f2]">Drop video here</p>
            <p className="font-body text-sm text-[#a8a29e]">
              or{' '}
              <span className="font-label font-semibold text-[#f59e0b] underline">
                browse files
              </span>
            </p>
          </div>
          <span className="font-mono text-xs text-[#a8a29e]">
            MP4 · MOV · WebM · Max 1 minute (60s)
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
            onChange={onInputChange}
            className="sr-only"
          />
        </div>
      )}

      {/* Errors */}
      {error && (
        <div className="kp-status-danger rounded-xl p-4 text-sm">
          <p className="font-semibold flex items-center gap-2">
            <AppIcon name="warning" size={15} /> {error}
          </p>
          <button
            type="button"
            onClick={retake}
            className="mt-1.5 text-xs underline text-[#f59e0b] hover:text-[#fff9f2] cursor-pointer"
          >
            Try another file
          </button>
        </div>
      )}

      {durationError && (
        <div className="kp-status-danger rounded-xl p-4 text-sm">
          <p className="font-semibold flex items-center gap-2">
            <AppIcon name="trend" size={15} /> {durationError}
          </p>
          <button
            type="button"
            onClick={retake}
            className="mt-1.5 text-xs underline text-[#f59e0b] hover:text-[#fff9f2] cursor-pointer"
          >
            Choose another file
          </button>
        </div>
      )}

      {/* Preview */}
      {videoUrl && videoFile && (
        <div className="space-y-3">
          <div className="relative bg-[#0b0a09] hairline-border rounded-xl overflow-hidden aspect-video">
            <video
              ref={previewRef}
              src={videoUrl}
              controls
              loop
              className="w-full h-full object-contain"
            />
          </div>
          <div className="bg-[#1d1a17] hairline-border rounded-xl p-3.5 flex justify-between items-center text-sm">
            <div className="min-w-0">
              <p className="font-label text-[11px] uppercase text-[#a8a29e]">File</p>
              <p className="text-[#fff9f2] font-medium truncate max-w-[220px]">{videoFile.name}</p>
            </div>
            {duration !== null && (
              <div className="text-right">
                <p className="font-label text-[11px] uppercase text-[#a8a29e]">Duration</p>
                <p
                  className={`font-mono font-semibold tabular-nums ${
                    duration <= MAX_DURATION_SEC ? 'text-[#22c55e]' : 'text-red-400'
                  }`}
                >
                  {formatDuration(duration)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col items-center gap-4 pt-1">
        <div className="flex w-full gap-3">
          {videoFile && (
            <button
              type="button"
              onClick={retake}
              className="flex-1 bg-[#1d1a17] hairline-border hover:bg-[#151311] transition py-3.5 rounded-xl font-label text-sm font-semibold text-[#fff9f2] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <AppIcon name="refresh" size={15} /> Choose Another
            </button>
          )}
          <button
            type="button"
            onClick={() => canContinue && onVideoReady(videoFile, 'upload')}
            disabled={!canContinue}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-label text-sm font-semibold transition ${
              canContinue
                ? 'btn-grad-primary text-[#fff9f2] hover:opacity-90 cursor-pointer'
                : 'bg-[#1d1a17] hairline-border text-[#a8a29e] cursor-not-allowed'
            }`}
          >
            <span>Analyze</span>
          </button>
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
