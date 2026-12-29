import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { BREAKDOWN_TYPES } from '@/src/constants/ptw';

export function parseBreakdownTypes(value?: string): string[] {
  if (!value) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of value.split(',')) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

interface BreakdownTypeMultiSelectProps {
  value?: string;
  onChange: (nextValue: string) => void;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

interface PopoverPosition {
  top: number;
  left: number;
  width: number;
  openUp: boolean;
}

const POPOVER_MAX_HEIGHT = 340;
const POPOVER_WIDTH = 280;

export function BreakdownTypeMultiSelect({
  value,
  onChange,
  ariaLabel = 'Breakdown Type',
  compact = false,
  className = '',
}: BreakdownTypeMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<PopoverPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const selected = parseBreakdownTypes(value);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, POPOVER_WIDTH), vw - 16);
    let left = rect.right - width;
    if (left < 8) left = 8;
    if (left + width > vw - 8) left = vw - width - 8;

    const spaceBelow = vh - rect.bottom;
    const openUp = spaceBelow < POPOVER_MAX_HEIGHT && rect.top > spaceBelow;
    const top = openUp ? Math.max(8, rect.top - 6) : Math.min(vh - 8, rect.bottom + 6);
    setPos({ top, left, width, openUp });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    function handleOutside(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  function toggleOption(option: string) {
    const exists = selected.includes(option);
    const next = exists
      ? selected.filter((item) => item !== option)
      : [...selected, option];
    onChange(next.join(', '));
  }

  function handleClear() {
    onChange('');
  }

  const displayLabel =
    selected.length === 0
      ? 'Select Breakdown Type'
      : selected.length === 1
        ? selected[0]
        : `${selected[0]} +${selected.length - 1}`;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={selected.length > 0 ? selected.join(', ') : 'Select Breakdown Type'}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full ${
          compact ? 'min-h-[36px] px-2.5 py-1 text-xs' : 'min-h-[38px] px-3 py-1.5 text-sm'
        } rounded-lg border border-slate-300 bg-white flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-[#0052CC] transition-colors ${
          open ? 'border-[#0052CC] ring-2 ring-[#0052CC]/20' : 'hover:border-slate-400'
        }`}
      >
        <span
          className={`truncate ${
            selected.length === 0 ? 'text-slate-500' : 'text-slate-900 font-medium'
          }`}
        >
          {displayLabel}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {selected.length > 1 && (
            <span className="inline-flex items-center justify-center rounded bg-blue-100 text-blue-800 text-[10px] font-bold px-1.5 py-0.5 leading-none">
              {selected.length}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={popoverRef}
            role="listbox"
            aria-multiselectable="true"
            style={{
              top: pos.openUp ? undefined : pos.top,
              bottom: pos.openUp ? window.innerHeight - pos.top : undefined,
              left: pos.left,
              width: pos.width,
            }}
            className="fixed z-50 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
          >
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-700">
                Select one or more
              </span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[11px] font-semibold text-red-600 hover:text-red-700"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto py-1">
              {BREAKDOWN_TYPES.map((option) => {
                const checked = selected.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={checked}
                    onClick={() => toggleOption(option)}
                    className={`w-full px-3 py-2 min-h-[38px] flex items-center gap-2.5 text-left text-xs transition-colors ${
                      checked
                        ? 'bg-blue-50 text-blue-950 font-semibold'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#0052CC] border-[#0052CC] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="leading-snug">{option}</span>
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600 font-medium">
                {selected.length} selected
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3 py-1 rounded-md bg-[#0052CC] text-white text-[11px] font-bold hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
