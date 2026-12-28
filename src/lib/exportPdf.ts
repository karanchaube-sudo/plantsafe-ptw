import { jsPDF } from 'jspdf';
import { PERMIT_TYPES, formatShiftLabel } from '@/src/constants/ptw';
import {
  GENERAL_EXCAVATION_ITEMS,
  GENERAL_LINE_BREAKING_ITEMS,
  GENERAL_MATERIAL_MOVEMENT_ITEMS,
  GENERAL_PERMIT_DOC_META,
} from '@/src/constants/generalPermit';
import {
  HEIGHT_ALL_HAZARDS,
  HEIGHT_LADDER_CHECKS,
  HEIGHT_PERMIT_DOC_META,
  HEIGHT_SCAFFOLD_CHECKS,
} from '@/src/constants/heightPermit';
import {
  HOT_FLAME_TYPES,
  HOT_PERMIT_DOC_META,
  HOT_WHILE_FLAME_PRECAUTIONS,
} from '@/src/constants/hotPermit';
import {
  CONFINED_ELECTRICAL_ITEMS,
  CONFINED_IMMOBILIZED_ITEMS,
  CONFINED_MECHANICAL_ITEMS,
  CONFINED_PERMIT_DOC_META,
  CONFINED_PROCESS_ITEMS,
} from '@/src/constants/confinedPermit';
import type {
  ConfinedPermitFormData,
  GeneralPermitFormData,
  HeightPermitFormData,
  HotPermitFormData,
  PermitType,
  ShiftCode,
} from '@/src/types/ptw';

export interface PdfPermitData {
  permitNumber: string;
  statusLabel: string;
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
  issuedAtText?: string;
  expiresAtText?: string;
  durationHours?: number;
  ppeCheckedIds: string[];
  customPpeItems?: string[];
  precautionsCheckedIds?: string[];
  customPrecautions?: string[];
  fireWatchName?: string;
  lotoPhotoSrc?: string | null;
  areaPhotoSrc?: string | null;
  issuerSignatureSrc?: string | null;
  receiverSignatureSrc?: string | null;
  isolatorSignatureSrc?: string | null;
  generalForm?: GeneralPermitFormData;
  heightForm?: HeightPermitFormData;
  hotForm?: HotPermitFormData;
  confinedForm?: ConfinedPermitFormData;
  lotoFileName?: string;
  areaFileName?: string;
  closedByName?: string;
  closedAtText?: string;
  closingRemarks?: string;
  approvalStatusLabel?: string;
  approverRole?: string;
  approvedByName?: string;
  approvedAtText?: string;
  approvalRemarks?: string;
  isDraft?: boolean;
}

interface LoadedPdfImage {
  dataUrl: string;
  width: number;
  height: number;
  format: 'PNG' | 'JPEG';
}

