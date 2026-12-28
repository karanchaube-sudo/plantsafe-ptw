import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Eraser, PenTool, Undo2 } from 'lucide-react';
import type { PreparedPhoto } from '@/src/types/ptw';

interface SignaturePadFieldProps {
  id: string;
  label: string;
  signerName?: string;
  signerRole: string;
  helperText?: string;
  value: PreparedPhoto | null;
  onChange: (sig: PreparedPhoto | null) => void;
  error?: string;
}

type StrokePoint = { x: number; y: number };
type Stroke = StrokePoint[];

const CANVAS_HEIGHT = 170;

export function SignaturePadField({
  id,
  label,
  signerName,
  signerRole,
  helperText,
  value,
  onChange,
  error,
}: SignaturePadFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke>([]);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  const [hasInk, setHasInk] = useState(Boolean(value?.dataUrl));
  const [strokeCount, setStrokeCount] = useState(0);

  const renderBackgroundAndStrokes = useCallback((strokes: Stroke[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = lastSizeRef.current;
    if (w <= 0 || h <= 0) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scaleX = canvas.width / w;
    const scaleY = canvas.height / h;
    ctx.scale(scaleX, scaleY);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;

    for (const stroke of strokes) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      if (stroke.length === 1) {
        ctx.arc(stroke[0].x, stroke[0].y, 1.3, 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
      } else {
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i += 1) {
          const prev = stroke[i - 1];
          const curr = stroke[i];
          const midX = (prev.x + curr.x) / 2;
          const midY = (prev.y + curr.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
        }
        const last = stroke[stroke.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }, []);

  const restoreDataUrlOnCanvas = useCallback((dataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const ratio = Math.min(canvas.width / (img.width || 1), canvas.height / (img.height || 1));
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;
      const dx = (canvas.width - drawW) / 2;
      const dy = (canvas.height - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    };
    img.src = dataUrl;
  }, []);

  // Size canvas cleanly to match container width & device pixel ratio
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width));
      const h = CANVAS_HEIGHT;
      if (lastSizeRef.current.w === w && lastSizeRef.current.h === h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      lastSizeRef.current = { w, h };

      if (strokesRef.current.length > 0) {
        renderBackgroundAndStrokes(strokesRef.current);
      } else if (value?.dataUrl) {
        restoreDataUrlOnCanvas(value.dataUrl);
      } else {
        renderBackgroundAndStrokes([]);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [renderBackgroundAndStrokes, restoreDataUrlOnCanvas, value?.dataUrl]);

  // Keep cleared state in sync if parent resets value to null (e.g., Clear Draft)
  useEffect(() => {
    if (!value) {
      if (strokesRef.current.length > 0 || hasInk) {
        strokesRef.current = [];
        currentStrokeRef.current = [];
        setStrokeCount(0);
        setHasInk(false);
        renderBackgroundAndStrokes([]);
      }
    } else if (strokesRef.current.length === 0) {
      setHasInk(true);
      restoreDataUrlOnCanvas(value.dataUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function exportSignature(): PreparedPhoto | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    // Export compact crisp PNG scaled to max 600px wide to keep Firestore payloads tiny
    const maxW = 600;
    const scale = Math.min(1, maxW / canvas.width);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = Math.max(1, Math.round(canvas.width * scale));
    outCanvas.height = Math.max(1, Math.round(canvas.height * scale));
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;

    outCtx.fillStyle = '#FFFFFF';
    outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    outCtx.drawImage(canvas, 0, 0, outCanvas.width, outCanvas.height);

    const dataUrl = outCanvas.toDataURL('image/png');
    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    const safeRole = signerRole.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    return {
      dataUrl,
      fileName: `${safeRole}_signature.png`,
      sizeBytes: approxBytes,
    };
  }

  function getPoint(event: React.PointerEvent<HTMLCanvasElement>): StrokePoint {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(event.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(event);
    currentStrokeRef.current = [pt];
    renderBackgroundAndStrokes([...strokesRef.current, currentStrokeRef.current]);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current) return;
    event.preventDefault();
    const pt = getPoint(event);
    currentStrokeRef.current.push(pt);
    renderBackgroundAndStrokes([...strokesRef.current, currentStrokeRef.current]);
  }

  function finishStroke(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if capture already released
    }

    if (currentStrokeRef.current.length > 0) {
      strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
      currentStrokeRef.current = [];
      setStrokeCount(strokesRef.current.length);
      setHasInk(true);
      renderBackgroundAndStrokes(strokesRef.current);
      const exported = exportSignature();
      if (exported) {
        onChange(exported);
      }
    }
  }

  function handleUndo() {
    if (strokesRef.current.length === 0) return;
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    setStrokeCount(next.length);
    renderBackgroundAndStrokes(next);
    if (next.length === 0) {
      setHasInk(false);
      onChange(null);
    } else {
      const exported = exportSignature();
      if (exported) onChange(exported);
    }
  }

  function handleClear() {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setStrokeCount(0);
    setHasInk(false);
    renderBackgroundAndStrokes([]);
    onChange(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label htmlFor={id} className="block text-sm font-bold text-slate-900">
            {label} <span className="text-red-600">*</span>
          </label>
          {helperText && <p className="text-xs text-slate-600 mt-0.5">{helperText}</p>}
        </div>
        {hasInk && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Signed
          </span>
        )}
      </div>

      <div
        ref={containerRef}
        className={`relative rounded-xl border-2 overflow-hidden bg-white transition-colors ${
          error
            ? 'border-red-400 bg-red-50/20'
            : hasInk
              ? 'border-emerald-400'
              : 'border-dashed border-slate-300 hover:border-[#0052CC]'
        }`}
      >
        <canvas
          id={id}
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="block w-full touch-none cursor-crosshair select-none"
          aria-label={`${label} signature canvas`}
        />

        {/* Baseline signature guide */}
        <div className="pointer-events-none absolute inset-x-5 bottom-8 border-b border-slate-200" />
        <div className="pointer-events-none absolute inset-x-5 bottom-2.5 flex items-center justify-between text-[10px] font-medium text-slate-400">
          <span className="truncate max-w-[70%]">
            {signerName?.trim() ? signerName.trim() : `${signerRole} Signature`}
          </span>
          <span>Sign above line</span>
        </div>

        {!hasInk && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-slate-400">
            <PenTool className="w-4 h-4" />
            <span className="text-xs font-medium">Draw signature here (finger / mouse)</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500">
          {signerName?.trim() ? `Signer: ${signerName.trim()}` : `Enter ${signerRole} name above`}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!hasInk}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Eraser className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-700" role="alert">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
