import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { FIELD_LIMITS } from '@/src/constants/ptw';
import { serializeClosingRemarks } from '@/src/lib/closingChecks';
import { closePermit } from '@/src/lib/ptwService';
import type { PermitRecord, YesNo, YesNoNa } from '@/src/types/ptw';

interface ClosePermitModalProps {
  permit: PermitRecord | null;
  verifiedBritId?: string;
  onClose: () => void;
  onClosed: (permitNumber: string) => void;
}

function ChoiceButtons({
  label,
  value,
  onChange,
  includeNa = true,
}: {
  label: string;
  value?: YesNoNa | YesNo;
  onChange: (next: YesNoNa) => void;
  includeNa?: boolean;
}) {
  const options: Array<{ key: YesNoNa; text: string; activeCls: string }> = [
    {
      key: 'YES',
      text: 'YES',
      activeCls: 'bg-emerald-600 text-white border-emerald-600',
    },
    {
      key: 'NO',
      text: 'NO',
      activeCls: 'bg-red-600 text-white border-red-600',
    },
    ...(includeNa
      ? [
          {
            key: 'NA' as const,
            text: 'N/A',
            activeCls: 'bg-slate-700 text-white border-slate-700',
          },
        ]
      : []),
  ];

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-white shrink-0"
    >
      {options.map((opt, idx) => {
        const active = value === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.key)}
            className={`min-w-[46px] min-h-[34px] px-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
              idx > 0 ? 'border-l border-slate-300' : ''
            } ${active ? opt.activeCls : 'text-slate-700 hover:bg-slate-100'}`}
          >
            {opt.text}
          </button>
        );
      })}
    </div>
  );
}

