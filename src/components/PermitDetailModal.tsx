import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  Download,
  Loader2,
  Maximize2,
  MessageSquareText,
  PencilLine,
  Phone,
  Printer,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { PERMIT_TYPES, formatShiftLabel, getApproverRoleForShift } from '@/src/constants/ptw';
import { parseClosingRemarks } from '@/src/lib/closingChecks';
import { exportPermitPdf } from '@/src/lib/exportPdf';
import {
  fetchPermitContacts,
  fetchPermitEvidence,
  formatTimestamp,
  getEffectiveStatus,
  submitPermitApproval,
} from '@/src/lib/ptwService';
import type { SmsPermitSummary } from '@/src/lib/smsUtils';
import { StatusBadge } from '@/src/components/StatusBadge';
import { GeneralPermitSummaryView } from '@/src/components/GeneralPermitSummaryView';
import { HeightPermitSummaryView } from '@/src/components/HeightPermitSummaryView';
import { HotPermitSummaryView } from '@/src/components/HotPermitSummaryView';
import { ConfinedPermitSummaryView } from '@/src/components/ConfinedPermitSummaryView';
import {
  ApprovalStatus,
  PermitStatus,
  type EvidencePhotoDoc,
  type PermitRecord,
} from '@/src/types/ptw';

interface PermitDetailModalProps {
  permit: PermitRecord | null;
  onClose: () => void;
  onRequestSms?: (summary: SmsPermitSummary) => void;
  onRequestEditPermit: (permit: PermitRecord) => void;
  onRequestClosePermit: (permit: PermitRecord) => void;
  onApprovalUpdated?: (permitNumber: string, status: ApprovalStatus) => void;
}

