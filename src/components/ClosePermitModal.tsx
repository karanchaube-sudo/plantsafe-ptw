import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogIn, ShieldCheck, X } from 'lucide-react';
import { FIELD_LIMITS } from '@/src/constants/ptw';
import { closePermit } from '@/src/lib/ptwService';
import type { PermitRecord } from '@/src/types/ptw';

interface ClosePermitModalProps {
  permit: PermitRecord | null;
  user: User | null;
  onSignIn: () => Promise<void>;
  onClose: () => void;
  onClosed: (permitNumber: string) => void;
}

export function ClosePermitModal({
  permit,
  user,
  onSignIn,
  onClose,
  onClosed,
}: ClosePermitModalProps) {
  const [closedByName, setClosedByName] = useState(user?.displayName || '');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!permit) return null;

  async function handleConfirm(event: React.FormEvent) {
    event.preventDefault();
    if (!permit) return;
    setError(null);

    if (!user) {
      setError('Please sign in with Google first to record closure.');
      return;
    }

    const name = (closedByName || user.displayName || '').trim();
    if (name.length < FIELD_LIMITS.personNameMin) {
      setError('Please enter your name as the closing supervisor.');
      return;
    }

    setSubmitting(true);
    try {
      await closePermit(permit.id, name, remarks);
      setRemarks('');
      onClosed(permit.permitNumber);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to close permit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="close-permit-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-slate-900" />
            <h2 id="close-permit-title" className="text-base font-bold text-slate-900">
              Close Permit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
            <div className="font-mono font-bold text-slate-900 text-sm">
              {permit.permitNumber}
            </div>
            <div className="text-slate-600">
              {permit.machineNumber} · {permit.locationArea}
            </div>
          </div>

          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-700">
                Sign in with your Google account to verify and close this permit with an official timestamp.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Sign in with Google
              </button>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="closerName" className="block text-sm font-semibold text-slate-800 mb-1">
                  Closing Supervisor Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="closerName"
                  type="text"
                  value={closedByName}
                  onChange={(e) => setClosedByName(e.target.value)}
                  maxLength={FIELD_LIMITS.personNameMax}
                  placeholder="Enter full name"
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  required
                />
              </div>

              <div>
                <label htmlFor="closingRemarks" className="block text-sm font-semibold text-slate-800 mb-1">
                  Handover / Clearance Remarks
                </label>
                <textarea
                  id="closingRemarks"
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  maxLength={FIELD_LIMITS.closingRemarksMax}
                  placeholder="Confirm area cleared, guards reinstalled, and LOTO locks removed..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Closing...' : 'Confirm Closure'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
