import {
  ALL_PRECAUTION_LOOKUP,
  PERMIT_TYPES,
  formatShiftLabel,
  getApproverRoleForShift,
} from '@/src/constants/ptw';
import type { ApproverRole, PermitType, ShiftCode } from '@/src/types/ptw';

export interface SmsPermitSummary {
  permitNumber: string;
  permitType: PermitType;
  dateKey: string;
  shift: ShiftCode;
  locationArea: string;
  machineNumber: string;
  workDescription: string;
  issuerName: string;
  issuerEmail?: string;
  issuingDepartment?: string;
  receiverName: string;
  receiverContractor?: string;
  receiverMobile?: string;
  approverRole?: ApproverRole;
  approverMobile?: string;
  ppeCount: number;
  precautionsCheckedIds?: string[];
  customPrecautions?: string[];
  fireWatchName?: string;
  durationHours?: number;
}

const DEFAULT_PHONE_PREFIX = 'britannia_ptw_approver_phone_v1_';

export function saveDefaultApproverPhone(role: ApproverRole, phone: string): void {
  try {
    const clean = sanitizePhoneInput(phone).trim();
    if (clean && isValidPhoneNumber(clean)) {
      localStorage.setItem(`${DEFAULT_PHONE_PREFIX}${role}`, clean);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDefaultApproverPhone(role: ApproverRole): string {
  try {
    return localStorage.getItem(`${DEFAULT_PHONE_PREFIX}${role}`) ?? '';
  } catch {
    return '';
  }
}

export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^\d+\-\s]/g, '').slice(0, 20);
}

export function extractPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function isValidPhoneNumber(raw: string): boolean {
  const digits = extractPhoneDigits(raw);
  return digits.length >= 7 && digits.length <= 15;
}

export function formatSmsRecipient(raw: string): string {
  const trimmed = raw.trim();
  const digits = extractPhoneDigits(trimmed);
  if (!digits) return '';
  if (trimmed.startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

export function formatWhatsAppRecipient(raw: string): string {
  const digits = extractPhoneDigits(raw);
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildApprovalUrl(permitNumber: string): string {
  if (typeof window === 'undefined') return `?approve=${encodeURIComponent(permitNumber)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('approve', permitNumber);
  return url.toString();
}

export function buildApprovalWhatsAppText(info: SmsPermitSummary): string {
  const role: ApproverRole = info.approverRole ?? getApproverRoleForShift(info.shift);
  const typeLabel = PERMIT_TYPES[info.permitType]?.label ?? info.permitType;
  const approvalUrl = buildApprovalUrl(info.permitNumber);

  const lines: string[] = [
    `BRITANNIA PTW — APPROVAL REQUIRED (${role.toUpperCase()})`,
    `Permit No: ${info.permitNumber}`,
    `Type: ${typeLabel}`,
    `Date/Shift: ${info.dateKey} | ${formatShiftLabel(info.shift)}`,
    `Area: ${info.locationArea}`,
    `Machine ID: ${info.machineNumber}`,
    `Work: ${info.workDescription}`,
    `Issuer: ${info.issuerName}${info.issuingDepartment ? ` (${info.issuingDepartment})` : ''}${info.issuerEmail ? ` - ${info.issuerEmail}` : ''}`,
    `Receiver: ${info.receiverName}${info.receiverContractor ? ` (${info.receiverContractor})` : ''}`,
    '',
    `Please review & approve this permit using the link below:`,
    approvalUrl,
  ];
  return lines.join('\n');
}

export function buildPermitSmsText(info: SmsPermitSummary): string {
  const typeLabel = PERMIT_TYPES[info.permitType]?.label ?? info.permitType;
  const lines: string[] = [
    `BRITANNIA PTW ISSUED`,
    `Permit No: ${info.permitNumber}`,
    `Type: ${typeLabel}`,
    `Date/Shift: ${info.dateKey} | ${formatShiftLabel(info.shift)}`,
    `Area: ${info.locationArea}`,
    `Machine ID: ${info.machineNumber}`,
    `Work: ${info.workDescription}`,
    `Issuer: ${info.issuerName}${info.issuingDepartment ? ` (${info.issuingDepartment})` : ''}${info.issuerEmail ? ` - ${info.issuerEmail}` : ''}`,
    `Receiver: ${info.receiverName}`,
    ...(info.receiverContractor ? [`Contractor: ${info.receiverContractor}`] : []),
    `PPE Checked: ${info.ppeCount}`,
  ];

  const precLabels = [
    ...(info.precautionsCheckedIds ?? []).map((id) => {
      const label = ALL_PRECAUTION_LOOKUP[id]?.label ?? id;
      if (id === 'ht_fire_watch' && info.fireWatchName) {
        return `${label} (${info.fireWatchName})`;
      }
      return label;
    }),
    ...(info.customPrecautions ?? []),
  ];

  if (precLabels.length > 0) {
    lines.push(`Precautions: ${precLabels.join(', ')}`);
  }

  if (info.durationHours) {
    lines.push(`Validity: ${info.durationHours} hours`);
  }

  lines.push(`Please follow all safety rules & LOTO before starting work.`);
  return lines.join('\n');
}

export function buildSmsHref(phone: string, body: string): string {
  const recipient = formatSmsRecipient(phone);
  return `sms:${recipient}?body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppHref(phone: string, body: string): string {
  const waDigits = formatWhatsAppRecipient(phone);
  return `https://wa.me/${waDigits}?text=${encodeURIComponent(body)}`;
}
