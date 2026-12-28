import type {
  ConfinedPermitFormData,
  GeneralPermitFormData,
  HeightPermitFormData,
  HotPermitFormData,
  PermitType,
  PreparedPhoto,
  ShiftCode,
} from '@/src/types/ptw';

const DRAFT_STORAGE_KEY = 'britannia_ptw_draft_v1';

export interface PermitDraftData {
  permitType: PermitType;
  dateKey: string;
  shift: ShiftCode;
  durationHours: number;
  selectedDepartment: string;
  selectedSubArea: string;
  machineNumber: string;
  workDescription: string;
  issuerName: string;
  issuerEmail?: string;
  issuingDepartment?: string;
  receiverName: string;
  receiverContractor?: string;
  customContractor?: string;
  receiverMobile?: string;
  approverMobile?: string;
  checkedPpe: Record<string, boolean>;
  customPpeItems: { label: string; checked: boolean }[];
  checkedPrecautions: Record<string, boolean>;
  customPrecautions: { label: string; checked: boolean }[];
  fireWatchName?: string;
  lotoPhoto: PreparedPhoto | null;
  areaPhoto: PreparedPhoto | null;
  issuerSignature?: PreparedPhoto | null;
  receiverSignature?: PreparedPhoto | null;
  isolatorSignature?: PreparedPhoto | null;
  generalForm?: GeneralPermitFormData;
  heightForm?: HeightPermitFormData;
  hotForm?: HotPermitFormData;
  confinedForm?: ConfinedPermitFormData;
  savedAt: string;
}

export function savePermitDraft(
  draft: Omit<PermitDraftData, 'savedAt'>,
): { ok: boolean; photosSkipped?: boolean; savedAt: string } {
  const savedAt = new Date().toISOString();
  const payload: PermitDraftData = { ...draft, savedAt };

  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt };
  } catch {
    // Fallback if compressed photos push past browser localStorage quota
    try {
      const textOnlyPayload: PermitDraftData = {
        ...payload,
        lotoPhoto: null,
        areaPhoto: null,
        issuerSignature: null,
        receiverSignature: null,
        isolatorSignature: null,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(textOnlyPayload));
      return { ok: true, photosSkipped: true, savedAt };
    } catch {
      return { ok: false, savedAt };
    }
  }
}

export function loadPermitDraft(): PermitDraftData | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PermitDraftData;
    if (!parsed || typeof parsed !== 'object' || !parsed.savedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPermitDraft(): void {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function formatDraftTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'recently';
    return date.toLocaleString(undefined, {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'recently';
  }
}
