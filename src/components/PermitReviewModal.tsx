import { useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Download,
  Loader2,
  Maximize2,
  PencilLine,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PERMIT_TYPES, formatShiftLabel } from '@/src/constants/ptw';
import { exportPermitPdf, type PdfPermitData } from '@/src/lib/exportPdf';
import { GeneralPermitSummaryView } from '@/src/components/GeneralPermitSummaryView';
import { HeightPermitSummaryView } from '@/src/components/HeightPermitSummaryView';
import { HotPermitSummaryView } from '@/src/components/HotPermitSummaryView';
import { ConfinedPermitSummaryView } from '@/src/components/ConfinedPermitSummaryView';

interface PermitReviewModalProps {
  data: PdfPermitData | null;
  submitting: boolean;
  onEdit: () => void;
  onConfirmIssue: () => void;
}

export function PermitReviewModal({
  data,
  submitting,
  onEdit,
  onConfirmIssue,
}: PermitReviewModalProps) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; title: string } | null>(null);

  if (!data) return null;

  const typeCfg = PERMIT_TYPES[data.permitType];
  const checkedPrecautions = data.precautionsCheckedIds ?? [];

  async function handleDownloadPdf() {
    if (!data) return;
    setPdfError(null);
    setDownloadingPdf(true);
    try {
      await exportPermitPdf(data);
    } catch {
      setPdfError('PDF download failed. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-slate-900/70 overflow-y-auto p-3 sm:p-6 flex items-start justify-center no-print"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-permit-title"
      >
        <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh]">
          {/* Sticky Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <h2 id="review-permit-title" className="text-base font-bold leading-tight">
                  Review Permit Before Issuing
                </h2>
                <p className="text-xs text-slate-300 font-mono tabular-nums">
                  Preview ID: {data.permitNumber} · Verify details &amp; photos
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {downloadingPdf ? 'Generating...' : 'Download PDF'}
              </button>
              <button
                type="button"
                onClick={onEdit}
                disabled={submitting}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                aria-label="Back to edit form"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Review Body */}
          <div className="overflow-y-auto p-5 sm:p-7 space-y-5 flex-1">
            {pdfError && (
              <div className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-xs text-red-800">
                {pdfError}
              </div>
            )}

            {/* Letterhead */}
            <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <img
                    src="/britannia-logo.png"
                    alt="Britannia"
                    className="h-7 w-auto object-contain select-none"
                  />
                  <span className="text-xs font-semibold text-[#0052CC] tracking-wide">
                    Permit Review Preview
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mt-1">{typeCfg.label}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{typeCfg.hazardSummary}</p>
              </div>
              <div className="sm:text-right">
                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {data.permitNumber}
                </div>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-xs font-bold text-[#0052CC]">
                  Ready to Issue
                </span>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <span className="text-xs text-slate-500 block">Date &amp; Shift</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {data.dateKey} · {formatShiftLabel(data.shift)}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Location / Area</span>
                <span className="font-semibold text-slate-900">{data.locationArea}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Machine / Equip ID</span>
                <span className="font-mono font-semibold text-slate-900">{data.machineNumber}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Validity Window</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {data.durationHours} Hours
                </span>
              </div>
            </div>

            {/* Scope & Personnel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 border border-slate-200 rounded-lg p-4">
                <h4 className="text-xs font-bold text-slate-500 mb-1.5">Work Description</h4>
                <p className="text-sm text-slate-900 whitespace-pre-wrap leading-relaxed">
                  {data.workDescription}
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-4 space-y-2.5">
                {data.issuingDepartment && (
                  <div>
                    <span className="text-xs font-bold text-slate-500 block">Issuing Department</span>
                    <span className="text-sm font-semibold text-slate-900">
                      {data.issuingDepartment}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-xs font-bold text-slate-500 block">Permit Issuer</span>
                  <span className="text-sm font-semibold text-slate-900">{data.issuerName}</span>
                  {data.issuerEmail && (
                    <span className="block text-[11px] font-mono text-slate-600 mt-0.5 break-all">
                      {data.issuerEmail}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 block">
                    Receiver Person
                  </span>
                  <span className="text-sm font-semibold text-slate-900">{data.receiverName}</span>
                  {data.receiverContractor && (
                    <span className="block text-xs font-medium text-slate-600 mt-0.5">
                      Contractor: <strong className="text-slate-800">{data.receiverContractor}</strong>
                    </span>
                  )}
                  {data.receiverMobile && (
                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <Phone className="w-3 h-3" />
                      {data.receiverMobile}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* PPE Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">PPE Checklist</h4>
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  {data.ppeCheckedIds.length + (data.customPpeItems?.length ?? 0)} Checked
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                {typeCfg.ppeItems.map((item) => {
                  const checked = data.ppeCheckedIds.includes(item.id);
                  return (
                    <div key={item.id} className="bg-white px-4 py-2.5 flex items-start gap-2 text-xs">
                      <CheckSquare
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          checked ? 'text-emerald-700' : 'text-slate-300'
                        }`}
                      />
                      <span className={checked ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                        {item.label}
                      </span>
                    </div>
                  );
                })}
                {(data.customPpeItems ?? []).map((label, idx) => (
                  <div
                    key={`rev-ppe-${idx}-${label}`}
                    className="bg-blue-50/40 px-4 py-2.5 flex items-start gap-2 text-xs"
                  >
                    <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-[#0052CC]" />
                    <span className="font-semibold text-slate-900">{label} (Custom)</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Safety Precautions Summary */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-amber-50/70 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Safety Precautions</h4>
                <span className="text-xs font-semibold text-amber-800 tabular-nums">
                  {checkedPrecautions.length + (data.customPrecautions?.length ?? 0)} Checked
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                {typeCfg.precautions.map((item) => {
                  const checked = checkedPrecautions.includes(item.id);
                  return (
                    <div key={item.id} className="bg-white px-4 py-2.5 flex items-start gap-2 text-xs">
                      <CheckSquare
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          checked ? 'text-amber-700' : 'text-slate-300'
                        }`}
                      />
                      <div>
                        <span className={checked ? 'font-semibold text-slate-900' : 'text-slate-400'}>
                          {item.label}
                        </span>
                        {checked && item.id === 'ht_fire_watch' && data.fireWatchName && (
                          <span className="block mt-0.5 text-[11px] font-semibold text-amber-900">
                            Fire Watch: {data.fireWatchName}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {(data.customPrecautions ?? []).map((label, idx) => (
                  <div
                    key={`rev-prec-${idx}-${label}`}
                    className="bg-blue-50/40 px-4 py-2.5 flex items-start gap-2 text-xs"
                  >
                    <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-[#0052CC]" />
                    <span className="font-semibold text-slate-900">{label} (Custom)</span>
                  </div>
                ))}
              </div>
            </div>

            {data.generalForm && (
              <GeneralPermitSummaryView
                data={data.generalForm}
                isolatorSigSrc={data.isolatorSignatureSrc}
              />
            )}

            {data.heightForm && (
              <HeightPermitSummaryView
                data={data.heightForm}
                isolatorSigSrc={data.isolatorSignatureSrc}
              />
            )}

            {data.hotForm && (
              <HotPermitSummaryView
                data={data.hotForm}
                isolatorSigSrc={data.isolatorSignatureSrc}
              />
            )}

            {data.confinedForm && (
              <ConfinedPermitSummaryView
                data={data.confinedForm}
                isolatorSigSrc={data.isolatorSignatureSrc}
              />
            )}

            {/* LOTO & Area Condition Photos */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2.5">
                Photo Evidence (Included in PDF)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: 'LOTO (Lockout/Tagout) Photo',
                    src: data.lotoPhotoSrc,
                    fileName: data.lotoFileName,
                  },
                  {
                    title: 'Work Area Condition Photo',
                    src: data.areaPhotoSrc,
                    fileName: data.areaFileName,
                  },
                ].map((slot) => (
                  <div
                    key={slot.title}
                    className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-200 bg-white flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{slot.title}</span>
                      {slot.src && (
                        <button
                          type="button"
                          onClick={() => setZoomPhoto({ src: slot.src!, title: slot.title })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0052CC] hover:underline cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Zoom
                        </button>
                      )}
                    </div>
                    <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
                      {slot.src ? (
                        <img
                          src={slot.src}
                          alt={slot.title}
                          onClick={() => setZoomPhoto({ src: slot.src!, title: slot.title })}
                          className="w-full h-full object-contain cursor-zoom-in"
                        />
                      ) : (
                        <span className="text-xs text-slate-500">No photo attached</span>
                      )}
                    </div>
                    {slot.fileName && (
                      <div className="px-3 py-1.5 text-[11px] font-mono text-slate-500 bg-white border-t border-slate-100 truncate">
                        {slot.fileName}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Digital Signatures Preview */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2.5">
                Digital Signatures (Included in PDF)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Permit Issuer Signature',
                    name: data.issuerName,
                    src: data.issuerSignatureSrc,
                  },
                  {
                    title: 'Permit Receiver Signature',
                    name: data.receiverName,
                    src: data.receiverSignatureSrc,
                  },
                ].map((sig) => (
                  <div
                    key={sig.title}
                    className="border border-slate-200 rounded-lg overflow-hidden bg-white"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{sig.title}</span>
                      <span className="text-[11px] text-slate-500 truncate max-w-[160px]">
                        {sig.name}
                      </span>
                    </div>
                    <div className="h-28 bg-white flex items-center justify-center p-2">
                      {sig.src ? (
                        <img
                          src={sig.src}
                          alt={sig.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">Not signed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onEdit}
              disabled={submitting}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <PencilLine className="w-4 h-4" />
              Edit Details
            </button>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf || submitting}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {downloadingPdf ? 'Preparing PDF...' : 'Download Draft PDF'}
              </button>
              <button
                type="button"
                onClick={onConfirmIssue}
                disabled={submitting}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {submitting ? 'Issuing Permit...' : 'Confirm & Issue Permit'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Size Photo Zoom */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-3">
            <span className="text-sm font-semibold">{zoomPhoto.title}</span>
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Close full-size image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <img
            src={zoomPhoto.src}
            alt={zoomPhoto.title}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
