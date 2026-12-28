import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Trash2, Upload } from 'lucide-react';
import { compressImageFile, formatBytes } from '@/src/lib/imageUtils';
import type { PreparedPhoto } from '@/src/types/ptw';

interface PhotoCaptureFieldProps {
  id: string;
  label: string;
  helperText: string;
  photo: PreparedPhoto | null;
  onChange: (photo: PreparedPhoto | null) => void;
  error?: string | null;
}

export function PhotoCaptureField({
  id,
  label,
  helperText,
  photo,
  onChange,
  error,
}: PhotoCaptureFieldProps) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProcessing(true);
    setLocalError(null);
    try {
      const prepared = await compressImageFile(file);
      onChange(prepared);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setProcessing(false);
    }
  }

  const displayError = localError || error;

  return (
    <div
      className={`rounded-lg border p-4 bg-white transition-colors ${
        displayError ? 'border-red-400' : photo ? 'border-emerald-400' : 'border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <label htmlFor={`${id}-gallery`} className="block text-sm font-semibold text-slate-900">
            {label} <span className="text-red-600">*</span>
          </label>
          <p className="text-xs text-slate-600 mt-0.5">{helperText}</p>
        </div>
        {photo && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            Ready
          </span>
        )}
      </div>

      <input
        ref={cameraInputRef}
        id={`${id}-camera`}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelected}
        className="sr-only"
      />
      <input
        ref={galleryInputRef}
        id={`${id}-gallery`}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="sr-only"
      />

      {photo ? (
        <div className="mt-3 space-y-3">
          <div className="relative overflow-hidden rounded-md border border-slate-200 bg-slate-100 aspect-[4/3]">
            <img
              src={photo.dataUrl}
              alt={`${label} preview`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-mono truncate max-w-[180px]" title={photo.fileName}>
              {photo.fileName} · {formatBytes(photo.sizeBytes)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={processing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-800 font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Retake
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                disabled={processing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-red-200 bg-red-50 text-red-700 font-medium hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={`Remove ${label}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={processing}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Camera className="w-4 h-4" />
            {processing ? 'Processing...' : 'Take Photo'}
          </button>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={processing}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            Upload Gallery
          </button>
        </div>
      )}

      {displayError && (
        <p className="mt-2 text-xs font-medium text-red-700" role="alert">
          {displayError}
        </p>
      )}
    </div>
  );
}
