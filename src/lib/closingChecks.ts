import { FIELD_LIMITS } from '@/src/constants/ptw';
import type { YesNo, YesNoNa } from '@/src/types/ptw';

export interface ClosingVerificationData {
  noWorkDone: boolean;
  pressedStartButton?: YesNoNa;
  fieldInspectionDone?: YesNoNa;
  readPermitFirstAid?: YesNo;
  transitLotoRequired?: YesNo;
  transitLotoLockNo?: string;
  transitLotoAppliedBy?: string;
  equipmentLotoLockNo?: string;
  lotoRestored?: YesNo;
  criticalChecksDone?: YesNo;
  notes?: string;
}

export interface ParsedClosingRemarks {
  isStructured: boolean;
  noWorkDone: boolean;
  pressedStartButton?: YesNoNa;
  fieldInspectionDone?: YesNoNa;
  readPermitFirstAid?: YesNo;
  transitLotoRequired?: YesNo;
  transitLotoLockNo?: string;
  transitLotoAppliedBy?: string;
  equipmentLotoLockNo?: string;
  lotoRestored?: YesNo;
  criticalChecksDone?: YesNo;
  notes: string;
}

function sanitizePart(text: string | undefined, maxLen: number): string {
  return (text ?? '').replace(/[\r\n|]+/g, ' ').trim().slice(0, maxLen);
}

function isYesNoNa(v?: string): v is YesNoNa {
  return v === 'YES' || v === 'NO' || v === 'NA';
}

function isYesNo(v?: string): v is YesNo {
  return v === 'YES' || v === 'NO';
}

export function serializeClosingRemarks(data: ClosingVerificationData): string {
  const cleanNotes = sanitizePart(data.notes, 220);

  if (data.noWorkDone) {
    const base = '[NO WORK DONE] Power not restored.';
    const combined = cleanNotes ? `${base} Note: ${cleanNotes}` : base;
    return combined.slice(0, FIELD_LIMITS.closingRemarksMax);
  }

  const parts: string[] = [
    `StartBtn:${data.pressedStartButton ?? 'NA'}`,
    `FieldInsp:${data.fieldInspectionDone ?? 'NA'}`,
    `FirstAid:${data.readPermitFirstAid ?? 'NO'}`,
    `TransitLOTO:${data.transitLotoRequired ?? 'NO'}`,
  ];

  if (data.transitLotoRequired === 'YES') {
    const lock = sanitizePart(data.transitLotoLockNo, 32).replace(/[(),]/g, ' ');
    const by = sanitizePart(data.transitLotoAppliedBy, 36).replace(/[(),]/g, ' ');
    const eq = sanitizePart(data.equipmentLotoLockNo, 32).replace(/[(),]/g, ' ');
    if (lock) parts.push(`TLock:${lock}`);
    if (by) parts.push(`TBy:${by}`);
    if (eq) parts.push(`EqLock:${eq}`);
  }

  parts.push(`LotoRestored:${data.lotoRestored ?? 'NO'}`);
  parts.push(`CriticalChecks:${data.criticalChecksDone ?? 'NO'}`);

  const prefix = `[CLOSURE_CHECKS] ${parts.join(' | ')}`;
  if (!cleanNotes) {
    return prefix.slice(0, FIELD_LIMITS.closingRemarksMax);
  }
  const available = Math.max(0, FIELD_LIMITS.closingRemarksMax - prefix.length - 9);
  const finalNote = available > 0 ? cleanNotes.slice(0, available) : '';
  return finalNote ? `${prefix} | Note: ${finalNote}` : prefix.slice(0, FIELD_LIMITS.closingRemarksMax);
}

export function parseClosingRemarks(raw?: string): ParsedClosingRemarks | null {
  const text = (raw ?? '').trim();
  if (!text) return null;

  if (text.startsWith('[NO WORK DONE]')) {
    const noteIdx = text.indexOf('Note:');
    const notes = noteIdx >= 0 ? text.slice(noteIdx + 5).trim() : '';
    return {
      isStructured: true,
      noWorkDone: true,
      notes,
    };
  }

  if (text.startsWith('[CLOSURE_CHECKS]')) {
    const body = text.slice('[CLOSURE_CHECKS]'.length).trim();
    const segments = body.split('|').map((s) => s.trim());
    const map: Record<string, string> = {};
    let notes = '';

    for (const seg of segments) {
      if (seg.startsWith('Note:')) {
        notes = seg.slice(5).trim();
        continue;
      }
      const colonIdx = seg.indexOf(':');
      if (colonIdx > 0) {
        const key = seg.slice(0, colonIdx).trim();
        const val = seg.slice(colonIdx + 1).trim();
        map[key] = val;
      }
    }

    return {
      isStructured: true,
      noWorkDone: false,
      pressedStartButton: isYesNoNa(map.StartBtn) ? map.StartBtn : undefined,
      fieldInspectionDone: isYesNoNa(map.FieldInsp) ? map.FieldInsp : undefined,
      readPermitFirstAid: isYesNo(map.FirstAid) ? map.FirstAid : undefined,
      transitLotoRequired: isYesNo(map.TransitLOTO) ? map.TransitLOTO : undefined,
      transitLotoLockNo: map.TLock || undefined,
      transitLotoAppliedBy: map.TBy || undefined,
      equipmentLotoLockNo: map.EqLock || undefined,
      lotoRestored: isYesNo(map.LotoRestored) ? map.LotoRestored : undefined,
      criticalChecksDone: isYesNo(map.CriticalChecks) ? map.CriticalChecks : undefined,
      notes,
    };
  }

  return {
    isStructured: false,
    noWorkDone: false,
    notes: text,
  };
}