export function ClosePermitModal({
  permit,
  verifiedBritId,
  onClose,
  onClosed,
}: ClosePermitModalProps) {
  const [closedByName, setClosedByName] = useState('');
  const [noWorkDone, setNoWorkDone] = useState(false);

  const [pressedStartButton, setPressedStartButton] = useState<YesNoNa | undefined>(undefined);
  const [fieldInspectionDone, setFieldInspectionDone] = useState<YesNoNa | undefined>(undefined);
  const [readPermitFirstAid, setReadPermitFirstAid] = useState<YesNo | undefined>(undefined);
  const [transitLotoRequired, setTransitLotoRequired] = useState<YesNo | undefined>(undefined);
  const [transitLotoLockNo, setTransitLotoLockNo] = useState('');
  const [transitLotoAppliedBy, setTransitLotoAppliedBy] = useState('');
  const [equipmentLotoLockNo, setEquipmentLotoLockNo] = useState('');
  const [lotoRestored, setLotoRestored] = useState<YesNo | undefined>(undefined);
  const [criticalChecksDone, setCriticalChecksDone] = useState<YesNo | undefined>(undefined);

  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!permit) return;
    setNoWorkDone(false);
    setPressedStartButton(undefined);
    setFieldInspectionDone(undefined);
    setReadPermitFirstAid(undefined);
    setTransitLotoRequired(undefined);
    setTransitLotoLockNo('');
    setTransitLotoAppliedBy('');
    setEquipmentLotoLockNo('');
    setLotoRestored(undefined);
    setCriticalChecksDone(undefined);
    setRemarks('');
    setError(null);
  }, [permit?.id]);

  if (!permit) return null;

  async function handleConfirm(event: React.FormEvent) {
    event.preventDefault();
    if (!permit) return;
    setError(null);

    const name = closedByName.trim();
    if (name.length < FIELD_LIMITS.personNameMin) {
      setError('Please enter your name as the closing supervisor.');
      return;
    }

    if (!noWorkDone) {
      if (
        !pressedStartButton ||
        !fieldInspectionDone ||
        !readPermitFirstAid ||
        !transitLotoRequired ||
        !lotoRestored ||
        !criticalChecksDone
      ) {
        setError(
          'Please answer all verification checks before closing, or switch to "No Work Done" if work was not completed.',
        );
        return;
      }

      if (transitLotoRequired === 'YES' && transitLotoLockNo.trim().length === 0) {
        setError('Please enter the Transit LOTO Lock No.');
        return;
      }

      if (transitLotoRequired === 'NO' && lotoRestored === 'NO') {
        setError(
          'Power / LOTO is not restored. Select YES once power is restored, choose Transit LOTO = YES if kept isolated, or switch to "No Work Done".',
        );
        return;
      }
    }

    const serializedRemarks = serializeClosingRemarks({
      noWorkDone,
      pressedStartButton,
      fieldInspectionDone,
      readPermitFirstAid,
      transitLotoRequired,
      transitLotoLockNo,
      transitLotoAppliedBy,
      equipmentLotoLockNo,
      lotoRestored,
      criticalChecksDone,
      notes: remarks,
    });

    setSubmitting(true);
    try {
      await closePermit(permit.id, name, serializedRemarks);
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
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-3 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="close-permit-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[92vh] shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-slate-900" />
            <div>
              <h2 id="close-permit-title" className="text-base font-bold text-slate-900">
                Close Permit
              </h2>
              <p className="text-[11px] text-slate-500">
                Verify power restoration &amp; hand back, or close as No Work Done
              </p>
            </div>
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

        {/* Scrollable Form */}
        <form onSubmit={handleConfirm} className="flex flex-col flex-1 min-h-0">
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
            {/* Permit Info */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1">
              <div className="font-mono font-bold text-slate-900 text-sm">
                {permit.permitNumber}
              </div>
              <div className="text-slate-600">
                {permit.machineNumber} · {permit.locationArea}
              </div>
              {permit.issuerEmail && (
                <div className="text-[11px] text-slate-500">
                  Issuer ID:{' '}
                  <span className="font-mono font-semibold text-slate-700">
                    {permit.issuerEmail}
                  </span>
                </div>
              )}
              {verifiedBritId && (
                <div className="text-[11px] text-emerald-700 font-medium">
                  Verified session:{' '}
                  <span className="font-mono font-semibold">{verifiedBritId}</span>
                </div>
              )}
            </div>

            {/* Mode Switch: Work Completed vs No Work Done */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setNoWorkDone(false);
                  setError(null);
                }}
                className={`p-3 rounded-lg border-2 text-left transition-colors cursor-pointer ${
                  !noWorkDone
                    ? 'border-[#0052CC] bg-blue-50/70 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold">Work Completed — Restore Power</div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Verify LOTO removal &amp; checks before closing
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNoWorkDone(true);
                  setError(null);
                }}
                className={`p-3 rounded-lg border-2 text-left transition-colors cursor-pointer ${
                  noWorkDone
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  No Work Done
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Work not completed — power not restored
                </div>
              </button>
            </div>

            {/* Equipment Verification, Transit LOTO & Hand Back OR No Work Done banner */}
            {noWorkDone ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-1.5">
                <div className="text-sm font-bold text-amber-950 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  No Work Done — Power Not Restored
                </div>
                <p className="text-xs text-amber-900">
                  Without completing the work, power cannot be restored. This permit will be closed
                  with status <strong>NO WORK DONE</strong>.
                </p>
                <p className="text-[11px] text-amber-800">
                  काम नहीं हुआ है, इसलिए पावर रिस्टोर नहीं किया गया है। यह परमिट{' '}
                  <strong>NO WORK DONE</strong> लिखकर क्लोज़ किया जाएगा।
                </p>
              </div>
            ) : (
              <div className="border border-slate-300 rounded-xl overflow-hidden">
                <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5">
                  <h3 className="text-sm font-bold text-slate-900">
                    Equipment Verification, Transit LOTO &amp; Hand Back
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Reverse side checks from BRIT/LKO/EHS/LEVEL 4 F-43
                  </p>
                </div>

                <div className="divide-y divide-slate-200">
                  <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">
                        Have you pressed the start button?
                      </div>
                      <div className="text-[11px] text-slate-500">क्या आपने स्टार्ट बटन दबाया है?</div>
                    </div>
                    <ChoiceButtons
                      label="Have you pressed the start button?"
                      value={pressedStartButton}
                      onChange={setPressedStartButton}
                    />
                  </div>

                  <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">
                        Plant / equipment field inspection carried out by receiver?
                      </div>
                      <div className="text-[11px] text-slate-500">
                        संयंत्र / उपकरण फील्ड निरीक्षण रिसीवर द्वारा किया गया है?
                      </div>
                    </div>
                    <ChoiceButtons
                      label="Field inspection done by receiver"
                      value={fieldInspectionDone}
                      onChange={setFieldInspectionDone}
                    />
                  </div>

                  <div className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">
                        Read permit, understood precautions &amp; know nearest First Aid location?
                      </div>
                      <div className="text-[11px] text-slate-500">
                        सावधानियों को समझ गया हूँ और निकटतम प्राथमिक चिकित्सा स्थान पता है।
                      </div>
                    </div>
                    <ChoiceButtons
                      label="Read permit and know nearest First Aid location"
                      includeNa={false}
                      value={readPermitFirstAid}
                      onChange={(val) => setReadPermitFirstAid(val as YesNo)}
                    />
                  </div>

                  <div className="px-4 py-3 space-y-2.5 bg-slate-50/70">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-xs sm:text-sm font-semibold text-slate-900">
                          Whether Transit LOTO required?
                        </div>
                        <div className="text-[11px] text-slate-500">
                          क्या ट्रांजिट लोटो की आवश्यकता है?
                        </div>
                      </div>
                      <ChoiceButtons
                        label="Whether Transit LOTO required"
                        includeNa={false}
                        value={transitLotoRequired}
                        onChange={(val) => setTransitLotoRequired(val as YesNo)}
                      />
                    </div>

                    {transitLotoRequired === 'YES' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <input
                          type="text"
                          value={transitLotoLockNo}
                          onChange={(e) => setTransitLotoLockNo(e.target.value)}
                          maxLength={32}
                          placeholder="Transit LOTO Lock No. *"
                          className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={transitLotoAppliedBy}
                          onChange={(e) => setTransitLotoAppliedBy(e.target.value)}
                          maxLength={36}
                          placeholder="Transit LOTO Applied By"
                          className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={equipmentLotoLockNo}
                          onChange={(e) => setEquipmentLotoLockNo(e.target.value)}
                          maxLength={32}
                          placeholder="Equipment LOTO Lock No."
                          className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-xs font-semibold text-slate-800">
                        LOTO Restored / Removed
                      </span>
                      <ChoiceButtons
                        label="LOTO Restored / Removed"
                        includeNa={false}
                        value={lotoRestored}
                        onChange={(val) => setLotoRestored(val as YesNo)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-xs font-semibold text-slate-800">
                        Critical Checks Done
                      </span>
                      <ChoiceButtons
                        label="Critical Checks Done"
                        includeNa={false}
                        value={criticalChecksDone}
                        onChange={(val) => setCriticalChecksDone(val as YesNo)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Closing Supervisor Name */}
            <div>
              <label
                htmlFor="closerName"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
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

            {/* Remarks */}
            <div>
              <label
                htmlFor="closingRemarks"
                className="block text-sm font-semibold text-slate-800 mb-1"
              >
                {noWorkDone ? 'Reason for No Work Done (optional)' : 'Handover / Clearance Remarks'}
              </label>
              <textarea
                id="closingRemarks"
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                maxLength={220}
                placeholder={
                  noWorkDone
                    ? 'e.g., Spare part unavailable / line running — power kept isolated...'
                    : 'Optional handover note (area cleared, guards reinstalled, power restored)...'
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
            </div>

            {error && (
              <p
                className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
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
              className={`min-h-[42px] px-5 py-2 rounded-lg text-white text-sm font-semibold cursor-pointer disabled:opacity-60 ${
                noWorkDone
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {submitting
                ? 'Closing...'
                : noWorkDone
                  ? 'Close as No Work Done'
                  : 'Confirm Closure'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
