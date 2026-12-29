import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  FIELD_LIMITS,
  PERMIT_TYPES,
  SAMPLE_IMAGES,
  formatPermitNumber,
  getApproverRoleForShift,
  getCurrentShift,
  getLocalDateKey,
} from '@/src/constants/ptw';
import { db, handleFirestoreError } from '@/src/lib/firebase';
import { isValidBritanniaId, normalizeBritanniaId } from '@/src/lib/britId';
import { isValidPhoneNumber, sanitizePhoneInput } from '@/src/lib/smsUtils';

const OPEN_ACCESS_UID = 'open_access';
import {
  ApprovalStatus,
  EffectiveStatus,
  OperationType,
  PermitStatus,
  PermitType,
  ShiftCode,
  type ApproverRole,
  type ConfinedPermitFormData,
  type EvidencePhotoDoc,
  type GeneralPermitFormData,
  type HeightPermitFormData,
  type HotPermitFormData,
  type PermitRecord,
  type PreparedPhoto,
} from '@/src/types/ptw';

function sanitizeRecordMap(input?: Record<string, string>): Record<string, string> {
  if (!input) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === 'YES' || v === 'NO' || v === 'NA') {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeGeneralForm(raw: GeneralPermitFormData, hasIsolatorSig: boolean): GeneralPermitFormData {
  const ei = raw.energyIsolation ?? {};
  const fs = raw.foodSafety ?? {};
  const pi = raw.postIsolation ?? {};
  const workers = (raw.workingPersons ?? []).map((w) => w.trim().slice(0, 80)).filter(Boolean).slice(0, 4);

  return {
    docId: (raw.docId || 'BRIT/LKO/EHS/LEVEL 4 F-43').slice(0, 60),
    infoToConcernedDept: raw.infoToConcernedDept === 'NO' ? 'NO' : 'YES',
    workingPersons: workers,
    energyIsolation: {
      normalSupply: ei.normalSupply ?? 'NA',
      backupSupply: ei.backupSupply ?? 'NA',
      electricalLockNo: (ei.electricalLockNo ?? '').trim().slice(0, 60),
      breakdownType: (ei.breakdownType ?? '').trim().slice(0, 200),
      processIsolated: ei.processIsolated ?? 'NA',
      processLockNo: (ei.processLockNo ?? '').trim().slice(0, 60),
      redDangerTags: ei.redDangerTags ?? 'NA',
      areaCleaned: ei.areaCleaned ?? 'NA',
      adjoiningHazardous: ei.adjoiningHazardous ?? 'NA',
      sparkToolsAllowed: ei.sparkToolsAllowed ?? 'NA',
      others: (ei.others ?? '').trim().slice(0, 200),
      isolatorName: (ei.isolatorName ?? '').trim().slice(0, 80),
      ensuredIsolated: ei.ensuredIsolated === 'NO' ? 'NO' : 'YES',
      hasIsolatorSig,
    },
    lineBreaking: sanitizeRecordMap(raw.lineBreaking) as GeneralPermitFormData['lineBreaking'],
    excavation: sanitizeRecordMap(raw.excavation) as GeneralPermitFormData['excavation'],
    materialMovement: sanitizeRecordMap(raw.materialMovement) as GeneralPermitFormData['materialMovement'],
    foodSafety: {
      ingredientsNearby: fs.ingredientsNearby === 'YES' ? 'YES' : 'NO',
      areaCovered: fs.areaCovered ?? 'NA',
      tarpaulinClean: fs.tarpaulinClean ?? 'NA',
      crossContamination: fs.crossContamination ?? 'NA',
    },
    postIsolation: {
      pressedStartButton: pi.pressedStartButton ?? 'NA',
      fieldInspectionDone: pi.fieldInspectionDone ?? 'NA',
      ...(pi.readPermitFirstAid ? { readPermitFirstAid: pi.readPermitFirstAid } : {}),
      transitLotoRequired: pi.transitLotoRequired === 'YES' ? 'YES' : 'NO',
      transitLotoLockNo: (pi.transitLotoLockNo ?? '').trim().slice(0, 50),
      transitLotoAppliedBy: (pi.transitLotoAppliedBy ?? '').trim().slice(0, 80),
      equipmentLotoLockNo: (pi.equipmentLotoLockNo ?? '').trim().slice(0, 50),
      ...(pi.lotoRestored ? { lotoRestored: pi.lotoRestored } : {}),
      ...(pi.criticalChecksDone ? { criticalChecksDone: pi.criticalChecksDone } : {}),
    },
  };
}

function sanitizeHeightForm(raw: HeightPermitFormData, hasIsolatorSig: boolean): HeightPermitFormData {
  const ei = raw.energyIsolation ?? {};
  const fs = raw.foodSafety ?? {};
  const pi = raw.postIsolation ?? {};
  const jsa = raw.jsa ?? {};
  const acc = raw.accessEquipment ?? {};
  const workers = (raw.workingPersons ?? []).map((w) => w.trim().slice(0, 80)).filter(Boolean).slice(0, 6);

  return {
    docId: (raw.docId || 'BRIT/LKO/EHS/LEVEL 4 F-43').slice(0, 60),
    infoToConcernedDept: raw.infoToConcernedDept === 'NO' ? 'NO' : 'YES',
    jobExecutionIncharge: (raw.jobExecutionIncharge ?? '').trim().slice(0, 80),
    workingPersons: workers,
    energyIsolation: {
      normalSupply: ei.normalSupply ?? 'NA',
      backupSupply: ei.backupSupply ?? 'NA',
      electricalLockNo: (ei.electricalLockNo ?? '').trim().slice(0, 60),
      breakdownType: (ei.breakdownType ?? '').trim().slice(0, 200),
      processIsolated: ei.processIsolated ?? 'NA',
      processLockNo: (ei.processLockNo ?? '').trim().slice(0, 60),
      redDangerTags: ei.redDangerTags ?? 'NA',
      areaCleaned: ei.areaCleaned ?? 'NA',
      adjoiningHazardous: ei.adjoiningHazardous ?? 'NA',
      sparkToolsAllowed: ei.sparkToolsAllowed ?? 'NA',
      others: (ei.others ?? '').trim().slice(0, 200),
      isolatorName: (ei.isolatorName ?? '').trim().slice(0, 80),
      ensuredIsolated: ei.ensuredIsolated === 'NO' ? 'NO' : 'YES',
      hasIsolatorSig,
    },
    hazards: sanitizeRecordMap(raw.hazards) as HeightPermitFormData['hazards'],
    otherHazards: (raw.otherHazards ?? '').trim().slice(0, 200),
    ppeOthersCol1: (raw.ppeOthersCol1 ?? '').trim().slice(0, 100),
    ppeOthersCol2: (raw.ppeOthersCol2 ?? '').trim().slice(0, 100),
    ppeOthersCol3: (raw.ppeOthersCol3 ?? '').trim().slice(0, 100),
    jsa: {
      conducted: jsa.conducted === 'NO' ? 'NO' : 'YES',
      trainingGiven: jsa.trainingGiven === 'NO' ? 'NO' : 'YES',
    },
    accessEquipment: {
      ladder: acc.ladder === 'YES' ? 'YES' : 'NO',
      scaffolding: acc.scaffolding === 'YES' ? 'YES' : 'NO',
      liftingEquipments: acc.liftingEquipments === 'YES' ? 'YES' : 'NO',
      others: (acc.others ?? '').trim().slice(0, 120),
    },
    ladderChecks: sanitizeRecordMap(raw.ladderChecks) as HeightPermitFormData['ladderChecks'],
    scaffoldErectedBy: (raw.scaffoldErectedBy ?? '').trim().slice(0, 80),
    scaffoldChecks: sanitizeRecordMap(raw.scaffoldChecks) as HeightPermitFormData['scaffoldChecks'],
    liftingNotes: (raw.liftingNotes ?? '').trim().slice(0, 200),
    loneWorkingEnsured: raw.loneWorkingEnsured === 'NO' ? 'NO' : 'YES',
    foodSafety: {
      ingredientsNearby: fs.ingredientsNearby === 'YES' ? 'YES' : 'NO',
      areaCovered: fs.areaCovered ?? 'NA',
      tarpaulinClean: fs.tarpaulinClean ?? 'NA',
      crossContamination: fs.crossContamination ?? 'NA',
    },
    postIsolation: {
      pressedStartButton: pi.pressedStartButton ?? 'NA',
      electricallyMechanicallyIsolated: pi.electricallyMechanicallyIsolated ?? 'NA',
      fieldInspectionDone: pi.fieldInspectionDone ?? 'NA',
      ...(pi.understoodWorkAndRisk ? { understoodWorkAndRisk: pi.understoodWorkAndRisk } : {}),
      transitLotoRequired: pi.transitLotoRequired === 'YES' ? 'YES' : 'NO',
      transitLotoLockNo: (pi.transitLotoLockNo ?? '').trim().slice(0, 50),
      transitLotoAppliedBy: (pi.transitLotoAppliedBy ?? '').trim().slice(0, 80),
      transitLotoDateTime: (pi.transitLotoDateTime ?? '').trim().slice(0, 50),
      equipmentLotoLockNo: (pi.equipmentLotoLockNo ?? '').trim().slice(0, 50),
      equipmentLotoRemovedBy: (pi.equipmentLotoRemovedBy ?? '').trim().slice(0, 80),
      equipmentLotoDateTime: (pi.equipmentLotoDateTime ?? '').trim().slice(0, 50),
      lotoRestored: pi.lotoRestored ?? 'NA',
      ...(pi.criticalChecksDone ? { criticalChecksDone: pi.criticalChecksDone } : {}),
      handedOverBy: (pi.handedOverBy ?? '').trim().slice(0, 80),
      closedBy: (pi.closedBy ?? '').trim().slice(0, 80),
    },
    termsAcceptedIndices: Array.from(
      new Set(
        (raw.termsAcceptedIndices ?? []).filter(
          (n): n is number => Number.isInteger(n) && n >= 0 && n < 20,
        ),
      ),
    ).sort((a, b) => a - b),
  };
}

function sanitizeHotForm(raw: HotPermitFormData, hasIsolatorSig: boolean): HotPermitFormData {
  const pf = raw.preFlame ?? {};
  const ei = raw.energyIsolation ?? {};
  const fs = raw.foodSafety ?? {};
  const pi = raw.postIsolation ?? {};
  const workers = (raw.workingPersons ?? []).map((w) => w.trim().slice(0, 80)).filter(Boolean).slice(0, 4);
  const flames = (raw.flameTypes ?? []).map((f) => f.trim().slice(0, 40)).filter(Boolean).slice(0, 6);

  return {
    docId: (raw.docId || 'BRIT/LKO/EHS/LEVEL 4 F-43').slice(0, 60),
    infoToConcernedDept: raw.infoToConcernedDept === 'NO' ? 'NO' : 'YES',
    workingPersons: workers,
    jobWithoutFlame: raw.jobWithoutFlame === 'YES' ? 'YES' : 'NO',
    flameTypes: flames,
    otherFlameDetail: (raw.otherFlameDetail ?? '').trim().slice(0, 120),
    preFlame: {
      containsFlammable: pf.containsFlammable ?? 'NO',
      flammableMaterial: (pf.flammableMaterial ?? '').trim().slice(0, 120),
      lineIsolatedBlind: pf.lineIsolatedBlind ?? 'NA',
      cleanOpenDrains: pf.cleanOpenDrains ?? 'NA',
      cleanExhaustVents: pf.cleanExhaustVents ?? 'NA',
      cleanSurroundingArea: pf.cleanSurroundingArea ?? 'NA',
      provisionsMade: (pf.provisionsMade ?? '').trim().slice(0, 200),
      windDirectionConsidered: pf.windDirectionConsidered === 'NO' ? 'NO' : 'YES',
      lelValue: (pf.lelValue ?? '').trim().slice(0, 20),
      uelValue: (pf.uelValue ?? '').trim().slice(0, 20),
      wf_water_hose: pf.wf_water_hose ?? 'NA',
      wf_extinguisher: pf.wf_extinguisher ?? 'NA',
      wf_drains_protected: pf.wf_drains_protected ?? 'NA',
      wf_cabling_protected: pf.wf_cabling_protected ?? 'NA',
      wf_structure_protected: pf.wf_structure_protected ?? 'NA',
      wf_isolation_required: pf.wf_isolation_required ?? 'NA',
    },
    energyIsolation: {
      normalSupply: ei.normalSupply ?? 'NA',
      backupSupply: ei.backupSupply ?? 'NA',
      lockNo: (ei.lockNo ?? '').trim().slice(0, 60),
      breakdownType: (ei.breakdownType ?? '').trim().slice(0, 200),
      processIsolated: ei.processIsolated ?? 'NA',
      redDangerTags: ei.redDangerTags ?? 'NA',
      adjoiningHazardous: ei.adjoiningHazardous ?? 'NA',
      others: (ei.others ?? '').trim().slice(0, 200),
      isolatorName: (ei.isolatorName ?? '').trim().slice(0, 80),
      ensuredIsolated: ei.ensuredIsolated === 'NO' ? 'NO' : 'YES',
      hasIsolatorSig,
      itemFreeOfFlammable: ei.itemFreeOfFlammable ?? 'NA',
      surroundingProtected: ei.surroundingProtected === 'NO' ? 'NO' : 'YES',
      fireWatcherName: (ei.fireWatcherName ?? '').trim().slice(0, 80),
    },
    ppeOthersCol1: (raw.ppeOthersCol1 ?? '').trim().slice(0, 100),
    ppeOthersCol2: (raw.ppeOthersCol2 ?? '').trim().slice(0, 100),
    ppeOthersCol3: (raw.ppeOthersCol3 ?? '').trim().slice(0, 100),
    ppeOthersCol4: (raw.ppeOthersCol4 ?? '').trim().slice(0, 100),
    ppeOthersCol5: (raw.ppeOthersCol5 ?? '').trim().slice(0, 100),
    foodSafety: {
      ingredientsNearby: fs.ingredientsNearby === 'YES' ? 'YES' : 'NO',
      areaCovered: fs.areaCovered ?? 'NA',
      tarpaulinClean: fs.tarpaulinClean ?? 'NA',
      crossContamination: fs.crossContamination ?? 'NA',
    },
    postIsolation: {
      transitLotoRequired: pi.transitLotoRequired === 'YES' ? 'YES' : 'NO',
      transitLotoLockNo: (pi.transitLotoLockNo ?? '').trim().slice(0, 50),
      transitLotoAppliedBy: (pi.transitLotoAppliedBy ?? '').trim().slice(0, 80),
      transitLotoDateTime: (pi.transitLotoDateTime ?? '').trim().slice(0, 50),
      equipmentLotoLockNo: (pi.equipmentLotoLockNo ?? '').trim().slice(0, 50),
      equipmentLotoRemovedBy: (pi.equipmentLotoRemovedBy ?? '').trim().slice(0, 80),
      equipmentLotoDateTime: (pi.equipmentLotoDateTime ?? '').trim().slice(0, 50),
      lotoRestored: pi.lotoRestored ?? 'NA',
      ...(pi.criticalChecksDone ? { criticalChecksDone: pi.criticalChecksDone } : {}),
      handedBackBy: (pi.handedBackBy ?? '').trim().slice(0, 80),
      closedBy: (pi.closedBy ?? '').trim().slice(0, 80),
    },
  };
}

function sanitizeConfinedForm(raw: ConfinedPermitFormData, hasIsolatorSig: boolean): ConfinedPermitFormData {
  const iso = raw.isolation ?? {};
  const chk = raw.checks ?? {};
  const gas = raw.gasTest ?? {};
  const hb = raw.handBack ?? {};
  const workers = (raw.workingPersons ?? []).map((w) => w.trim().slice(0, 80)).filter(Boolean).slice(0, 4);
  const logRows = (raw.entryExitLog ?? [])
    .map((r) => ({
      name: (r.name ?? '').trim().slice(0, 60),
      entryTime: (r.entryTime ?? '').trim().slice(0, 20),
      exitTime: (r.exitTime ?? '').trim().slice(0, 20),
      turnNo: (r.turnNo ?? '').trim().slice(0, 15),
      workingCondition: (r.workingCondition ?? '').trim().slice(0, 60),
    }))
    .filter((r) => r.name.length > 0)
    .slice(0, 15);

  return {
    docId: (raw.docId || 'BRIT/EHS/LEVEL III / OCP-33').slice(0, 60),
    plantOperating: raw.plantOperating === 'YES' ? 'YES' : 'NO',
    confinedSpaceDesc: (raw.confinedSpaceDesc ?? '').trim().slice(0, 200),
    isolation: {
      elecNormalSupply: iso.elecNormalSupply ?? 'NA',
      elecBackupSupply: iso.elecBackupSupply ?? 'NA',
      elecFusesPulled: iso.elecFusesPulled ?? 'NA',
      elecLockTagNo: (iso.elecLockTagNo ?? '').trim().slice(0, 60),
      breakdownType: (iso.breakdownType ?? '').trim().slice(0, 200),
      mechBeltsRemoved: iso.mechBeltsRemoved ?? 'NA',
      mechCouplingDisengaged: iso.mechCouplingDisengaged ?? 'NA',
      mechOther: iso.mechOther ?? 'NA',
      mechOtherDetail: (iso.mechOtherDetail ?? '').trim().slice(0, 120),
      mechLockTagNo: (iso.mechLockTagNo ?? '').trim().slice(0, 60),
      immobRotatingPart: iso.immobRotatingPart ?? 'NA',
      immobPotentialRoll: iso.immobPotentialRoll ?? 'NA',
      immobOther: iso.immobOther ?? 'NA',
      procLineBlind: iso.procLineBlind ?? 'NA',
      procBlindsCount: (iso.procBlindsCount ?? '').trim().slice(0, 60),
      procBrokenSpread: iso.procBrokenSpread ?? 'NA',
      procDoubleBlockBleed: iso.procDoubleBlockBleed ?? 'NA',
      procOrificeStipulated: iso.procOrificeStipulated ?? 'NA',
      procLotoLocksTags: iso.procLotoLocksTags ?? 'NA',
      procLotoDetails: (iso.procLotoDetails ?? '').trim().slice(0, 140),
      isolatorName: (iso.isolatorName ?? '').trim().slice(0, 80),
      hasIsolatorSig,
    },
    checks: {
      washedPurgedFreeOfToxic: chk.washedPurgedFreeOfToxic ?? 'NA',
      residualMaterialsRemoved: chk.residualMaterialsRemoved ?? 'NA',
      lowVoltageLighting24V: chk.lowVoltageLighting24V ?? 'NA',
      manholeWatchAssigned: chk.manholeWatchAssigned ?? 'NA',
      manholeWatchName: (chk.manholeWatchName ?? raw.holeWatcherName ?? '').trim().slice(0, 80),
      surroundingConditionsSafe: chk.surroundingConditionsSafe ?? 'NA',
    },
    gasTest: {
      combustiblesLel: (gas.combustiblesLel ?? '').trim().slice(0, 25),
      combustiblesSafe: gas.combustiblesSafe ?? 'NA',
      toxicLevel: (gas.toxicLevel ?? '').trim().slice(0, 40),
      toxicSafe: gas.toxicSafe ?? 'NA',
      oxygenPct: (gas.oxygenPct ?? '').trim().slice(0, 25),
      oxygenSafe: gas.oxygenSafe ?? 'NA',
    },
    rescuePlanAttached: raw.rescuePlanAttached === 'NO' ? 'NO' : 'YES',
    rescuePlanUnderstood: raw.rescuePlanUnderstood === 'NO' ? 'NO' : 'YES',
    availableFrom: (raw.availableFrom ?? '').trim().slice(0, 30),
    availableUpTo: (raw.availableUpTo ?? '').trim().slice(0, 30),
    workingPersons: workers,
    holeWatcherName: (raw.holeWatcherName ?? chk.manholeWatchName ?? '').trim().slice(0, 80),
    entryExitLog: logRows,
    handBack: {
      handedOverBy: (hb.handedOverBy ?? '').trim().slice(0, 80),
      cancelledBy: (hb.cancelledBy ?? '').trim().slice(0, 80),
    },
  };
}

export interface CreatePermitInput {
  permitType: PermitType;
  dateKey: string;
  shift: ShiftCode;
  locationArea: string;
  machineNumber: string;
  workDescription: string;
  issuerName: string;
  issuerEmail: string;
  issuingDepartment?: string;
  receiverName: string;
  receiverContractor?: string;
  receiverMobile?: string;
  approverMobile?: string;
  ppeCheckedIds: string[];
  customPpeItems?: string[];
  precautionsCheckedIds?: string[];
  customPrecautions?: string[];
  fireWatchName?: string;
  durationHours: number;
  lotoPhoto: PreparedPhoto;
  areaPhoto: PreparedPhoto;
  issuerSignature?: PreparedPhoto | null;
  receiverSignature?: PreparedPhoto | null;
  isolatorSignature?: PreparedPhoto | null;
  generalForm?: GeneralPermitFormData;
  heightForm?: HeightPermitFormData;
  hotForm?: HotPermitFormData;
  confinedForm?: ConfinedPermitFormData;
}

export function getEffectiveStatus(permit: PermitRecord, nowMs: number = Date.now()): EffectiveStatus {
  if (permit.status === PermitStatus.CLOSED) {
    return EffectiveStatus.CLOSED;
  }
  const expiresMs = permit.expiresAt?.toMillis() ?? null;
  if (expiresMs !== null) {
    if (nowMs > expiresMs) return EffectiveStatus.EXPIRED;
    const remainingMs = expiresMs - nowMs;
    if (remainingMs <= 60 * 60 * 1000) return EffectiveStatus.EXPIRING;
  }
  return EffectiveStatus.ACTIVE;
}

export function formatTimestamp(ts: Timestamp | null | undefined, includeDate = true): string {
  if (!ts) return 'Just now';
  const date = ts.toDate();
  if (includeDate) {
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function previewNextPermitNumber(year: number = new Date().getFullYear()): Promise<string> {
  const counterPath = `counters/permits_${year}`;
  try {
    const snap = await getDoc(doc(db, 'counters', `permits_${year}`));
    if (!snap.exists()) {
      return formatPermitNumber(year, 1);
    }
    const seq = Number(snap.data()?.seq ?? 0);
    return formatPermitNumber(year, seq + 1);
  } catch {
    // Non-fatal fallback for preview only
    return formatPermitNumber(year, 1);
  }
}

export function sortPermitsNewestFirst(items: PermitRecord[]): PermitRecord[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis() ?? a.issuedAt?.toMillis() ?? 0;
    const bMs = b.createdAt?.toMillis() ?? b.issuedAt?.toMillis() ?? 0;
    return bMs - aMs || b.permitNumber.localeCompare(a.permitNumber);
  });
}

export function mapPermitDoc(id: string, data: Record<string, unknown>): PermitRecord {
  return {
    id,
    permitNumber: String(data.permitNumber ?? id),
    permitType: (data.permitType as PermitType) ?? PermitType.GENERAL_WORK,
    status: (data.status as PermitStatus) ?? PermitStatus.ACTIVE,
    isPublic: Boolean(data.isPublic ?? true),
    dateKey: String(data.dateKey ?? ''),
    shift: (data.shift as ShiftCode) ?? ShiftCode.A,
    locationArea: String(data.locationArea ?? ''),
    machineNumber: String(data.machineNumber ?? ''),
    workDescription: String(data.workDescription ?? ''),
    issuerName: String(data.issuerName ?? ''),
    issuerEmail: data.issuerEmail ? String(data.issuerEmail) : '',
    issuingDepartment: data.issuingDepartment ? String(data.issuingDepartment) : '',
    receiverName: String(data.receiverName ?? ''),
    receiverContractor: data.receiverContractor ? String(data.receiverContractor) : '',
    ppeCheckedIds: Array.isArray(data.ppeCheckedIds) ? data.ppeCheckedIds.map(String) : [],
    customPpeItems: Array.isArray(data.customPpeItems) ? data.customPpeItems.map(String) : [],
    ppeTotalCount: Number(data.ppeTotalCount ?? 0),
    precautionsCheckedIds: Array.isArray(data.precautionsCheckedIds) ? data.precautionsCheckedIds.map(String) : [],
    customPrecautions: Array.isArray(data.customPrecautions) ? data.customPrecautions.map(String) : [],
    fireWatchName: data.fireWatchName ? String(data.fireWatchName) : '',
    hasLotoPhoto: Boolean(data.hasLotoPhoto),
    hasAreaPhoto: Boolean(data.hasAreaPhoto),
    hasIssuerSig: Boolean(data.hasIssuerSig),
    hasReceiverSig: Boolean(data.hasReceiverSig),
    hasIsolatorSig: Boolean(data.hasIsolatorSig),
    generalForm: data.generalForm ? (data.generalForm as GeneralPermitFormData) : undefined,
    heightForm: data.heightForm ? (data.heightForm as HeightPermitFormData) : undefined,
    hotForm: data.hotForm ? (data.hotForm as HotPermitFormData) : undefined,
    confinedForm: data.confinedForm ? (data.confinedForm as ConfinedPermitFormData) : undefined,
    lotoRef: String(data.lotoRef ?? 'evidence/loto'),
    areaRef: String(data.areaRef ?? 'evidence/area'),
    issuedAt: (data.issuedAt as Timestamp | null) ?? null,
    expiresAt: (data.expiresAt as Timestamp | null) ?? null,
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
    createdByUid: String(data.createdByUid ?? ''),
    closedAt: (data.closedAt as Timestamp | null) ?? null,
    closedByUid: data.closedByUid ? String(data.closedByUid) : undefined,
    closedByName: data.closedByName ? String(data.closedByName) : undefined,
    closingRemarks: data.closingRemarks ? String(data.closingRemarks) : undefined,
    approvalStatus: data.approvalStatus
      ? (data.approvalStatus as ApprovalStatus)
      : undefined,
    approverRole: data.approverRole
      ? (data.approverRole as ApproverRole)
      : undefined,
    approvedAt: (data.approvedAt as Timestamp | null) ?? null,
    approvedByUid: data.approvedByUid ? String(data.approvedByUid) : undefined,
    approvedByName: data.approvedByName ? String(data.approvedByName) : undefined,
    approvalRemarks: data.approvalRemarks ? String(data.approvalRemarks) : undefined,
  };
}

export async function createPermit(input: CreatePermitInput): Promise<string> {
  const config = PERMIT_TYPES[input.permitType];
  const expectedPpeIds = config.ppeItems.map((i) => i.id);
  const sanitizedPpe = expectedPpeIds.filter((id) => input.ppeCheckedIds.includes(id));
  const sanitizedCustomPpe = (input.customPpeItems ?? [])
    .map((item) => item.trim().slice(0, 60))
    .filter((item) => item.length > 0)
    .slice(0, 10);

  const expectedPrecautionIds = config.precautions.map((i) => i.id);
  const sanitizedPrecautions = expectedPrecautionIds.filter((id) =>
    (input.precautionsCheckedIds ?? []).includes(id),
  );
  const sanitizedCustomPrecautions = (input.customPrecautions ?? [])
    .map((item) => item.trim().slice(0, 100))
    .filter((item) => item.length > 0)
    .slice(0, 10);
  const fireWatchName = sanitizedPrecautions.includes('ht_fire_watch')
    ? (input.fireWatchName ?? '').trim().slice(0, 100)
    : '';

  const locationArea = input.locationArea.trim().slice(0, FIELD_LIMITS.locationAreaMax);
  const machineNumber = input.machineNumber.trim().slice(0, FIELD_LIMITS.machineNumberMax);
  const workDescription = input.workDescription.trim().slice(0, FIELD_LIMITS.workDescriptionMax);
  const issuerName = input.issuerName.trim().slice(0, FIELD_LIMITS.personNameMax);
  const issuerEmail = normalizeBritanniaId(input.issuerEmail ?? '');
  const issuingDepartment = (input.issuingDepartment ?? '').trim();
  const receiverName = input.receiverName.trim().slice(0, FIELD_LIMITS.personNameMax);
  const receiverContractor = (input.receiverContractor ?? '').trim().slice(0, FIELD_LIMITS.personNameMax);
  const receiverMobile = sanitizePhoneInput(input.receiverMobile ?? '').trim();
  const approverMobile = sanitizePhoneInput(input.approverMobile ?? '').trim();
  const approverRole = getApproverRoleForShift(input.shift);

  if (locationArea.length < FIELD_LIMITS.locationAreaMin) {
    throw new Error('Please specify a valid Location / Area.');
  }
  if (machineNumber.length < FIELD_LIMITS.machineNumberMin) {
    throw new Error('Machine Number / Equipment ID is mandatory.');
  }
  if (workDescription.length < FIELD_LIMITS.workDescriptionMin) {
    throw new Error('Please enter a short work description (at least 5 characters).');
  }
  if (issuerName.length < FIELD_LIMITS.personNameMin || receiverName.length < FIELD_LIMITS.personNameMin) {
    throw new Error('Issuer and Receiver names are required.');
  }
  if (!isValidBritanniaId(issuerEmail)) {
    throw new Error('This email ID is not authorized to operate the Britannia PTW app.');
  }

  const year = new Date().getFullYear();
  const counterRef = doc(db, 'counters', `permits_${year}`);
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + input.durationHours * 60 * 60 * 1000));

  try {
    const permitNumber = await runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const nextSeq = counterSnap.exists() ? Number(counterSnap.data()?.seq ?? 0) + 1 : 1;
      const generatedNumber = formatPermitNumber(year, nextSeq);

      const permitRef = doc(db, 'permits', generatedNumber);
      const lotoDocRef = doc(db, 'permits', generatedNumber, 'evidence', 'loto');
      const areaDocRef = doc(db, 'permits', generatedNumber, 'evidence', 'area');
      const hasIssuerSig = Boolean(input.issuerSignature?.dataUrl);
      const hasReceiverSig = Boolean(input.receiverSignature?.dataUrl);
      const hasIsolatorSig = Boolean(input.isolatorSignature?.dataUrl);

      const lotoRefValue = input.lotoPhoto.dataUrl.startsWith('/src/assets/images/')
        ? input.lotoPhoto.dataUrl.slice(0, 200)
        : 'evidence/loto';
      const areaRefValue = input.areaPhoto.dataUrl.startsWith('/src/assets/images/')
        ? input.areaPhoto.dataUrl.slice(0, 200)
        : 'evidence/area';

      if (counterSnap.exists()) {
        tx.update(counterRef, {
          seq: nextSeq,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(counterRef, {
          year,
          seq: nextSeq,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(permitRef, {
        permitNumber: generatedNumber,
        permitType: input.permitType,
        status: PermitStatus.ACTIVE,
        isPublic: true,
        dateKey: input.dateKey,
        shift: input.shift,
        locationArea,
        machineNumber,
        workDescription,
        issuerName,
        issuerEmail,
        issuingDepartment,
        receiverName,
        receiverContractor,
        ppeCheckedIds: sanitizedPpe,
        customPpeItems: sanitizedCustomPpe,
        ppeTotalCount: expectedPpeIds.length,
        precautionsCheckedIds: sanitizedPrecautions,
        customPrecautions: sanitizedCustomPrecautions,
        fireWatchName,
        hasLotoPhoto: true,
        hasAreaPhoto: true,
        hasIssuerSig,
        hasReceiverSig,
        hasIsolatorSig,
        ...(input.permitType === PermitType.GENERAL_WORK && input.generalForm
          ? { generalForm: sanitizeGeneralForm(input.generalForm, hasIsolatorSig) }
          : {}),
        ...(input.permitType === PermitType.HEIGHT_WORK && input.heightForm
          ? { heightForm: sanitizeHeightForm(input.heightForm, hasIsolatorSig) }
          : {}),
        ...(input.permitType === PermitType.HOT_WORK && input.hotForm
          ? { hotForm: sanitizeHotForm(input.hotForm, hasIsolatorSig) }
          : {}),
        ...(input.permitType === PermitType.CONFINED_SPACE && input.confinedForm
          ? { confinedForm: sanitizeConfinedForm(input.confinedForm, hasIsolatorSig) }
          : {}),
        lotoRef: lotoRefValue,
        areaRef: areaRefValue,
        issuedAt: serverTimestamp(),
        expiresAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdByUid: OPEN_ACCESS_UID,
        approvalStatus: ApprovalStatus.PENDING,
        approverRole,
      });

      tx.set(lotoDocRef, {
        permitId: generatedNumber,
        photoType: 'loto',
        dataUrl: input.lotoPhoto.dataUrl,
        fileName: input.lotoPhoto.fileName.slice(0, 120),
        sizeBytes: Math.max(0, Math.min(FIELD_LIMITS.evidenceMaxBytes, Math.round(input.lotoPhoto.sizeBytes))),
        capturedAt: serverTimestamp(),
        uploadedByUid: OPEN_ACCESS_UID,
      });

      tx.set(areaDocRef, {
        permitId: generatedNumber,
        photoType: 'area',
        dataUrl: input.areaPhoto.dataUrl,
        fileName: input.areaPhoto.fileName.slice(0, 120),
        sizeBytes: Math.max(0, Math.min(FIELD_LIMITS.evidenceMaxBytes, Math.round(input.areaPhoto.sizeBytes))),
        capturedAt: serverTimestamp(),
        uploadedByUid: OPEN_ACCESS_UID,
      });

      if (input.issuerSignature?.dataUrl) {
        const issuerSigRef = doc(db, 'permits', generatedNumber, 'evidence', 'issuer_sig');
        tx.set(issuerSigRef, {
          permitId: generatedNumber,
          photoType: 'issuer_sig',
          dataUrl: input.issuerSignature.dataUrl,
          fileName: input.issuerSignature.fileName.slice(0, 120),
          sizeBytes: Math.max(0, Math.min(FIELD_LIMITS.evidenceMaxBytes, Math.round(input.issuerSignature.sizeBytes))),
          capturedAt: serverTimestamp(),
          uploadedByUid: OPEN_ACCESS_UID,
        });
      }

      if (input.receiverSignature?.dataUrl) {
        const receiverSigRef = doc(db, 'permits', generatedNumber, 'evidence', 'receiver_sig');
        tx.set(receiverSigRef, {
          permitId: generatedNumber,
          photoType: 'receiver_sig',
          dataUrl: input.receiverSignature.dataUrl,
          fileName: input.receiverSignature.fileName.slice(0, 120),
          sizeBytes: Math.max(0, Math.min(FIELD_LIMITS.evidenceMaxBytes, Math.round(input.receiverSignature.sizeBytes))),
          capturedAt: serverTimestamp(),
          uploadedByUid: OPEN_ACCESS_UID,
        });
      }

      if (input.isolatorSignature?.dataUrl) {
        const isolatorSigRef = doc(db, 'permits', generatedNumber, 'evidence', 'isolator_sig');
        tx.set(isolatorSigRef, {
          permitId: generatedNumber,
          photoType: 'isolator_sig',
          dataUrl: input.isolatorSignature.dataUrl,
          fileName: input.isolatorSignature.fileName.slice(0, 120),
          sizeBytes: Math.max(0, Math.min(FIELD_LIMITS.evidenceMaxBytes, Math.round(input.isolatorSignature.sizeBytes))),
          capturedAt: serverTimestamp(),
          uploadedByUid: OPEN_ACCESS_UID,
        });
      }

      const validReceiver = receiverMobile && isValidPhoneNumber(receiverMobile) ? receiverMobile : '';
      const validApprover = approverMobile && isValidPhoneNumber(approverMobile) ? approverMobile : '';
      if (validReceiver || validApprover) {
        const contactRef = doc(db, 'permits', generatedNumber, 'private', 'contact');
        tx.set(contactRef, {
          permitId: generatedNumber,
          receiverMobile: validReceiver,
          approverMobile: validApprover,
          updatedAt: serverTimestamp(),
          updatedByUid: OPEN_ACCESS_UID,
        });
      }

      return generatedNumber;
    });

    return permitNumber;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'permits');
  }
}

export async function closePermit(
  permitId: string,
  closedByName: string,
  closingRemarks: string,
): Promise<void> {
  const cleanName = closedByName.trim().slice(0, FIELD_LIMITS.personNameMax);
  if (cleanName.length < FIELD_LIMITS.personNameMin) {
    throw new Error('Please enter the name of the supervisor closing this permit.');
  }

  const cleanRemarks = closingRemarks.trim().slice(0, FIELD_LIMITS.closingRemarksMax);
  const path = `permits/${permitId}`;
  try {
    await updateDoc(doc(db, 'permits', permitId), {
      status: PermitStatus.CLOSED,
      closedAt: serverTimestamp(),
      closedByUid: OPEN_ACCESS_UID,
      closedByName: cleanName,
      closingRemarks: cleanRemarks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface UpdatePermitInput {
  permitType: PermitType;
  shift: ShiftCode;
  locationArea: string;
  machineNumber: string;
  workDescription: string;
  issuerName: string;
  issuingDepartment?: string;
  receiverName: string;
  receiverContractor?: string;
  receiverMobile?: string;
  approverMobile?: string;
  ppeCheckedIds: string[];
  customPpeItems?: string[];
  precautionsCheckedIds?: string[];
  customPrecautions?: string[];
  fireWatchName?: string;
}

export async function updatePermit(permitId: string, input: UpdatePermitInput): Promise<void> {
  const config = PERMIT_TYPES[input.permitType];
  const expectedPpeIds = config.ppeItems.map((i) => i.id);
  const sanitizedPpe = expectedPpeIds.filter((id) => input.ppeCheckedIds.includes(id));
  const sanitizedCustomPpe = (input.customPpeItems ?? [])
    .map((item) => item.trim().slice(0, 60))
    .filter((item) => item.length > 0)
    .slice(0, 10);

  const expectedPrecautionIds = config.precautions.map((i) => i.id);
  const sanitizedPrecautions = expectedPrecautionIds.filter((id) =>
    (input.precautionsCheckedIds ?? []).includes(id),
  );
  const sanitizedCustomPrecautions = (input.customPrecautions ?? [])
    .map((item) => item.trim().slice(0, 100))
    .filter((item) => item.length > 0)
    .slice(0, 10);
  const fireWatchName = sanitizedPrecautions.includes('ht_fire_watch')
    ? (input.fireWatchName ?? '').trim().slice(0, 100)
    : '';

  const locationArea = input.locationArea.trim().slice(0, FIELD_LIMITS.locationAreaMax);
  const machineNumber = input.machineNumber.trim().slice(0, FIELD_LIMITS.machineNumberMax);
  const workDescription = input.workDescription.trim().slice(0, FIELD_LIMITS.workDescriptionMax);
  const issuerName = input.issuerName.trim().slice(0, FIELD_LIMITS.personNameMax);
  const issuingDepartment = (input.issuingDepartment ?? '').trim();
  const receiverName = input.receiverName.trim().slice(0, FIELD_LIMITS.personNameMax);
  const receiverContractor = (input.receiverContractor ?? '').trim().slice(0, FIELD_LIMITS.personNameMax);
  const receiverMobile = sanitizePhoneInput(input.receiverMobile ?? '').trim();
  const approverMobile = sanitizePhoneInput(input.approverMobile ?? '').trim();
  const approverRole = getApproverRoleForShift(input.shift);

  if (locationArea.length < FIELD_LIMITS.locationAreaMin) {
    throw new Error('Please specify a valid Location / Area.');
  }
  if (machineNumber.length < FIELD_LIMITS.machineNumberMin) {
    throw new Error('Machine Number / Equipment ID is mandatory.');
  }
  if (workDescription.length < FIELD_LIMITS.workDescriptionMin) {
    throw new Error('Please enter a short work description (at least 5 characters).');
  }
  if (issuerName.length < FIELD_LIMITS.personNameMin || receiverName.length < FIELD_LIMITS.personNameMin) {
    throw new Error('Issuer and Receiver names are required.');
  }

  const path = `permits/${permitId}`;
  try {
    await updateDoc(doc(db, 'permits', permitId), {
      permitType: input.permitType,
      shift: input.shift,
      approverRole,
      locationArea,
      machineNumber,
      workDescription,
      issuerName,
      issuingDepartment,
      receiverName,
      receiverContractor,
      ppeCheckedIds: sanitizedPpe,
      customPpeItems: sanitizedCustomPpe,
      ppeTotalCount: expectedPpeIds.length,
      precautionsCheckedIds: sanitizedPrecautions,
      customPrecautions: sanitizedCustomPrecautions,
      fireWatchName,
      updatedAt: serverTimestamp(),
    });

    const validReceiver = receiverMobile && isValidPhoneNumber(receiverMobile) ? receiverMobile : '';
    const validApprover = approverMobile && isValidPhoneNumber(approverMobile) ? approverMobile : '';
    if (validReceiver || validApprover) {
      await setDoc(doc(db, 'permits', permitId, 'private', 'contact'), {
        permitId,
        receiverMobile: validReceiver,
        approverMobile: validApprover,
        updatedAt: serverTimestamp(),
        updatedByUid: OPEN_ACCESS_UID,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitPermitApproval(
  permitId: string,
  shift: ShiftCode,
  decision: ApprovalStatus.APPROVED | ApprovalStatus.REJECTED,
  approverName: string,
  approvalRemarks: string,
): Promise<void> {
  const cleanName = approverName.trim().slice(0, FIELD_LIMITS.personNameMax);
  if (cleanName.length < FIELD_LIMITS.personNameMin) {
    throw new Error('Please enter the approver name.');
  }

  const cleanRemarks = approvalRemarks.trim().slice(0, FIELD_LIMITS.closingRemarksMax);
  const approverRole = getApproverRoleForShift(shift);
  const path = `permits/${permitId}`;

  try {
    await updateDoc(doc(db, 'permits', permitId), {
      approvalStatus: decision,
      approverRole,
      approvedAt: serverTimestamp(),
      approvedByUid: OPEN_ACCESS_UID,
      approvedByName: cleanName,
      approvalRemarks: cleanRemarks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPermitContacts(permitId: string): Promise<{
  receiverMobile: string;
  approverMobile: string;
}> {
  try {
    const snap = await getDoc(doc(db, 'permits', permitId, 'private', 'contact'));
    if (!snap.exists()) return { receiverMobile: '', approverMobile: '' };
    const data = snap.data();
    return {
      receiverMobile: String(data?.receiverMobile ?? ''),
      approverMobile: String(data?.approverMobile ?? ''),
    };
  } catch {
    return { receiverMobile: '', approverMobile: '' };
  }
}

export async function fetchPermitContact(permitId: string): Promise<string> {
  const res = await fetchPermitContacts(permitId);
  return res.receiverMobile;
}

export async function fetchPermitEvidence(permitId: string): Promise<{
  loto: EvidencePhotoDoc | null;
  area: EvidencePhotoDoc | null;
  issuerSig: EvidencePhotoDoc | null;
  receiverSig: EvidencePhotoDoc | null;
  isolatorSig: EvidencePhotoDoc | null;
}> {
  try {
    const [lotoSnap, areaSnap, issuerSigSnap, receiverSigSnap, isolatorSigSnap] = await Promise.all([
      getDoc(doc(db, 'permits', permitId, 'evidence', 'loto')),
      getDoc(doc(db, 'permits', permitId, 'evidence', 'area')),
      getDoc(doc(db, 'permits', permitId, 'evidence', 'issuer_sig')),
      getDoc(doc(db, 'permits', permitId, 'evidence', 'receiver_sig')),
      getDoc(doc(db, 'permits', permitId, 'evidence', 'isolator_sig')),
    ]);

    return {
      loto: lotoSnap.exists() ? (lotoSnap.data() as EvidencePhotoDoc) : null,
      area: areaSnap.exists() ? (areaSnap.data() as EvidencePhotoDoc) : null,
      issuerSig: issuerSigSnap.exists() ? (issuerSigSnap.data() as EvidencePhotoDoc) : null,
      receiverSig: receiverSigSnap.exists() ? (receiverSigSnap.data() as EvidencePhotoDoc) : null,
      isolatorSig: isolatorSigSnap.exists() ? (isolatorSigSnap.data() as EvidencePhotoDoc) : null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `permits/${permitId}/evidence`);
  }
}

export async function fetchArchivePermits(maxCount = 200): Promise<PermitRecord[]> {
  try {
    const q = query(collection(db, 'permits'), where('isPublic', '==', true), limit(maxCount));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapPermitDoc(d.id, d.data() as Record<string, unknown>));
    return sortPermitsNewestFirst(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'permits');
  }
}

/**
 * Explicitly triggered by user action only (never auto-runs on mount).
 * Creates 4 realistic industrial plant permits referencing generated local assets.
 */
export async function loadSamplePermits(issuerFallbackName: string): Promise<number> {
  const today = getLocalDateKey();
  const shift = getCurrentShift();
  const issuer = issuerFallbackName.trim().length >= 2 ? issuerFallbackName.trim() : 'R. Sharma (Safety Officer)';

  const samples: CreatePermitInput[] = [
    {
      permitType: PermitType.HOT_WORK,
      dateKey: today,
      shift,
      locationArea: 'Biscuit Lines — Line 1',
      machineNumber: 'BL1-CNV-104',
      workDescription: 'MIG weld repair on stainless steel conveyor mounting bracket and guard frame.',
      issuerName: issuer,
      issuerEmail: 'maintenance.safety@britindia.com',
      issuingDepartment: 'Maintenance',
      receiverName: 'K. Verma (Fabrication Tech)',
      ppeCheckedIds: PERMIT_TYPES[PermitType.HOT_WORK].ppeItems.map((i) => i.id),
      precautionsCheckedIds: PERMIT_TYPES[PermitType.HOT_WORK].precautions.map((i) => i.id),
      durationHours: 6,
      lotoPhoto: { dataUrl: SAMPLE_IMAGES.loto, fileName: 'loto_disconnect_bl1_104.jpg', sizeBytes: 42000 },
      areaPhoto: { dataUrl: SAMPLE_IMAGES.weldingArea, fileName: 'area_hotwork_bl1_104.jpg', sizeBytes: 48000 },
    },
    {
      permitType: PermitType.HEIGHT_WORK,
      dateKey: today,
      shift,
      locationArea: 'Oven Area — Baking Ovens (Line 1–4)',
      machineNumber: 'OVN-EXH-02B',
      workDescription: 'Replace exhaust damper gasket on upper oven duct platform (4.2m elevation).',
      issuerName: issuer,
      issuerEmail: 'production.safety@britindia.com',
      issuingDepartment: 'Production',
      receiverName: 'M. Johnson (Mechanical Lead)',
      ppeCheckedIds: PERMIT_TYPES[PermitType.HEIGHT_WORK].ppeItems.map((i) => i.id),
      precautionsCheckedIds: PERMIT_TYPES[PermitType.HEIGHT_WORK].precautions.map((i) => i.id),
      durationHours: 8,
      lotoPhoto: { dataUrl: SAMPLE_IMAGES.loto, fileName: 'loto_damper_ovn02b.jpg', sizeBytes: 42000 },
      areaPhoto: { dataUrl: SAMPLE_IMAGES.boilerHeight, fileName: 'area_platform_ovn02b.jpg', sizeBytes: 51000 },
    },
    {
      permitType: PermitType.CONFINED_SPACE,
      dateKey: today,
      shift,
      locationArea: 'Silo Area — Flour/Grain Silos',
      machineNumber: 'SILO-FLR-07',
      workDescription: 'Internal level sensor calibration and discharge chute inspection inside flour silo.',
      issuerName: issuer,
      issuerEmail: 'ehs.officer@britindia.com',
      issuingDepartment: 'EHS',
      receiverName: 'A. Nair (Utility Contractor)',
      ppeCheckedIds: PERMIT_TYPES[PermitType.CONFINED_SPACE].ppeItems.map((i) => i.id),
      precautionsCheckedIds: PERMIT_TYPES[PermitType.CONFINED_SPACE].precautions.map((i) => i.id),
      durationHours: 4,
      lotoPhoto: { dataUrl: SAMPLE_IMAGES.loto, fileName: 'loto_auger_silo07.jpg', sizeBytes: 42000 },
      areaPhoto: { dataUrl: SAMPLE_IMAGES.boilerHeight, fileName: 'area_ventilation_silo07.jpg', sizeBytes: 51000 },
    },
    {
      permitType: PermitType.GENERAL_WORK,
      dateKey: today,
      shift,
      locationArea: 'Utility Area — Air Compressors',
      machineNumber: 'CMP-AIR-03',
      workDescription: 'Routine belt tension check, intake filter replacement, and oil level topping.',
      issuerName: issuer,
      issuerEmail: 'quality.lead@britindia.com',
      issuingDepartment: 'Quality',
      receiverName: 'D. Patel (Maintenance Tech)',
      ppeCheckedIds: PERMIT_TYPES[PermitType.GENERAL_WORK].ppeItems.map((i) => i.id),
      precautionsCheckedIds: PERMIT_TYPES[PermitType.GENERAL_WORK].precautions.map((i) => i.id),
      durationHours: 8,
      lotoPhoto: { dataUrl: SAMPLE_IMAGES.loto, fileName: 'loto_breaker_cmp03.jpg', sizeBytes: 42000 },
      areaPhoto: { dataUrl: SAMPLE_IMAGES.weldingArea, fileName: 'area_compressor_cmp03.jpg', sizeBytes: 48000 },
    },
  ];

  const createdIds: string[] = [];
  for (const sample of samples) {
    const id = await createPermit(sample);
    createdIds.push(id);
  }

  // Mark the 4th sample (General Work) as Closed to demonstrate closed state & audit trail
  const lastId = createdIds[createdIds.length - 1];
  if (lastId) {
    await closePermit(lastId, issuer, 'Work completed, guards reinstalled, LOTO lock removed and verified.');
  }

  return createdIds.length;
}
