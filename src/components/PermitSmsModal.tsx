import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  MessageSquareText,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getApproverRoleForShift } from '@/src/constants/ptw';
import { exportPermitPdf, type PdfPermitData } from '@/src/lib/exportPdf';
import {
  buildApprovalUrl,
  buildApprovalWhatsAppText,
  buildPermitSmsText,
  buildSmsHref,
  buildWhatsAppHref,
  isValidPhoneNumber,
  loadDefaultApproverPhone,
  sanitizePhoneInput,
  saveDefaultApproverPhone,
  type SmsPermitSummary,
} from '@/src/lib/smsUtils';

interface PermitSmsModalProps {
  summary: SmsPermitSummary | null;
  pdfData?: PdfPermitData | null;
  justIssued?: boolean;
  onClose: () => void;
}

type ShareTab = 'approval' | 'receiver';

export function PermitSmsModal({
  summary,
  pdfData,
  justIssued = false,
  onClose,
}: PermitSmsModalProps) {
  const [activeTab, setActiveTab] = useState<ShareTab>('approval');
  const [approverPhone, setApproverPhone] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [copiedKey, setCopiedKey] = useState<'msg' | 'link' | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!summary) return;
    const role = summary.approverRole ?? getApproverRoleForShift(summary.shift);
    setActiveTab('approval');
    setReceiverPhone(summary.receiverMobile ?? '');
    setApproverPhone(summary.approverMobile || loadDefaultApproverPhone(role));
    setCopiedKey(null);
  }, [summary]);

  if (!summary) return null;

  const approverRole = summary.approverRole ?? getApproverRoleForShift(summary.shift);
  const approvalUrl = buildApprovalUrl(summary.permitNumber);
  const approvalMessage = buildApprovalWhatsAppText({ ...summary, approverRole });
  const receiverMessage = buildPermitSmsText(summary);

  const activePhone = activeTab === 'approval' ? approverPhone : receiverPhone;
  const activeMessage = activeTab === 'approval' ? approvalMessage : receiverMessage;
  const validPhone = isValidPhoneNumber(activePhone);

  const smsHref = validPhone ? buildSmsHref(activePhone, activeMessage) : '#';
  const waHref = validPhone ? buildWhatsAppHref(activePhone, activeMessage) : '#';

  function handleApproverPhoneChange(value: string) {
    const clean = sanitizePhoneInput(value);
    setApproverPhone(clean);
    if (isValidPhoneNumber(clean)) {
      saveDefaultApproverPhone(approverRole, clean);
    }
  }

  async function handleCopy(text: string, key: 'msg' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      // Fallback ignored
    }
  }

  async function handleDownloadPdf() {
    if (!pdfData) return;
    setDownloadingPdf(true);
    try {
      await exportPermitPdf({
        ...pdfData,
        receiverMobile: receiverPhone.trim() || pdfData.receiverMobile,
      });
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sms-dispatch-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2 id="sms-dispatch-title" className="text-base font-bold leading-tight truncate">
                {justIssued
                  ? `Permit Issued — Send ${approverRole} Approval`
                  : 'Send Approval Link / SMS'}
              </h2>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {summary.permitNumber} · {approverRole} Approval
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('approval');
              setCopiedKey(null);
            }}
            className={`py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'approval'
                ? 'border-[#0052CC] text-[#0052CC] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            1. {approverRole} Approval (WhatsApp)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('receiver');
              setCopiedKey(null);
            }}
            className={`py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'receiver'
                ? 'border-[#0052CC] text-[#0052CC] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Receiver SMS Details
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {activeTab === 'approval' ? (
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950">
              <strong>Shift Rule:</strong>{' '}
              {approverRole === 'Line Incharge'
                ? 'Shift C (Night) permit approval goes to Line Incharge.'
                : 'Shift A, B & General permit approval goes to EHS.'}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="sharePhoneInput"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              {activeTab === 'approval'
                ? `${approverRole} WhatsApp Mobile Number`
                : 'Receiver Mobile Number'}
            </label>
            <input
              id="sharePhoneInput"
              type="tel"
              inputMode="tel"
              value={activePhone}
              onChange={(e) =>
                activeTab === 'approval'
                  ? handleApproverPhoneChange(e.target.value)
                  : setReceiverPhone(sanitizePhoneInput(e.target.value))
              }
              placeholder="e.g., 9876543210"
              className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            />
            {!validPhone && activePhone.trim().length > 0 && (
              <p className="mt-1 text-xs text-red-700">Enter a valid 10-digit mobile number.</p>
            )}
          </div>

          {activeTab === 'approval' && (
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-mono text-slate-700 truncate">
                {approvalUrl}
              </div>
              <button
                type="button"
                onClick={() => handleCopy(approvalUrl, 'link')}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {copiedKey === 'link' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1">
              Message Preview
            </span>
            <pre className="w-full max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 font-sans leading-relaxed">
              {activeMessage}
            </pre>
          </div>

          {pdfData && (
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-900 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {downloadingPdf
                ? 'Generating PDF...'
                : 'Download PDF (with LOTO & Area Photos)'}
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {validPhone ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                <MessageSquareText className="w-4 h-4" />
                {activeTab === 'approval' ? `Send to ${approverRole}` : 'Send WhatsApp'}
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold opacity-45 cursor-not-allowed"
              >
                <MessageSquareText className="w-4 h-4" />
                {activeTab === 'approval' ? `Send to ${approverRole}` : 'Send WhatsApp'}
              </button>
            )}

            {validPhone ? (
              <a
                href={smsHref}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                Send SMS
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0052CC] text-white text-sm font-semibold opacity-45 cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Send SMS
              </button>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => handleCopy(activeMessage, 'msg')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              {copiedKey === 'msg' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Message
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