export function PermitDetailModal({
  permit,
  onClose,
  onRequestSms,
  onRequestEditPermit,
  onRequestClosePermit,
  onApprovalUpdated,
}: PermitDetailModalProps) {
  const [lotoDoc, setLotoDoc] = useState<EvidencePhotoDoc | null>(null);
  const [areaDoc, setAreaDoc] = useState<EvidencePhotoDoc | null>(null);
  const [issuerSigDoc, setIssuerSigDoc] = useState<EvidencePhotoDoc | null>(null);
  const [receiverSigDoc, setReceiverSigDoc] = useState<EvidencePhotoDoc | null>(null);
  const [isolatorSigDoc, setIsolatorSigDoc] = useState<EvidencePhotoDoc | null>(null);
  const [receiverMobile, setReceiverMobile] = useState<string>('');
  const [approverMobile, setApproverMobile] = useState<string>('');
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; title: string } | null>(null);

  const [approverName, setApproverName] = useState<string>('');
  const [approvalRemarks, setApprovalRemarks] = useState<string>('');
  const [submittingApproval, setSubmittingApproval] = useState(false);
  const [approvalError, setApprovalError] = useState<string | null>(null);

  useEffect(() => {
    if (!permit) {
      setLotoDoc(null);
      setAreaDoc(null);
      setIssuerSigDoc(null);
      setReceiverSigDoc(null);
      setIsolatorSigDoc(null);
      setReceiverMobile('');
      setApproverMobile('');
      setZoomPhoto(null);
      setApprovalError(null);
      return;
    }

    setApproverName('');
    setApprovalRemarks('');
    setApprovalError(null);

    let cancelled = false;
    setLoadingPhotos(true);
    fetchPermitEvidence(permit.id)
      .then((res) => {
        if (!cancelled) {
          setLotoDoc(res.loto);
          setAreaDoc(res.area);
          setIssuerSigDoc(res.issuerSig);
          setReceiverSigDoc(res.receiverSig);
          setIsolatorSigDoc(res.isolatorSig);
        }
      })
      .catch((err) => {
        console.error('Failed loading permit evidence:', err);
      })
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false);
      });

    fetchPermitContacts(permit.id).then((contacts) => {
      if (!cancelled) {
        setReceiverMobile(contacts.receiverMobile);
        setApproverMobile(contacts.approverMobile);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [permit]);

  if (!permit) return null;

  const typeCfg = PERMIT_TYPES[permit.permitType];
  const effStatus = getEffectiveStatus(permit);
  const approverRole = permit.approverRole ?? getApproverRoleForShift(permit.shift);

  async function handleApprovalDecision(decision: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED) {
    if (!permit) return;
    setApprovalError(null);
    if (!approverName.trim() || approverName.trim().length < 2) {
      setApprovalError(`Please enter ${approverRole} name before submitting.`);
      return;
    }
    setSubmittingApproval(true);
    try {
      await submitPermitApproval(
        permit.id,
        permit.shift,
        decision,
        approverName.trim(),
        approvalRemarks.trim(),
      );
      setApprovalRemarks('');
      onApprovalUpdated?.(permit.permitNumber, decision);
    } catch (err) {
      setApprovalError(
        err instanceof Error ? err.message : 'Unable to save approval decision. Please try again.',
      );
    } finally {
      setSubmittingApproval(false);
    }
  }

  const lotoSrc =
    lotoDoc?.dataUrl ||
    (permit.lotoRef.startsWith('/src/assets/images/') ? permit.lotoRef : null);
  const areaSrc =
    areaDoc?.dataUrl ||
    (permit.areaRef.startsWith('/src/assets/images/') ? permit.areaRef : null);

  async function handleDownloadPdf() {
    if (!permit) return;
    setDownloadingPdf(true);
    try {
      let resolvedLotoSrc = lotoSrc;
      let resolvedAreaSrc = areaSrc;
      let resolvedIssuerSigSrc = issuerSigDoc?.dataUrl || null;
      let resolvedReceiverSigSrc = receiverSigDoc?.dataUrl || null;
      let resolvedIsolatorSigSrc = isolatorSigDoc?.dataUrl || null;
      let resolvedLotoName = lotoDoc?.fileName;
      let resolvedAreaName = areaDoc?.fileName;

      if (
        !resolvedLotoSrc ||
        !resolvedAreaSrc ||
        (permit.hasIssuerSig && !resolvedIssuerSigSrc) ||
        (permit.hasReceiverSig && !resolvedReceiverSigSrc) ||
        (permit.hasIsolatorSig && !resolvedIsolatorSigSrc)
      ) {
        const res = await fetchPermitEvidence(permit.id);
        resolvedLotoSrc = resolvedLotoSrc || res.loto?.dataUrl || null;
        resolvedAreaSrc = resolvedAreaSrc || res.area?.dataUrl || null;
        resolvedIssuerSigSrc = resolvedIssuerSigSrc || res.issuerSig?.dataUrl || null;
        resolvedReceiverSigSrc = resolvedReceiverSigSrc || res.receiverSig?.dataUrl || null;
        resolvedIsolatorSigSrc = resolvedIsolatorSigSrc || res.isolatorSig?.dataUrl || null;
        resolvedLotoName = resolvedLotoName || res.loto?.fileName;
        resolvedAreaName = resolvedAreaName || res.area?.fileName;
      }

      const statusLabel =
        effStatus === 'closed'
          ? 'CLOSED'
          : effStatus === 'expired'
            ? 'EXPIRED'
            : effStatus === 'expiring'
              ? 'EXPIRING SOON'
              : 'ACTIVE';

      const approvalStatusLabel =
        permit.approvalStatus === ApprovalStatus.APPROVED
          ? 'APPROVED'
          : permit.approvalStatus === ApprovalStatus.REJECTED
            ? 'REJECTED'
            : 'PENDING APPROVAL';

      await exportPermitPdf({
        permitNumber: permit.permitNumber,
        statusLabel,
        approvalStatusLabel,
        approverRole,
        approvedByName: permit.approvedByName,
        approvedAtText: permit.approvedAt ? formatTimestamp(permit.approvedAt) : undefined,
        approvalRemarks: permit.approvalRemarks,
        permitType: permit.permitType,
        dateKey: permit.dateKey,
        shift: permit.shift,
        locationArea: permit.locationArea,
        machineNumber: permit.machineNumber,
        workDescription: permit.workDescription,
        issuerName: permit.issuerName,
        issuerEmail: permit.issuerEmail,
        issuingDepartment: permit.issuingDepartment,
        receiverName: permit.receiverName,
        receiverContractor: permit.receiverContractor,
        receiverMobile,
        issuedAtText: formatTimestamp(permit.issuedAt),
        expiresAtText: formatTimestamp(permit.expiresAt),
        ppeCheckedIds: permit.ppeCheckedIds,
        customPpeItems: permit.customPpeItems,
        precautionsCheckedIds: permit.precautionsCheckedIds,
        customPrecautions: permit.customPrecautions,
        fireWatchName: permit.fireWatchName,
        lotoPhotoSrc: resolvedLotoSrc,
        areaPhotoSrc: resolvedAreaSrc,
        issuerSignatureSrc: resolvedIssuerSigSrc,
        receiverSignatureSrc: resolvedReceiverSigSrc,
        isolatorSignatureSrc: resolvedIsolatorSigSrc,
        generalForm: permit.generalForm,
        heightForm: permit.heightForm,
        hotForm: permit.hotForm,
        confinedForm: permit.confinedForm,
        lotoFileName: resolvedLotoName,
        areaFileName: resolvedAreaName,
        closedByName: permit.closedByName,
        closedAtText: permit.closedAt ? formatTimestamp(permit.closedAt) : undefined,
        closingRemarks: permit.closingRemarks,
        isDraft: false,
      });
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-900/60 overflow-y-auto p-3 sm:p-6 flex items-start justify-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="permit-detail-heading"
      >
        <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden my-auto print-surface">
          {/* Action Header (hidden on print) */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-slate-900 text-white no-print">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono font-bold text-base tabular-nums">
                {permit.permitNumber}
              </span>
              <StatusBadge status={effStatus} compact />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onRequestSms && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestSms({
                      permitNumber: permit.permitNumber,
                      permitType: permit.permitType,
                      dateKey: permit.dateKey,
                      shift: permit.shift,
                      locationArea: permit.locationArea,
                      machineNumber: permit.machineNumber,
                      workDescription: permit.workDescription,
                      issuerName: permit.issuerName,
                      issuerEmail: permit.issuerEmail,
                      issuingDepartment: permit.issuingDepartment,
                      receiverName: permit.receiverName,
                      receiverContractor: permit.receiverContractor,
                      receiverMobile,
                      approverRole,
                      approverMobile,
                      ppeCount: permit.ppeCheckedIds.length + (permit.customPpeItems?.length ?? 0),
                      precautionsCheckedIds: permit.precautionsCheckedIds,
                      customPrecautions: permit.customPrecautions,
                      fireWatchName: permit.fireWatchName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquareText className="w-3.5 h-3.5" />
                  Approval / SMS
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {downloadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                title="Print permit"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              {permit.status === PermitStatus.ACTIVE && (
                <>
                  <button
                    type="button"
                    onClick={() => onRequestEditPermit(permit)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PencilLine className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestClosePermit(permit)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Close Permit
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close permit detail"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Printable Permit Document Body */}
          <div className="p-5 sm:p-8 space-y-6">
            {/* Document Letterhead */}
            <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <img
                    src="/britannia-logo.png"
                    alt="Britannia"
                    className="h-7 w-auto object-contain select-none"
                  />
                  <span className="text-xs font-semibold text-[#0052CC] tracking-wide">
                    Official Permit to Work Record
                  </span>
                </div>
                <h2
                  id="permit-detail-heading"
                  className="text-2xl font-bold text-slate-900 mt-1"
                >
                  {typeCfg.label}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">{typeCfg.hazardSummary}</p>
              </div>
              <div className="sm:text-right">
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {permit.permitNumber}
                </div>
                <div className="mt-1 flex sm:justify-end">
                  <StatusBadge status={effStatus} />
                </div>
              </div>
            </div>

            {/* Key Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <span className="text-xs text-slate-500 block">Date & Shift</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {permit.dateKey} · {formatShiftLabel(permit.shift)}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Location / Area</span>
                <span className="font-semibold text-slate-900">{permit.locationArea}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Machine / Equipment ID</span>
                <span className="font-mono font-semibold text-slate-900">
                  {permit.machineNumber}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Issued / Valid Until</span>
                <span className="font-medium text-slate-900 text-xs tabular-nums block">
                  {formatTimestamp(permit.issuedAt)}
                </span>
                <span className="text-slate-500 text-xs tabular-nums block">
                  to {formatTimestamp(permit.expiresAt)}
                </span>
              </div>
            </div>

            {/* Permit Approval Banner / Action Panel */}
            {permit.approvalStatus === ApprovalStatus.APPROVED ? (
              <div className="border border-emerald-300 bg-emerald-50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-emerald-950">
                      Permit Approved ({approverRole})
                    </div>
                    <div className="text-xs text-emerald-800 mt-0.5">
                      Approved by <span className="font-semibold">{permit.approvedByName || approverRole}</span>
                      {permit.approvedAt ? ` on ${formatTimestamp(permit.approvedAt)}` : ''}
                    </div>
                    {permit.approvalRemarks && (
                      <p className="text-xs text-emerald-900 mt-1 italic">
                        &ldquo;{permit.approvalRemarks}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : permit.approvalStatus === ApprovalStatus.REJECTED ? (
              <div className="border border-red-300 bg-red-50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-red-950">
                      Permit Rejected ({approverRole})
                    </div>
                    <div className="text-xs text-red-800 mt-0.5">
                      Rejected by <span className="font-semibold">{permit.approvedByName || approverRole}</span>
                      {permit.approvedAt ? ` on ${formatTimestamp(permit.approvedAt)}` : ''}
                    </div>
                    {permit.approvalRemarks && (
                      <p className="text-xs text-red-900 mt-1 italic">
                        &ldquo;{permit.approvalRemarks}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : permit.status === PermitStatus.ACTIVE ? (
              <div className="border border-amber-300 bg-amber-50/90 rounded-xl p-4 space-y-3 no-print">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-amber-950">
                        {approverRole} Approval Required
                      </h3>
                      <p className="text-xs text-amber-800 mt-0.5">
                        Shift {permit.shift} permits require approval from <strong>{approverRole}</strong> (A, B &amp; G → EHS · C → Line Incharge).
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label htmlFor="approverNameInput" className="block text-[11px] font-semibold text-amber-950 mb-1">
                        {approverRole} Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="approverNameInput"
                        type="text"
                        value={approverName}
                        onChange={(e) => setApproverName(e.target.value)}
                        maxLength={80}
                        placeholder={`Enter ${approverRole} name`}
                        className="w-full min-h-[38px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                      />
                    </div>
                    <div>
                      <label htmlFor="approvalRemarksInput" className="block text-[11px] font-semibold text-amber-950 mb-1">
                        Remarks (optional)
                      </label>
                      <input
                        id="approvalRemarksInput"
                        type="text"
                        value={approvalRemarks}
                        onChange={(e) => setApprovalRemarks(e.target.value)}
                        maxLength={200}
                        placeholder="e.g., Area & LOTO verified, safe to start"
                        className="w-full min-h-[38px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                      />
                    </div>
                </div>

                {approvalError && (
                  <p className="text-xs font-medium text-red-700">{approvalError}</p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                    <button
                      type="button"
                      disabled={submittingApproval}
                      onClick={() => handleApprovalDecision(ApprovalStatus.APPROVED)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {submittingApproval ? 'Submitting...' : 'Approve Permit'}
                    </button>
                    <button
                      type="button"
                      disabled={submittingApproval}
                      onClick={() => handleApprovalDecision(ApprovalStatus.REJECTED)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                </div>
              </div>
            ) : null}

            {/* Scope & Personnel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 border border-slate-200 rounded-lg p-4">
                <h3 className="text-xs font-bold text-slate-500 mb-1.5">Work Description</h3>
                <p className="text-sm text-slate-900 whitespace-pre-wrap leading-relaxed">
                  {permit.workDescription}
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-4 space-y-3">
                <div>
                  <span className="text-xs font-bold text-slate-500 block">Permit Issuer</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {permit.issuerName}
                  </span>
                  {permit.issuerEmail && (
                    <span className="block text-[11px] font-mono text-slate-600 mt-0.5 break-all">
                      {permit.issuerEmail}
                    </span>
                  )}
                </div>
                {permit.issuingDepartment && (
                  <div>
                    <span className="text-xs font-bold text-slate-500 block">
                      Issuing Department
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {permit.issuingDepartment}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-xs font-bold text-slate-500 block">
                    Receiver Person
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {permit.receiverName}
                  </span>
                  {permit.receiverContractor && (
                    <span className="block text-xs font-medium text-slate-600 mt-0.5">
                      Contractor: <strong className="text-slate-800">{permit.receiverContractor}</strong>
                    </span>
                  )}
                  {receiverMobile && (
                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      <Phone className="w-3 h-3" />
                      {receiverMobile}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* PPE Verification */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  PPE Checklist
                </h3>
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  {permit.ppeCheckedIds.length + (permit.customPpeItems?.length ?? 0)} Checked
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                {typeCfg.ppeItems.map((item) => {
                  const checked = permit.ppeCheckedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white px-4 py-3 flex items-start gap-2.5 text-sm"
                    >
                      <CheckSquare
                        className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${
                          checked ? 'text-emerald-700' : 'text-slate-300'
                        }`}
                      />
                      <div>
                        <div className={`font-semibold ${checked ? 'text-slate-900' : 'text-slate-500'}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500">
                          {checked ? item.detail : 'Not selected'}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {(permit.customPpeItems ?? []).map((label, idx) => (
                  <div
                    key={`custom-detail-${idx}-${label}`}
                    className="bg-blue-50/40 px-4 py-3 flex items-start gap-2.5 text-sm"
                  >
                    <CheckSquare className="w-4.5 h-4.5 shrink-0 mt-0.5 text-[#0052CC]" />
                    <div>
                      <div className="font-semibold text-slate-900">{label}</div>
                      <div className="text-xs text-slate-500">Custom PPE item</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Safety Precautions Verification */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-amber-50/70 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Safety Precautions
                </h3>
                <span className="text-xs font-semibold text-amber-800 tabular-nums">
                  {(permit.precautionsCheckedIds?.length ?? 0) + (permit.customPrecautions?.length ?? 0)} Checked
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                {typeCfg.precautions.map((item) => {
                  const checked = (permit.precautionsCheckedIds ?? []).includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white px-4 py-3 flex items-start gap-2.5 text-sm"
                    >
                      <CheckSquare
                        className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${
                          checked ? 'text-amber-700' : 'text-slate-300'
                        }`}
                      />
                      <div>
                        <div className={`font-semibold ${checked ? 'text-slate-900' : 'text-slate-500'}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500">
                          {checked ? item.detail : 'Not selected'}
                        </div>
                        {checked && item.id === 'ht_fire_watch' && permit.fireWatchName && (
                          <div className="mt-1 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-0.5 inline-block">
                            Fire Watch: {permit.fireWatchName}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {(permit.customPrecautions ?? []).map((label, idx) => (
                  <div
                    key={`custom-prec-detail-${idx}-${label}`}
                    className="bg-blue-50/40 px-4 py-3 flex items-start gap-2.5 text-sm"
                  >
                    <CheckSquare className="w-4.5 h-4.5 shrink-0 mt-0.5 text-[#0052CC]" />
                    <div>
                      <div className="font-semibold text-slate-900">{label}</div>
                      <div className="text-xs text-slate-500">Custom precaution</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General / Cold Work Official Form Section (BRIT/LKO/EHS/LEVEL 4 F-43) */}
            {permit.generalForm && (
              <GeneralPermitSummaryView
                data={permit.generalForm}
                isolatorSigSrc={isolatorSigDoc?.dataUrl ?? null}
              />
            )}

            {/* Work at Height Official Form Section (BRIT/LKO/EHS/LEVEL 4 F-43) */}
            {permit.heightForm && (
              <HeightPermitSummaryView
                data={permit.heightForm}
                isolatorSigSrc={isolatorSigDoc?.dataUrl ?? null}
              />
            )}

            {/* Hot Work Official Form Section (BRIT/LKO/EHS/LEVEL 4 F-43) */}
            {permit.hotForm && (
              <HotPermitSummaryView
                data={permit.hotForm}
                isolatorSigSrc={isolatorSigDoc?.dataUrl ?? null}
              />
            )}

            {/* Confined Space Entry Official Form Section (BRIT/EHS/LEVEL III / OCP-33) */}
            {permit.confinedForm && (
              <ConfinedPermitSummaryView
                data={permit.confinedForm}
                isolatorSigSrc={isolatorSigDoc?.dataUrl ?? null}
              />
            )}

            {/* Full-Size LOTO & Work Area Evidence Photos */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Photo Evidence (LOTO & Work Area Condition)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'LOTO (Lockout/Tagout) Photo', src: lotoSrc, doc: lotoDoc },
                  { title: 'Work Area Condition Photo', src: areaSrc, doc: areaDoc },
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
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0052CC] hover:underline no-print cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Full size
                        </button>
                      )}
                    </div>
                    <div className="aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
                      {slot.src ? (
                        <img
                          src={slot.src}
                          alt={slot.title}
                          referrerPolicy="no-referrer"
                          onClick={() => setZoomPhoto({ src: slot.src!, title: slot.title })}
                          className="w-full h-full object-cover cursor-zoom-in"
                        />
                      ) : loadingPhotos ? (
                        <span className="text-xs text-slate-500">Loading evidence photo...</span>
                      ) : (
                        <span className="text-xs text-slate-500">Photo evidence unavailable</span>
                      )}
                    </div>
                    {slot.doc?.fileName && (
                      <div className="px-3.5 py-1.5 text-[11px] font-mono text-slate-500 bg-white border-t border-slate-100 truncate">
                        {slot.doc.fileName}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Digital Signatures (Issuer & Receiver) */}
            {(issuerSigDoc?.dataUrl || receiverSigDoc?.dataUrl || permit.hasIssuerSig || permit.hasReceiverSig) && (
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Digital Signatures (Issuer &amp; Receiver)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      title: 'Permit Issuer Signature',
                      name: permit.issuerName,
                      src: issuerSigDoc?.dataUrl ?? null,
                    },
                    {
                      title: 'Permit Receiver Signature',
                      name: permit.receiverName,
                      src: receiverSigDoc?.dataUrl ?? null,
                    },
                  ].map((sig) => (
                    <div
                      key={sig.title}
                      className="border border-slate-200 rounded-lg overflow-hidden bg-white"
                    >
                      <div className="px-3.5 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800">{sig.title}</span>
                        <span className="text-[11px] font-medium text-slate-500 truncate">
                          {sig.name}
                        </span>
                      </div>
                      <div className="h-28 bg-white flex items-center justify-center p-2">
                        {sig.src ? (
                          <img
                            src={sig.src}
                            alt={sig.title}
                            onClick={() => setZoomPhoto({ src: sig.src!, title: `${sig.title} — ${sig.name}` })}
                            className="max-h-full max-w-full object-contain cursor-zoom-in"
                          />
                        ) : loadingPhotos ? (
                          <span className="text-xs text-slate-500">Loading signature...</span>
                        ) : (
                          <span className="text-xs text-slate-400">Signature unavailable</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closing Record (if closed) */}
            {permit.status === PermitStatus.CLOSED && (() => {
              const parsed = parseClosingRemarks(permit.closingRemarks);
              return (
                <div
                  className={`border rounded-lg p-4 space-y-2.5 ${
                    parsed?.noWorkDone
                      ? 'border-amber-300 bg-amber-50'
                      : 'border-slate-300 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">Permit Closure Record</h3>
                    {parsed?.noWorkDone && (
                      <span className="inline-block px-2 py-0.5 rounded bg-amber-200 border border-amber-400 text-[10px] font-bold text-amber-950 uppercase">
                        No Work Done — Power Not Restored
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-700 tabular-nums">
                    Closed by <span className="font-semibold">{permit.closedByName || 'Supervisor'}</span>{' '}
                    on <span className="font-semibold">{formatTimestamp(permit.closedAt)}</span>
                  </div>

                  {parsed?.isStructured && !parsed.noWorkDone && (
                    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white text-xs">
                      <div className="bg-slate-100 px-3 py-1.5 font-bold text-slate-800 border-b border-slate-200">
                        Equipment Verification, Transit LOTO &amp; Hand Back
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                        {[
                          { label: 'Start button pressed?', val: parsed.pressedStartButton },
                          { label: 'Field inspection by receiver?', val: parsed.fieldInspectionDone },
                          { label: 'Understood precautions & First Aid?', val: parsed.readPermitFirstAid },
                          { label: 'Transit LOTO required?', val: parsed.transitLotoRequired },
                          { label: 'LOTO Restored / Removed', val: parsed.lotoRestored },
                          { label: 'Critical Checks Done', val: parsed.criticalChecksDone },
                        ].map((row) => (
                          <div
                            key={row.label}
                            className="bg-white px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <span className="text-slate-700">{row.label}</span>
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                                row.val === 'YES'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : row.val === 'NO'
                                    ? 'bg-red-50 text-red-800 border-red-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {row.val === 'NA' ? 'N/A' : row.val || '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                      {parsed.transitLotoRequired === 'YES' && (
                        <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700 flex flex-wrap gap-x-4 gap-y-1">
                          {parsed.transitLotoLockNo && (
                            <span>
                              <strong>Transit Lock:</strong> {parsed.transitLotoLockNo}
                            </span>
                          )}
                          {parsed.transitLotoAppliedBy && (
                            <span>
                              <strong>Applied By:</strong> {parsed.transitLotoAppliedBy}
                            </span>
                          )}
                          {parsed.equipmentLotoLockNo && (
                            <span>
                              <strong>Equip Lock:</strong> {parsed.equipmentLotoLockNo}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {parsed?.notes && (
                    <p className="text-sm text-slate-800 pt-0.5">
                      <span className="font-semibold text-slate-600 text-xs uppercase mr-1">
                        Notes:
                      </span>
                      {parsed.notes}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Full-Size Photo Lightbox */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 no-print"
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
            referrerPolicy="no-referrer"
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
