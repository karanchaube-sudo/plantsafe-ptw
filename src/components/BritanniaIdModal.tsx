import React, { useEffect, useState } from 'react';
import { AlertCircle, Lock, MailCheck, X } from 'lucide-react';
import {
  BRITANNIA_DOMAIN,
  isValidBritanniaId,
  normalizeBritanniaId,
} from '@/src/lib/britId';

export type BritanniaGateAction = 'open' | 'edit' | 'close' | 'approve' | 'change';

interface BritanniaIdModalProps {
  open: boolean;
  action: BritanniaGateAction;
  permitNumber?: string;
  initialEmail?: string;
  onCancel: () => void;
  onVerified: (email: string) => void;
}

const ACTION_COPY: Record<
  BritanniaGateAction,
  { title: string; subtitle: string; buttonLabel: string }
> = {
  open: {
    title: 'Enter Britannia ID to Open Permit',
    subtitle: `Only valid @${BRITANNIA_DOMAIN} email IDs can open permit details.`,
    buttonLabel: 'Verify & Open Permit',
  },
  edit: {
    title: 'Enter Britannia ID to Edit Permit',
    subtitle: `Only valid @${BRITANNIA_DOMAIN} email IDs can edit an active permit.`,
    buttonLabel: 'Verify & Edit Permit',
  },
  close: {
    title: 'Enter Britannia ID to Close Permit',
    subtitle: `Only valid @${BRITANNIA_DOMAIN} email IDs can close a permit.`,
    buttonLabel: 'Verify & Close Permit',
  },
  approve: {
    title: 'Enter Britannia ID for Approval',
    subtitle: `Enter your @${BRITANNIA_DOMAIN} ID to review and approve/reject this permit.`,
    buttonLabel: 'Verify & Continue',
  },
  change: {
    title: 'Set Your Britannia ID',
    subtitle: `Enter your corporate @${BRITANNIA_DOMAIN} email ID for this session.`,
    buttonLabel: 'Save Britannia ID',
  },
};

export function BritanniaIdModal({
  open,
  action,
  permitNumber,
  initialEmail = '',
  onCancel,
  onVerified,
}: BritanniaIdModalProps) {
  const [emailInput, setEmailInput] = useState(initialEmail);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setEmailInput(initialEmail);
      setError(null);
    }
  }, [open, initialEmail]);

  if (!open) return null;

  const copy = ACTION_COPY[action];

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = normalizeBritanniaId(emailInput);
    if (!cleaned) {
      setError(`Britannia ID (@${BRITANNIA_DOMAIN}) dalna compulsory hai.`);
      return;
    }
    if (!isValidBritanniaId(cleaned)) {
      setError(`Sirf @${BRITANNIA_DOMAIN} email ID allowed hai (e.g., name@${BRITANNIA_DOMAIN}).`);
      return;
    }
    setError(null);
    onVerified(cleaned);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brit-id-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-4.5 h-4.5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 id="brit-id-modal-title" className="text-sm sm:text-base font-bold leading-tight">
                {copy.title}
              </h2>
              {permitNumber && (
                <span className="font-mono text-xs text-slate-300 tabular-nums">
                  {permitNumber}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close Britannia ID dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <p className="text-xs text-slate-600 leading-relaxed">{copy.subtitle}</p>

          <div>
            <label
              htmlFor="britIdInput"
              className="block text-xs font-semibold text-slate-800 mb-1.5"
            >
              Britannia Email ID <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <MailCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="britIdInput"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={`name@${BRITANNIA_DOMAIN}`}
                className={`w-full min-h-[44px] pl-9 pr-3 py-2 rounded-lg border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  error ? 'border-red-500' : 'border-slate-300'
                }`}
              />
            </div>
            {error && (
              <p
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
                role="alert"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-xs font-semibold cursor-pointer"
            >
              {copy.buttonLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
