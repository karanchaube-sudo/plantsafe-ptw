import { ALL_PPE_LOOKUP, ALL_PRECAUTION_LOOKUP, PERMIT_TYPES, formatShiftLabel } from '@/src/constants/ptw';
import { formatTimestamp, getEffectiveStatus } from '@/src/lib/ptwService';
import type { PermitRecord } from '@/src/types/ptw';

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPermitsToCsv(permits: PermitRecord[], fileLabel: string): void {
  const headers = [
    'Permit Number',
    'Date',
    'Shift',
    'Permit Type',
    'Status',
    'Location / Area',
    'Machine Number',
    'Work Description',
    'Permit Issuer',
    'Issuer Britannia ID',
    'Issuing Department',
    'Permit Receiver Person',
    'Contractor / Vendor',
    'PPE Verified',
    'Safety Precautions',
    'Approval Status',
    'Approver Role',
    'Approved By',
    'Approval Remarks',
    'Issued At',
    'Expires At',
    'Closed At',
    'Closed By',
    'Closing Remarks',
    'LOTO Photo',
    'Work Area Photo',
  ];

  const nowMs = Date.now();
  const rows = permits.map((permit) => {
    const effective = getEffectiveStatus(permit, nowMs).toUpperCase();
    const standardLabels = permit.ppeCheckedIds.map((id) => ALL_PPE_LOOKUP[id]?.label ?? id);
    const customLabels = (permit.customPpeItems ?? []).map((label) => `${label} (Custom)`);
    const allLabels = [...standardLabels, ...customLabels];
    const ppeSummary = allLabels.length > 0
      ? `${allLabels.length} checked (${allLabels.join('; ')})`
      : 'None checked';

    const stdPrecLabels = (permit.precautionsCheckedIds ?? []).map((id) => {
      const label = ALL_PRECAUTION_LOOKUP[id]?.label ?? id;
      if (id === 'ht_fire_watch' && permit.fireWatchName) {
        return `${label} (${permit.fireWatchName})`;
      }
      return label;
    });
    const customPrecLabels = (permit.customPrecautions ?? []).map((label) => `${label} (Custom)`);
    const allPrecLabels = [...stdPrecLabels, ...customPrecLabels];
    const precSummary = allPrecLabels.length > 0
      ? `${allPrecLabels.length} checked (${allPrecLabels.join('; ')})`
      : 'None checked';

    return [
      permit.permitNumber,
      permit.dateKey,
      formatShiftLabel(permit.shift),
      PERMIT_TYPES[permit.permitType]?.label ?? permit.permitType,
      effective,
      permit.locationArea,
      permit.machineNumber,
      permit.workDescription,
      permit.issuerName,
      permit.issuerEmail ?? '',
      permit.issuingDepartment ?? '',
      permit.receiverName,
      permit.receiverContractor ?? '',
      ppeSummary,
      precSummary,
      permit.approvalStatus ? permit.approvalStatus.toUpperCase() : '',
      permit.approverRole ?? '',
      permit.approvedByName ?? '',
      permit.approvalRemarks ?? '',
      formatTimestamp(permit.issuedAt),
      formatTimestamp(permit.expiresAt),
      permit.closedAt ? formatTimestamp(permit.closedAt) : '',
      permit.closedByName ?? '',
      permit.closingRemarks ?? '',
      permit.hasLotoPhoto ? 'Uploaded' : 'Missing',
      permit.hasAreaPhoto ? 'Uploaded' : 'Missing',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prefix UTF-8 BOM so Microsoft Excel opens Unicode cleanly
  const csvContent = `\uFEFF${headers.map(escapeCsvCell).join(',')}\n${rows.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Britannia-PTW-${fileLabel}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