function loadImageForPdf(
  src: string,
  preferPng = false,
  maxDimension = 1280,
): Promise<LoadedPdfImage | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width || 1;
        const naturalH = img.naturalHeight || img.height || 1;
        const scale = Math.min(1, maxDimension / Math.max(naturalW, naturalH));
        const targetW = Math.max(1, Math.round(naturalW * scale));
        const targetH = Math.max(1, Math.round(naturalH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        if (!preferPng) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const format: 'PNG' | 'JPEG' = preferPng ? 'PNG' : 'JPEG';
        const mime = preferPng ? 'image/png' : 'image/jpeg';
        const dataUrl = preferPng
          ? canvas.toDataURL(mime)
          : canvas.toDataURL(mime, 0.86);

        resolve({ dataUrl, width: targetW, height: targetH, format });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getStatusColors(statusLabel: string): {
  bg: [number, number, number];
  text: [number, number, number];
} {
  const upper = statusLabel.toUpperCase();
  if (upper.includes('CLOSED')) {
    return { bg: [71, 85, 105], text: [255, 255, 255] };
  }
  if (upper.includes('EXPIRED')) {
    return { bg: [220, 38, 38], text: [255, 255, 255] };
  }
  if (upper.includes('EXPIRING')) {
    return { bg: [217, 119, 6], text: [255, 255, 255] };
  }
  if (upper.includes('DRAFT')) {
    return { bg: [37, 99, 235], text: [255, 255, 255] };
  }
  return { bg: [5, 150, 105], text: [255, 255, 255] };
}

function drawCheckSquare(
  doc: jsPDF,
  x: number,
  y: number,
  checked: boolean,
  accent: [number, number, number],
) {
  const size = 3.2;
  if (checked) {
    doc.setFillColor(...accent);
    doc.setDrawColor(...accent);
    doc.roundedRect(x, y, size, size, 0.5, 0.5, 'FD');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.55);
    doc.line(x + 0.65, y + 1.65, x + 1.3, y + 2.35);
    doc.line(x + 1.3, y + 2.35, x + 2.55, y + 0.85);
    doc.setLineWidth(0.2);
  } else {
    doc.setDrawColor(148, 163, 184);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(x, y, size, size, 0.5, 0.5, 'FD');
  }
}

export async function exportPermitPdf(data: PdfPermitData): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth(); // 210
  const pageH = doc.internal.pageSize.getHeight(); // 297
  const margin = 12;
  const contentW = pageW - margin * 2; // 186

  const typeCfg = PERMIT_TYPES[data.permitType];

  // Preload logo, evidence photos, and digital signatures in parallel
  const [logoImg, lotoImg, areaImg, issuerSigImg, receiverSigImg, isolatorSigImg] = await Promise.all([
    loadImageForPdf('/britannia-logo.png', true, 600),
    data.lotoPhotoSrc ? loadImageForPdf(data.lotoPhotoSrc, false, 1280) : Promise.resolve(null),
    data.areaPhotoSrc ? loadImageForPdf(data.areaPhotoSrc, false, 1280) : Promise.resolve(null),
    data.issuerSignatureSrc ? loadImageForPdf(data.issuerSignatureSrc, true, 600) : Promise.resolve(null),
    data.receiverSignatureSrc ? loadImageForPdf(data.receiverSignatureSrc, true, 600) : Promise.resolve(null),
    data.isolatorSignatureSrc ? loadImageForPdf(data.isolatorSignatureSrc, true, 600) : Promise.resolve(null),
  ]);

  let y = 0;

  function drawContinuationHeader() {
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageW, 13, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('BRITANNIA — Official Permit to Work', margin, 8.2);
    doc.setFont('courier', 'bold');
    doc.text(data.permitNumber, pageW - margin, 8.2, { align: 'right' });
    y = 19;
  }

  function ensureSpace(neededHeight: number) {
    if (y + neededHeight > pageH - 16) {
      doc.addPage();
      drawContinuationHeader();
    }
  }

  // ------------------------------------------------------------------
  // 1. Dark Letterhead Banner
  // ------------------------------------------------------------------
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 25, 'F');

  if (logoImg) {
    const maxLogoH = 12.5;
    const logoRatio = logoImg.width / logoImg.height;
    const logoW = maxLogoH * logoRatio;
    doc.addImage(logoImg.dataUrl, 'PNG', margin, 6.2, logoW, maxLogoH);
    doc.setTextColor(203, 213, 225);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      data.isDraft ? 'PERMIT REVIEW DRAFT (NOT YET ISSUED)' : 'OFFICIAL PERMIT TO WORK RECORD',
      margin + logoW + 4,
      13.6,
    );
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('BRITANNIA', margin, 11.5);
    doc.setTextColor(203, 213, 225);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      data.isDraft ? 'PERMIT REVIEW DRAFT (NOT YET ISSUED)' : 'OFFICIAL PERMIT TO WORK RECORD',
      margin,
      17,
    );
  }

  // Right side Permit Number + Status Badge
  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(12);
  doc.text(data.permitNumber, pageW - margin, 10.8, { align: 'right' });

  const badgeColors = getStatusColors(data.statusLabel);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  const badgeText = data.statusLabel.toUpperCase();
  const badgeW = doc.getTextWidth(badgeText) + 6;
  doc.setFillColor(...badgeColors.bg);
  doc.roundedRect(pageW - margin - badgeW, 13.5, badgeW, 5.4, 1.2, 1.2, 'F');
  doc.setTextColor(...badgeColors.text);
  doc.text(badgeText, pageW - margin - badgeW / 2, 17.2, { align: 'center' });

  y = 30;

  // ------------------------------------------------------------------
  // 2. Permit Type Header Strip
  // ------------------------------------------------------------------
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, contentW, 14.5, 1.8, 1.8, 'FD');

  doc.setFillColor(0, 82, 204);
  doc.rect(margin, y, 2.2, 14.5, 'F');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text(typeCfg.label, margin + 5.5, y + 6.4);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const summaryLines = doc.splitTextToSize(typeCfg.hazardSummary, contentW - 10);
  doc.text(summaryLines[0] || '', margin + 5.5, y + 11.4);

  y += 18.5;

  // ------------------------------------------------------------------
  // 3. Key Info Grid (Date/Shift, Location, Machine ID, Validity)
  // ------------------------------------------------------------------
  const cellW = contentW / 4;
  const metaItems = [
    { label: 'DATE & SHIFT', value: `${data.dateKey || '-'}  |  ${formatShiftLabel(data.shift)}` },
    { label: 'LOCATION / AREA', value: data.locationArea || '-' },
    { label: 'MACHINE / EQUIP ID', value: data.machineNumber || '-', mono: true },
    {
      label: data.isDraft ? 'VALIDITY WINDOW' : 'ISSUED / VALID UNTIL',
      value: data.isDraft
        ? `${data.durationHours ?? 0} Hours`
        : `${data.issuedAtText || '-'}\nto ${data.expiresAtText || '-'}`,
    },
  ];

  let metaH = 15;
  const wrappedMeta = metaItems.map((item) => {
    doc.setFont(item.mono ? 'courier' : 'helvetica', 'bold');
    doc.setFontSize(8.1);
    const lines = doc.splitTextToSize(item.value, cellW - 5);
    metaH = Math.max(metaH, 7.5 + lines.length * 3.8 + 2.5);
    return { ...item, lines };
  });

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, metaH, 1.5, 1.5, 'FD');

  wrappedMeta.forEach((item, idx) => {
    const cx = margin + idx * cellW;
    if (idx > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.line(cx, y + 1.5, cx, y + metaH - 1.5);
    }
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(item.label, cx + 2.8, y + 4.8);

    doc.setTextColor(15, 23, 42);
    doc.setFont(item.mono ? 'courier' : 'helvetica', 'bold');
    doc.setFontSize(8.1);
    doc.text(item.lines, cx + 2.8, y + 9.2);
  });

  y += metaH + 4;

  // ------------------------------------------------------------------
  // 4. Work Description & Personnel Details
  // ------------------------------------------------------------------
  const descColW = contentW * 0.58;
  const persColW = contentW - descColW - 3.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  const descLines = doc.splitTextToSize(data.workDescription || '-', descColW - 6);
  const descBoxH = Math.max(24, 9 + descLines.length * 4.1 + 3);

  const personnelEntries: { label: string; value: string; mono?: boolean }[] = [
    { label: 'ISSUING DEPARTMENT', value: data.issuingDepartment || '-' },
    { label: 'PERMIT ISSUER', value: data.issuerName || '-' },
    ...(data.issuerEmail ? [{ label: 'ISSUER BRITANNIA ID', value: data.issuerEmail, mono: true }] : []),
    { label: 'RECEIVER PERSON', value: data.receiverName || '-' },
  ];
  if (data.receiverContractor) {
    personnelEntries.push({ label: 'CONTRACTOR / VENDOR', value: data.receiverContractor });
  }
  if (data.receiverMobile) {
    personnelEntries.push({ label: 'RECEIVER MOBILE', value: data.receiverMobile, mono: true });
  }
  const persBoxH = Math.max(descBoxH, 4.5 + personnelEntries.length * 8.2);
  const sectionH = Math.max(descBoxH, persBoxH);

  // Left: Work Description
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, descColW, sectionH, 1.5, 1.5, 'FD');
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.text('WORK DESCRIPTION & SCOPE', margin + 3.5, y + 5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.text(descLines, margin + 3.5, y + 9.8);

  // Right: Personnel
  const px = margin + descColW + 3.5;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(px, y, persColW, sectionH, 1.5, 1.5, 'FD');

  let py = y + 4.8;
  personnelEntries.forEach((entry) => {
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.text(entry.label, px + 3.2, py);
    doc.setTextColor(15, 23, 42);
    doc.setFont(entry.mono ? 'courier' : 'helvetica', 'bold');
    doc.setFontSize(8.3);
    const valLines = doc.splitTextToSize(entry.value, persColW - 6);
    doc.text(valLines[0] || '-', px + 3.2, py + 3.8);
    py += 8;
  });

  y += sectionH + 4.5;

  // ------------------------------------------------------------------
  // 5. Checklist Renderer Helper (PPE & Safety Precautions)
  // ------------------------------------------------------------------
  function renderChecklistSection(
    title: string,
    headerBg: [number, number, number],
    accentColor: [number, number, number],
    items: { label: string; checked: boolean; note?: string }[],
  ) {
    const rows = Math.ceil(items.length / 2);
    const rowH = 7.4;
    const headerH = 7.5;
    const boxH = headerH + Math.max(1, rows) * rowH + 2;

    ensureSpace(boxH + 4);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');

    doc.setFillColor(...headerBg);
    doc.roundedRect(margin, y, contentW, headerH, 1.5, 1.5, 'F');
    doc.rect(margin, y + headerH - 1.5, contentW, 1.5, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y + headerH, margin + contentW, y + headerH);

    const selectedCount = items.filter((i) => i.checked).length;
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(title, margin + 3.5, y + 5.1);

    doc.setTextColor(...accentColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text(`${selectedCount} Selected`, pageW - margin - 3.5, y + 5.1, { align: 'right' });

    const colW = contentW / 2;
    let iy = y + headerH + 2.2;

    items.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = margin + col * colW + 3.2;
      const ry = iy + row * rowH;

      drawCheckSquare(doc, ix, ry, item.checked, accentColor);
      doc.setFont('helvetica', item.checked ? 'bold' : 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(item.checked ? 15 : 100, item.checked ? 23 : 116, item.checked ? 42 : 139);

      const fullLabel = item.note ? `${item.label} (${item.note})` : item.label;
      const truncated = doc.splitTextToSize(fullLabel, colW - 11)[0] || fullLabel;
      doc.text(truncated, ix + 4.8, ry + 2.65);
    });

    y += boxH + 4.5;
  }

  // Build PPE items list
  const ppeEntries = [
    ...typeCfg.ppeItems.map((item) => ({
      label: item.label,
      checked: data.ppeCheckedIds.includes(item.id),
    })),
    ...(data.customPpeItems ?? []).map((label) => ({
      label,
      checked: true,
      note: 'Custom',
    })),
  ];
  renderChecklistSection(
    'PPE Checklist',
    [241, 245, 249],
    [5, 150, 105],
    ppeEntries,
  );

  // Build Safety Precautions items list
  const precCheckedSet = data.precautionsCheckedIds ?? [];
  const precEntries = [
    ...typeCfg.precautions.map((item) => ({
      label: item.label,
      checked: precCheckedSet.includes(item.id),
      note:
        item.id === 'ht_fire_watch' && precCheckedSet.includes(item.id) && data.fireWatchName
          ? `Fire Watch: ${data.fireWatchName}`
          : undefined,
    })),
    ...(data.customPrecautions ?? []).map((label) => ({
      label,
      checked: true,
      note: 'Custom',
    })),
  ];
  renderChecklistSection(
    'Safety Precautions',
    [255, 251, 235],
    [180, 83, 9],
    precEntries,
  );

  // ------------------------------------------------------------------
  // 5b. Official General / Cold Work Form Tables (BRIT/LKO/EHS/LEVEL 4 F-43)
  // ------------------------------------------------------------------
  if (data.generalForm) {
    const gf = data.generalForm;
    const ei = gf.energyIsolation;
    const fs = gf.foodSafety ?? {};
    const pi = gf.postIsolation ?? {};
    const workers = (gf.workingPersons ?? []).filter((w) => w.trim().length > 0);

    const drawKeyValueTable = (
      title: string,
      headerBg: [number, number, number],
      headerText: [number, number, number],
      rows: { label: string; value: string }[],
    ) => {
      if (rows.length === 0) return;
      const rowH = 6;
      const headH = 6.8;
      const boxH = headH + rows.length * rowH + 1;
      ensureSpace(boxH + 4);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');

      doc.setFillColor(...headerBg);
      doc.roundedRect(margin, y, contentW, headH, 1.5, 1.5, 'F');
      doc.rect(margin, y + headH - 1.5, contentW, 1.5, 'F');
      doc.setTextColor(...headerText);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.text(title, margin + 3, y + 4.6);

      rows.forEach((row, idx) => {
        const ry = y + headH + idx * rowH;
        if (idx > 0) {
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, ry, margin + contentW, ry);
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        const lbl = doc.splitTextToSize(row.label, contentW * 0.68)[0] || row.label;
        doc.text(lbl, margin + 3, ry + 4.1);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        const val = doc.splitTextToSize(row.value || '-', contentW * 0.28)[0] || row.value;
        doc.text(val, pageW - margin - 3, ry + 4.1, { align: 'right' });
      });

      y += boxH + 3.5;
    };

    const fmtVal = (v?: string) => (v === 'NA' ? 'N/A' : v || '-');

    const eiRows = [
      {
        label: '1. Electrical Isolation (Normal / Backup Supply)',
        value: `Normal: ${fmtVal(ei.normalSupply)} | Backup: ${fmtVal(ei.backupSupply)}${ei.electricalLockNo ? ` | Lock: ${ei.electricalLockNo}` : ''}`,
      },
      {
        label: '2. Process Isolated (Valves / Zero Energy)',
        value: `${fmtVal(ei.processIsolated)}${ei.processLockNo ? ` | Lock: ${ei.processLockNo}` : ''}`,
      },
      { label: '3. Red danger tags used', value: fmtVal(ei.redDangerTags) },
      { label: '4. Area cleaned of oil, chemicals, combustibles', value: fmtVal(ei.areaCleaned) },
      { label: '5. Adjoining equipment/operations hazardous?', value: fmtVal(ei.adjoiningHazardous) },
      { label: '6. Spark producing tools allowed?', value: fmtVal(ei.sparkToolsAllowed) },
      ...(ei.others ? [{ label: 'Others', value: ei.others }] : []),
      {
        label: `Isolator: ${ei.isolatorName || '-'} | Ensured Equipment Isolated`,
        value: fmtVal(ei.ensuredIsolated),
      },
      ...(workers.length > 0 ? [{ label: 'Working Persons', value: workers.join(', ') }] : []),
    ];

    drawKeyValueTable(
      `ENERGY ISOLATION — ${GENERAL_PERMIT_DOC_META.docId} (EMERGENCY TRIGGER = VOID)`,
      [30, 41, 59],
      [255, 255, 255],
      eiRows,
    );

    if (isolatorSigImg) {
      ensureSpace(16);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, 13, 1.5, 1.5, 'FD');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text(`Isolator Signature (${ei.isolatorName || 'Engineering'}):`, margin + 3.5, y + 7.5);
      const availH = 9.5;
      const ratio = isolatorSigImg.width / (isolatorSigImg.height || 1);
      const drawW = Math.min(48, availH * ratio);
      const drawH = drawW / ratio;
      doc.addImage(
        isolatorSigImg.dataUrl,
        isolatorSigImg.format,
        pageW - margin - drawW - 4,
        y + (13 - drawH) / 2,
        drawW,
        drawH,
      );
      y += 16.5;
    }

    const activeSpecGroups = [
      { title: 'LINE BREAKING PRECAUTIONS', items: GENERAL_LINE_BREAKING_ITEMS, vals: gf.lineBreaking ?? {} },
      { title: 'EXCAVATION PRECAUTIONS', items: GENERAL_EXCAVATION_ITEMS, vals: gf.excavation ?? {} },
      { title: 'MATERIAL MOVEMENT PRECAUTIONS', items: GENERAL_MATERIAL_MOVEMENT_ITEMS, vals: gf.materialMovement ?? {} },
    ];
    for (const grp of activeSpecGroups) {
      const marked = grp.items
        .filter((item) => grp.vals[item.key] && grp.vals[item.key] !== 'NA')
        .map((item) => ({ label: item.label, value: fmtVal(grp.vals[item.key]) }));
      if (marked.length > 0) {
        drawKeyValueTable(grp.title, [254, 243, 199], [146, 64, 14], marked);
      }
    }

    drawKeyValueTable(
      'SECTION E: FOOD SAFETY RELATED CHECKS',
      [236, 253, 245],
      [6, 95, 70],
      [
        { label: '1. Ingredients / food items stored nearby?', value: fmtVal(fs.ingredientsNearby) },
        { label: '2. Area covered / barricaded by tarpaulin', value: fmtVal(fs.areaCovered) },
        { label: '3. Is tarpaulin / covering clean?', value: fmtVal(fs.tarpaulinClean) },
        { label: '4. Any other chance of cross contamination?', value: fmtVal(fs.crossContamination) },
      ],
    );

    drawKeyValueTable(
      'RECEIVER VERIFICATION, TRANSIT LOTO & HAND BACK',
      [241, 245, 249],
      [15, 23, 42],
      [
        { label: 'Have you pressed the start button?', value: fmtVal(pi.pressedStartButton) },
        { label: 'Field inspection carried out by receiver?', value: fmtVal(pi.fieldInspectionDone) },
        { label: 'Understood precautions & First Aid location', value: fmtVal(pi.readPermitFirstAid) },
        {
          label: 'Transit LOTO required?',
          value: `${fmtVal(pi.transitLotoRequired)}${pi.transitLotoRequired === 'YES' && pi.transitLotoLockNo ? ` | Lock: ${pi.transitLotoLockNo}` : ''}`,
        },
        ...(pi.lotoRestored ? [{ label: 'LOTO Restored / Removed', value: fmtVal(pi.lotoRestored) }] : []),
        ...(pi.criticalChecksDone ? [{ label: 'Critical Checks Done', value: fmtVal(pi.criticalChecksDone) }] : []),
      ],
    );
  }

  // ------------------------------------------------------------------
  // 5c. Official Work at Height Form Tables (BRIT/LKO/EHS/LEVEL 4 F-43)
  // ------------------------------------------------------------------
  if (data.heightForm) {
    const hf = data.heightForm;
    const ei = hf.energyIsolation;
    const hazards = hf.hazards ?? {};
    const jsa = hf.jsa ?? {};
    const acc = hf.accessEquipment ?? {};
    const ladder = hf.ladderChecks ?? {};
    const scaffold = hf.scaffoldChecks ?? {};
    const fs = hf.foodSafety ?? {};
    const pi = hf.postIsolation ?? {};
    const workers = (hf.workingPersons ?? []).filter((w) => w.trim().length > 0);

    const drawHwTable = (
      title: string,
      headerBg: [number, number, number],
      headerText: [number, number, number],
      rows: { label: string; value: string }[],
    ) => {
      if (rows.length === 0) return;
      const rowH = 6;
      const headH = 6.8;
      const boxH = headH + rows.length * rowH + 1;
      ensureSpace(boxH + 4);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');

      doc.setFillColor(...headerBg);
      doc.roundedRect(margin, y, contentW, headH, 1.5, 1.5, 'F');
      doc.rect(margin, y + headH - 1.5, contentW, 1.5, 'F');
      doc.setTextColor(...headerText);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.text(title, margin + 3, y + 4.6);

      rows.forEach((row, idx) => {
        const ry = y + headH + idx * rowH;
        if (idx > 0) {
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, ry, margin + contentW, ry);
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        const lbl = doc.splitTextToSize(row.label, contentW * 0.68)[0] || row.label;
        doc.text(lbl, margin + 3, ry + 4.1);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        const val = doc.splitTextToSize(row.value || '-', contentW * 0.28)[0] || row.value;
        doc.text(val, pageW - margin - 3, ry + 4.1, { align: 'right' });
      });

      y += boxH + 3.5;
    };

    const fmtVal = (v?: string) => (v === 'NA' ? 'N/A' : v || '-');

    const eiRows = [
      ...(hf.jobExecutionIncharge
        ? [{ label: 'Job Execution In-charge', value: hf.jobExecutionIncharge }]
        : []),
      ...(workers.length > 0 ? [{ label: 'Personnel Working at Height', value: workers.join(', ') }] : []),
      {
        label: '1. Electrical Isolation (Normal / Backup Supply)',
        value: `Normal: ${fmtVal(ei.normalSupply)} | Backup: ${fmtVal(ei.backupSupply)}${ei.electricalLockNo ? ` | Lock: ${ei.electricalLockNo}` : ''}`,
      },
      {
        label: '2. Process Isolated (Valves / Zero Energy)',
        value: `${fmtVal(ei.processIsolated)}${ei.processLockNo ? ` | Lock: ${ei.processLockNo}` : ''}`,
      },
      { label: '3. Red danger tags used', value: fmtVal(ei.redDangerTags) },
      { label: '4. Area cleaned of oil, chemicals, combustibles', value: fmtVal(ei.areaCleaned) },
      { label: '5. Adjoining equipment/operations hazardous?', value: fmtVal(ei.adjoiningHazardous) },
      { label: '6. Spark producing tools allowed?', value: fmtVal(ei.sparkToolsAllowed) },
      ...(ei.others ? [{ label: 'Others', value: ei.others }] : []),
      {
        label: `Isolator: ${ei.isolatorName || '-'} | Ensured Equipment Isolated`,
        value: fmtVal(ei.ensuredIsolated),
      },
    ];

    drawHwTable(
      `WORK AT HEIGHT ENERGY ISOLATION — ${HEIGHT_PERMIT_DOC_META.docId}`,
      [30, 41, 59],
      [255, 255, 255],
      eiRows,
    );

    if (isolatorSigImg) {
      ensureSpace(16);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, 13, 1.5, 1.5, 'FD');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text(`Isolator Signature (${ei.isolatorName || 'Engineering'}):`, margin + 3.5, y + 7.5);
      const availH = 9.5;
      const ratio = isolatorSigImg.width / (isolatorSigImg.height || 1);
      const drawW = Math.min(48, availH * ratio);
      const drawH = drawW / ratio;
      doc.addImage(
        isolatorSigImg.dataUrl,
        isolatorSigImg.format,
        pageW - margin - drawW - 4,
        y + (13 - drawH) / 2,
        drawW,
        drawH,
      );
      y += 16.5;
    }

    const hazardRows = HEIGHT_ALL_HAZARDS.map((h) => ({
      label: h.label,
      value: fmtVal(hazards[h.key]),
    }));
    if (hf.otherHazards) {
      hazardRows.push({ label: 'Other Hazards', value: hf.otherHazards });
    }
    drawHwTable('SECTION C: HAZARDS ASSOCIATED WITH THIS WORK', [254, 243, 199], [146, 64, 14], hazardRows);

    const jsaLoneRows = [
      { label: 'Section C-2: Job Safety Analysis Conducted?', value: fmtVal(jsa.conducted) },
      { label: 'Section C-2: Training on JSA given to workers?', value: fmtVal(jsa.trainingGiven) },
      { label: 'Section E: No Lone Working Ensured?', value: fmtVal(hf.loneWorkingEnsured) },
      {
        label: 'Section D: Equipment Used',
        value: `Ladder: ${fmtVal(acc.ladder)} | Scaffold: ${fmtVal(acc.scaffolding)} | Lifting: ${fmtVal(acc.liftingEquipments)}`,
      },
      ...(acc.others ? [{ label: 'Section D: Other Equipment', value: acc.others }] : []),
    ];
    drawHwTable('SECTIONS C-2, D & E: JSA, EQUIPMENT & LONE WORKING', [241, 245, 249], [15, 23, 42], jsaLoneRows);

    if (acc.ladder === 'YES') {
      drawHwTable(
        'SECTION D-1: LADDER CHECKS',
        [254, 243, 199],
        [146, 64, 14],
        HEIGHT_LADDER_CHECKS.map((item) => ({ label: item.label, value: fmtVal(ladder[item.key]) })),
      );
    }

    if (acc.scaffolding === 'YES') {
      drawHwTable(
        `SECTION D-2: SCAFFOLDING CHECKS${hf.scaffoldErectedBy ? ` (Erected by: ${hf.scaffoldErectedBy})` : ''}`,
        [219, 234, 254],
        [30, 64, 175],
        HEIGHT_SCAFFOLD_CHECKS.map((item) => ({ label: item.label, value: fmtVal(scaffold[item.key]) })),
      );
    }

    if (acc.liftingEquipments === 'YES' && hf.liftingNotes) {
      drawHwTable(
        'SECTION D-3: LIFTING EQUIPMENT CHECKS',
        [241, 245, 249],
        [15, 23, 42],
        [{ label: 'Checklist / TPI Reference', value: hf.liftingNotes }],
      );
    }

    drawHwTable(
      'SECTION F: FOOD SAFETY RELATED CHECKS',
      [236, 253, 245],
      [6, 95, 70],
      [
        { label: '1. Ingredients / food items stored nearby?', value: fmtVal(fs.ingredientsNearby) },
        { label: '2. Area covered / barricaded by tarpaulin', value: fmtVal(fs.areaCovered) },
        { label: '3. Is tarpaulin / covering clean?', value: fmtVal(fs.tarpaulinClean) },
        { label: '4. Any other chance of cross contamination?', value: fmtVal(fs.crossContamination) },
      ],
    );

    drawHwTable(
      'SECTIONS H–J: RECEIVER, TRANSIT LOTO & HAND OVER',
      [241, 245, 249],
      [15, 23, 42],
      [
        { label: 'Have you pressed the start button?', value: fmtVal(pi.pressedStartButton) },
        { label: 'Mechanically / Electrically Isolated?', value: fmtVal(pi.electricallyMechanicallyIsolated) },
        { label: 'Field inspection carried out by receiver?', value: fmtVal(pi.fieldInspectionDone) },
        { label: 'Understood work, risk assessment & stop-work?', value: fmtVal(pi.understoodWorkAndRisk) },
        {
          label: 'Transit LOTO required?',
          value: `${fmtVal(pi.transitLotoRequired)}${pi.transitLotoRequired === 'YES' && pi.transitLotoLockNo ? ` | Lock: ${pi.transitLotoLockNo}` : ''}`,
        },
        { label: 'LOTO Restored / Removed', value: fmtVal(pi.lotoRestored) },
        ...(pi.criticalChecksDone ? [{ label: 'Critical Checks Done', value: fmtVal(pi.criticalChecksDone) }] : []),
        ...(pi.handedOverBy ? [{ label: 'PTW Handed Over By', value: pi.handedOverBy }] : []),
        ...(pi.closedBy ? [{ label: 'PTW Cancelled / Closed By', value: pi.closedBy }] : []),
      ],
    );
  }

  // ------------------------------------------------------------------
  // 5d. Official Hot Work Form Tables (BRIT/LKO/EHS/LEVEL 4 F-43)
  // ------------------------------------------------------------------
  if (data.hotForm) {
    const hf = data.hotForm;
    const pf = hf.preFlame ?? {};
    const ei = hf.energyIsolation;
    const fs = hf.foodSafety ?? {};
    const pi = hf.postIsolation ?? {};
    const workers = (hf.workingPersons ?? []).filter((w) => w.trim().length > 0);
    const flames = (hf.flameTypes ?? []).map(
      (k) => HOT_FLAME_TYPES.find((f) => f.key === k)?.label || k,
    );

    const drawHotTable = (
      title: string,
      headerBg: [number, number, number],
      headerText: [number, number, number],
      rows: { label: string; value: string }[],
    ) => {
      if (rows.length === 0) return;
      const rowH = 6;
      const headH = 6.8;
      const boxH = headH + rows.length * rowH + 1;
      ensureSpace(boxH + 4);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');

      doc.setFillColor(...headerBg);
      doc.roundedRect(margin, y, contentW, headH, 1.5, 1.5, 'F');
      doc.rect(margin, y + headH - 1.5, contentW, 1.5, 'F');
      doc.setTextColor(...headerText);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.text(title, margin + 3, y + 4.6);

      rows.forEach((row, idx) => {
        const ry = y + headH + idx * rowH;
        if (idx > 0) {
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, ry, margin + contentW, ry);
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.2);
        const lbl = doc.splitTextToSize(row.label, contentW * 0.64)[0] || row.label;
        doc.text(lbl, margin + 3, ry + 4.1);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        const val = doc.splitTextToSize(row.value || '-', contentW * 0.32)[0] || row.value;
        doc.text(val, pageW - margin - 3, ry + 4.1, { align: 'right' });
      });

      y += boxH + 3.5;
    };

    const fmtVal = (v?: string) => (v === 'NA' ? 'N/A' : v || '-');

    drawHotTable(
      `SECTION A & B: HOT WORK PRE-FLAME CHECKS — ${HOT_PERMIT_DOC_META.docId}`,
      [127, 29, 29],
      [255, 255, 255],
      [
        ...(flames.length > 0 ? [{ label: 'Type of Flame', value: flames.join(', ') }] : []),
        { label: 'Job without flame?', value: fmtVal(hf.jobWithoutFlame) },
        ...(workers.length > 0 ? [{ label: 'Working Personnel', value: workers.join(', ') }] : []),
        {
          label: '1. Contains flammable material?',
          value: `${fmtVal(pf.containsFlammable)}${pf.flammableMaterial ? ` (${pf.flammableMaterial})` : ''}`,
        },
        { label: '2. Line isolated & blind / flushed / decontaminated', value: fmtVal(pf.lineIsolatedBlind) },
        {
          label: '3. Clean (Drains / Exhaust Vents / Spark Area)',
          value: `${fmtVal(pf.cleanOpenDrains)} / ${fmtVal(pf.cleanExhaustVents)} / ${fmtVal(pf.cleanSurroundingArea)}`,
        },
        ...(pf.provisionsMade ? [{ label: '4. Provisions made', value: pf.provisionsMade }] : []),
        {
          label: '5. Wind direction considered? | 6. Gas Test',
          value: `${fmtVal(pf.windDirectionConsidered)}${pf.lelValue || pf.uelValue ? ` | LEL:${pf.lelValue || '-'} UEL:${pf.uelValue || '-'}` : ''}`,
        },
        ...HOT_WHILE_FLAME_PRECAUTIONS.map((item) => ({
          label: item.label,
          value: fmtVal(pf[item.key as keyof typeof pf] as string),
        })),
      ],
    );

    drawHotTable(
      'SECTION C: ENERGY ISOLATION & FIRE WATCH',
      [30, 41, 59],
      [255, 255, 255],
      [
        {
          label: '1. Electrical Isolation (Normal / Backup Supply)',
          value: `Normal: ${fmtVal(ei.normalSupply)} | Backup: ${fmtVal(ei.backupSupply)}`,
        },
        {
          label: '2. Process Isolated (Valves / Zero Energy)',
          value: `${fmtVal(ei.processIsolated)}${ei.lockNo ? ` | Lock: ${ei.lockNo}` : ''}`,
        },
        { label: '3. Red danger tags used', value: fmtVal(ei.redDangerTags) },
        { label: '4. Adjoining equipment/operations hazardous?', value: fmtVal(ei.adjoiningHazardous) },
        { label: '5. Item free of flammable materials?', value: fmtVal(ei.itemFreeOfFlammable) },
        { label: 'Surrounding area protected?', value: fmtVal(ei.surroundingProtected) },
        ...(ei.fireWatcherName ? [{ label: 'Fire Watcher Name', value: ei.fireWatcherName }] : []),
        {
          label: `Isolator: ${ei.isolatorName || '-'} | Ensured Isolated`,
          value: fmtVal(ei.ensuredIsolated),
        },
      ],
    );

    if (isolatorSigImg) {
      ensureSpace(16);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, 13, 1.5, 1.5, 'FD');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text(`Isolator Signature (${ei.isolatorName || 'Engineering'}):`, margin + 3.5, y + 7.5);
      const availH = 9.5;
      const ratio = isolatorSigImg.width / (isolatorSigImg.height || 1);
      const drawW = Math.min(48, availH * ratio);
      const drawH = drawW / ratio;
      doc.addImage(
        isolatorSigImg.dataUrl,
        isolatorSigImg.format,
        pageW - margin - drawW - 4,
        y + (13 - drawH) / 2,
        drawW,
        drawH,
      );
      y += 16.5;
    }

    drawHotTable(
      'SECTION E: FOOD SAFETY RELATED CHECKS',
      [236, 253, 245],
      [6, 95, 70],
      [
        { label: '1. Ingredients / food items stored nearby?', value: fmtVal(fs.ingredientsNearby) },
        { label: '2. Area covered / barricaded by tarpaulin', value: fmtVal(fs.areaCovered) },
        { label: '3. Is tarpaulin / covering clean?', value: fmtVal(fs.tarpaulinClean) },
        { label: '4. Any other chance of cross contamination?', value: fmtVal(fs.crossContamination) },
      ],
    );

    drawHotTable(
      'SECTIONS F & H: TRANSIT LOTO & HAND BACK',
      [241, 245, 249],
      [15, 23, 42],
      [
        {
          label: 'Transit LOTO required?',
          value: `${fmtVal(pi.transitLotoRequired)}${pi.transitLotoRequired === 'YES' && pi.transitLotoLockNo ? ` | Lock: ${pi.transitLotoLockNo}` : ''}`,
        },
        { label: 'LOTO Restored / Removed', value: fmtVal(pi.lotoRestored) },
        ...(pi.criticalChecksDone ? [{ label: 'Critical Checks Done', value: fmtVal(pi.criticalChecksDone) }] : []),
        ...(pi.handedBackBy ? [{ label: 'Handed back by (PTW Receiver)', value: pi.handedBackBy }] : []),
        ...(pi.closedBy ? [{ label: 'Received / Closed by (PTW Issuer)', value: pi.closedBy }] : []),
      ],
    );
  }

  // ------------------------------------------------------------------
  // 5e. Official Confined Space Entry Form Tables (BRIT/EHS/LEVEL III / OCP-33)
  // ------------------------------------------------------------------
  if (data.confinedForm) {
    const cf = data.confinedForm;
    const iso = cf.isolation;
    const chk = cf.checks;
    const gas = cf.gasTest;
    const hb = cf.handBack ?? {};
    const workers = (cf.workingPersons ?? []).filter((w) => w.trim().length > 0);
    const logRows = (cf.entryExitLog ?? []).filter((r) => r.name.trim().length > 0);

    const drawCsTable = (
      title: string,
      headerBg: [number, number, number],
      headerText: [number, number, number],
      rows: { label: string; value: string }[],
    ) => {
      if (rows.length === 0) return;
      const rowH = 6;
      const headH = 6.8;
      const boxH = headH + rows.length * rowH + 1;
      ensureSpace(boxH + 4);

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, boxH, 1.5, 1.5, 'FD');

      doc.setFillColor(...headerBg);
      doc.roundedRect(margin, y, contentW, headH, 1.5, 1.5, 'F');
      doc.rect(margin, y + headH - 1.5, contentW, 1.5, 'F');
      doc.setTextColor(...headerText);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.text(title, margin + 3, y + 4.6);

      rows.forEach((row, idx) => {
        const ry = y + headH + idx * rowH;
        if (idx > 0) {
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, ry, margin + contentW, ry);
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.1);
        const lbl = doc.splitTextToSize(row.label, contentW * 0.56)[0] || row.label;
        doc.text(lbl, margin + 3, ry + 4.1);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.1);
        const val = doc.splitTextToSize(row.value || '-', contentW * 0.40)[0] || row.value;
        doc.text(val, pageW - margin - 3, ry + 4.1, { align: 'right' });
      });

      y += boxH + 3.5;
    };

    const fmtVal = (v?: string) => (v === 'NA' ? 'N/A' : v || '-');

    drawCsTable(
      `CONFINED SPACE ENTRY PERMIT — ${CONFINED_PERMIT_DOC_META.docId} (REV ${CONFINED_PERMIT_DOC_META.rev})`,
      [30, 41, 59],
      [255, 255, 255],
      [
        {
          label: 'Plant Operating / Validity Window',
          value: `Operating: ${fmtVal(cf.plantOperating)}${cf.availableFrom || cf.availableUpTo ? ` | ${cf.availableFrom || '-'} to ${cf.availableUpTo || '-'}` : ''}`,
        },
        ...(cf.confinedSpaceDesc
          ? [{ label: 'Confined Space to be Entered', value: cf.confinedSpaceDesc }]
          : []),
        {
          label: '1. Electrical Isolation (LOTO)',
          value: CONFINED_ELECTRICAL_ITEMS.map((i) => `${i.label}: ${fmtVal(iso[i.key as keyof typeof iso] as string)}`).join(' | '),
        },
        ...(iso.elecLockTagNo ? [{ label: 'Electrical Lock & Tag No.', value: iso.elecLockTagNo }] : []),
        {
          label: '2. Mechanical Isolation (LOTO)',
          value: CONFINED_MECHANICAL_ITEMS.map((i) => `${i.label.split(' ')[0]}: ${fmtVal(iso[i.key as keyof typeof iso] as string)}`).join(' | '),
        },
        ...(iso.mechLockTagNo ? [{ label: 'Mechanical Lock & Tag No.', value: iso.mechLockTagNo }] : []),
        {
          label: '3. Equipment Immobilized',
          value: CONFINED_IMMOBILIZED_ITEMS.map((i) => `${i.label.split(' ')[0]}: ${fmtVal(iso[i.key as keyof typeof iso] as string)}`).join(' | '),
        },
        {
          label: '4. Process Isolated',
          value: CONFINED_PROCESS_ITEMS.map((i) => `${i.label.split(' ')[0]}: ${fmtVal(iso[i.key as keyof typeof iso] as string)}`).join(' | '),
        },
        ...(iso.procBlindsCount || iso.procLotoDetails
          ? [{ label: 'Blinds / LOTO Details', value: [iso.procBlindsCount, iso.procLotoDetails].filter(Boolean).join(' · ') }]
          : []),
        { label: 'Authorised Person / Isolator', value: iso.isolatorName || '-' },
      ],
    );

    if (isolatorSigImg) {
      ensureSpace(16);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentW, 13, 1.5, 1.5, 'FD');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text(`Authorised Person Signature (${iso.isolatorName || 'Isolator'}):`, margin + 3.5, y + 7.5);
      const availH = 9.5;
      const ratio = isolatorSigImg.width / (isolatorSigImg.height || 1);
      const drawW = Math.min(48, availH * ratio);
      const drawH = drawW / ratio;
      doc.addImage(
        isolatorSigImg.dataUrl,
        isolatorSigImg.format,
        pageW - margin - drawW - 4,
        y + (13 - drawH) / 2,
        drawW,
        drawH,
      );
      y += 16.5;
    }

    drawCsTable(
      'SAFETY READINESS (ITEMS 5–9) & GAS TEST (ITEM 10)',
      [49, 46, 129],
      [255, 255, 255],
      [
        { label: '5. Washed / steamed / purged & free of toxic gases?', value: fmtVal(chk.washedPurgedFreeOfToxic) },
        { label: '6. Residual materials removed?', value: fmtVal(chk.residualMaterialsRemoved) },
        { label: '7. Low voltage (24V hand lamp) lighting?', value: fmtVal(chk.lowVoltageLighting24V) },
        {
          label: '8. Man-hole watch assigned',
          value: `${fmtVal(chk.manholeWatchAssigned)}${chk.manholeWatchName || cf.holeWatcherName ? ` | ${chk.manholeWatchName || cf.holeWatcherName}` : ''}`,
        },
        { label: '9. Surrounding conditions / weather / wind safe?', value: fmtVal(chk.surroundingConditionsSafe) },
        {
          label: '10. Gas Test — Combustibles (% LEL)',
          value: `${gas.combustiblesLel || '-'} (${fmtVal(gas.combustiblesSafe)})`,
        },
        {
          label: '10. Gas Test — Toxic (< TLV / MSDS)',
          value: `${gas.toxicLevel || '-'} (${fmtVal(gas.toxicSafe)})`,
        },
        {
          label: '10. Gas Test — Oxygen (20.5%–23%)',
          value: `${gas.oxygenPct || '-'} (${fmtVal(gas.oxygenSafe)})`,
        },
      ],
    );

    drawCsTable(
      'RESCUE PLAN, WORKING TEAM & HAND BACK',
      [241, 245, 249],
      [15, 23, 42],
      [
        {
          label: 'Rescue Plan Attached / Team Understood',
          value: `Attached: ${fmtVal(cf.rescuePlanAttached)} | Understood: ${fmtVal(cf.rescuePlanUnderstood)}`,
        },
        ...(workers.length > 0 ? [{ label: 'Working Team (1–4)', value: workers.join(', ') }] : []),
        ...(hb.handedOverBy ? [{ label: 'PTW Handed Over By', value: hb.handedOverBy }] : []),
        ...(hb.cancelledBy ? [{ label: 'PTW Cancelled / Closed By', value: hb.cancelledBy }] : []),
      ],
    );

    if (logRows.length > 0) {
      drawCsTable(
        'CONFINED SPACE ENTRY / EXIT REGISTER (HOLE WATCHER)',
        [238, 242, 255],
        [49, 46, 129],
        logRows.map((r, i) => ({
          label: `${i + 1}. ${r.name}${r.turnNo ? ` (Turn ${r.turnNo})` : ''}`,
          value: `In: ${r.entryTime || '-'} | Out: ${r.exitTime || '-'}${r.workingCondition ? ` | ${r.workingCondition}` : ''}`,
        })),
      );
    }
  }

  // ------------------------------------------------------------------
  // 6. Photo Evidence Section (LOTO + Work Area Condition Photos)
  // ------------------------------------------------------------------
  const photoGap = 5;
  const cardW = (contentW - photoGap) / 2; // ~90.5mm
  const cardHeaderH = 7;
  const photoFrameH = 66;
  const captionH = 5.5;
  const cardH = cardHeaderH + photoFrameH + captionH;
  const sectionTitleH = 7;

  ensureSpace(sectionTitleH + cardH + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Photo Evidence — LOTO & Work Area Condition', margin, y + 4);
  y += sectionTitleH;

  const photoSlots = [
    {
      title: 'LOTO (Lockout/Tagout) Photo',
      img: lotoImg,
      caption: data.lotoFileName || (lotoImg ? 'Attached LOTO verification photo' : 'No LOTO photo attached'),
    },
    {
      title: 'Work Area Condition Photo',
      img: areaImg,
      caption: data.areaFileName || (areaImg ? 'Attached work area condition photo' : 'No work area photo attached'),
    },
  ];

  photoSlots.forEach((slot, idx) => {
    const cx = margin + idx * (cardW + photoGap);

    // Outer frame
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(cx, y, cardW, cardH, 1.5, 1.5, 'FD');

    // Card header bar
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(cx, y, cardW, cardHeaderH, 1.5, 1.5, 'F');
    doc.rect(cx, y + cardHeaderH - 1.5, cardW, 1.5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(cx, y + cardHeaderH, cx + cardW, y + cardHeaderH);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text(slot.title, cx + 3, y + 4.7);

    // Fit image inside padded frame preserving exact aspect ratio
    const pad = 2;
    const availW = cardW - pad * 2;
    const availH = photoFrameH - pad * 2;
    const frameX = cx + pad;
    const frameY = y + cardHeaderH + pad;

    if (slot.img) {
      const ratio = slot.img.width / slot.img.height;
      let drawW = availW;
      let drawH = drawW / ratio;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * ratio;
      }
      const offsetX = frameX + (availW - drawW) / 2;
      const offsetY = frameY + (availH - drawH) / 2;

      doc.setFillColor(241, 245, 249);
      doc.rect(frameX, frameY, availW, availH, 'F');
      doc.addImage(slot.img.dataUrl, slot.img.format, offsetX, offsetY, drawW, drawH);
    } else {
      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Photo unavailable', cx + cardW / 2, frameY + availH / 2, { align: 'center' });
    }

    // Caption bar
    doc.setFillColor(255, 255, 255);
    doc.rect(cx + 0.2, y + cardHeaderH + photoFrameH, cardW - 0.4, captionH - 0.2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(cx, y + cardHeaderH + photoFrameH, cx + cardW, y + cardHeaderH + photoFrameH);

    doc.setTextColor(100, 116, 139);
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.5);
    const shortCap = doc.splitTextToSize(slot.caption, cardW - 6)[0] || '';
    doc.text(shortCap, cx + 3, y + cardHeaderH + photoFrameH + 3.6);
  });

  y += cardH + 5;

  // ------------------------------------------------------------------
  // 7. Approval Record (if available)
  // ------------------------------------------------------------------
  if (data.approvalStatusLabel) {
    const isApproved = data.approvalStatusLabel.toUpperCase().includes('APPROVED');
    const isRejected = data.approvalStatusLabel.toUpperCase().includes('REJECTED');
    const fill: [number, number, number] = isApproved
      ? [236, 253, 245]
      : isRejected
        ? [254, 242, 242]
        : [255, 251, 235];
    const border: [number, number, number] = isApproved
      ? [16, 185, 129]
      : isRejected
        ? [239, 68, 68]
        : [245, 158, 11];
    const titleColor: [number, number, number] = isApproved
      ? [6, 95, 70]
      : isRejected
        ? [153, 27, 27]
        : [146, 64, 14];

    const appLine = data.approvedByName
      ? `${data.approvalStatusLabel} — ${data.approvedByName} (${data.approverRole || 'Approver'})${data.approvedAtText ? ` on ${data.approvedAtText}` : ''}`
      : `${data.approvalStatusLabel}${data.approverRole ? ` (${data.approverRole})` : ''}`;
    const appRemarkLines = data.approvalRemarks
      ? doc.splitTextToSize(`Remarks: ${data.approvalRemarks}`, contentW - 8)
      : [];
    const appH = 9.5 + appRemarkLines.length * 3.8;
    ensureSpace(appH + 4);

    doc.setFillColor(...fill);
    doc.setDrawColor(...border);
    doc.roundedRect(margin, y, contentW, appH, 1.5, 1.5, 'FD');
    doc.setTextColor(...titleColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(appLine, margin + 3.5, y + 5.6);
    if (appRemarkLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
      doc.text(appRemarkLines, margin + 3.5, y + 9.8);
    }
    y += appH + 4;
  }

  // ------------------------------------------------------------------
  // 8. Digital Authorization Signatures (Issuer & Receiver) + Closure
  // ------------------------------------------------------------------
  const drawSignatureBoxes = () => {
    ensureSpace(29);
    const sigW = (contentW - 6) / 3;
    const sigH = 25;
    const sigSlots = [
      {
        title: 'Permit Issuer Signature',
        sub: data.issuerName || '',
        img: issuerSigImg,
      },
      {
        title: 'Permit Receiver Signature',
        sub: data.receiverName || '',
        img: receiverSigImg,
      },
      {
        title: 'Closure / EHS Verification',
        sub: data.closedByName ? `${data.closedByName}` : 'Date & Time: _______________',
        img: null,
      },
    ];
    sigSlots.forEach((sig, i) => {
      const sx = margin + i * (sigW + 3);
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(sx, y, sigW, sigH, 1.5, 1.5, 'FD');
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.6);
      doc.text(sig.title, sx + 3, y + 4.4);

      if (sig.img) {
        const availW = sigW - 6;
        const availH = 12.2;
        const ratio = sig.img.width / (sig.img.height || 1);
        let drawW = availW;
        let drawH = drawW / ratio;
        if (drawH > availH) {
          drawH = availH;
          drawW = drawH * ratio;
        }
        const offsetX = sx + 3 + (availW - drawW) / 2;
        const offsetY = y + 5.6 + (availH - drawH) / 2;
        doc.addImage(sig.img.dataUrl, sig.img.format, offsetX, offsetY, drawW, drawH);
      }

      doc.setDrawColor(203, 213, 225);
      doc.line(sx + 3, y + 18.6, sx + sigW - 3, y + 18.6);
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      const subText = doc.splitTextToSize(sig.sub, sigW - 6)[0] || '';
      doc.text(subText, sx + 3, y + 22.2);
    });
    y += sigH + 4;
  };

  if (data.closedByName || data.closingRemarks) {
    if (issuerSigImg || receiverSigImg) {
      drawSignatureBoxes();
    }
    const remarksLines = doc.splitTextToSize(data.closingRemarks || 'No closing remarks.', contentW - 8);
    const closeH = 12 + remarksLines.length * 4;
    ensureSpace(closeH + 4);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(148, 163, 184);
    doc.roundedRect(margin, y, contentW, closeH, 1.5, 1.5, 'FD');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(
      `Permit Closure Record — Closed by ${data.closedByName || 'Supervisor'} (${data.closedAtText || '-'})`,
      margin + 3.5,
      y + 5.2,
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(remarksLines, margin + 3.5, y + 10);
    y += closeH + 4;
  } else {
    drawSignatureBoxes();
  }

  // ------------------------------------------------------------------
  // 8. Footer on every page
  // ------------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageH - 11, pageW - margin, pageH - 11);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text('Britannia — Digital Permit to Work System', margin, pageH - 6.8);
    doc.text(
      `${data.permitNumber}  ·  Page ${p} of ${totalPages}`,
      pageW - margin,
      pageH - 6.8,
      { align: 'right' },
    );
  }

  const safeNum = data.permitNumber.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = data.isDraft
    ? `Britannia_REVIEW_${safeNum}.pdf`
    : `Britannia_${safeNum}.pdf`;
  doc.save(fileName);
}
