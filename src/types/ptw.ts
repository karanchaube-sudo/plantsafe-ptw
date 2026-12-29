import type { Timestamp } from 'firebase/firestore';

export enum PermitType {
  HEIGHT_WORK = 'height_work',
  HOT_WORK = 'hot_work',
  CONFINED_SPACE = 'confined_space',
  GENERAL_WORK = 'general_work',
}

export enum PermitStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
}

export enum EffectiveStatus {
  ACTIVE = 'active',
  EXPIRING = 'expiring',
  CLOSED = 'closed',
  EXPIRED = 'expired',
}

export enum ShiftCode {
  A = 'A',
  B = 'B',
  C = 'C',
  GENERAL = 'G',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export type ApproverRole = 'EHS' | 'Line Incharge';
export type YesNo = 'YES' | 'NO';
export type YesNoNa = 'YES' | 'NO' | 'NA';

export interface GeneralPermitFormData {
  docId: string;
  infoToConcernedDept?: YesNo;
  workingPersons?: string[];
  energyIsolation: {
    normalSupply?: YesNoNa;
    backupSupply?: YesNoNa;
    electricalLockNo?: string;
    breakdownType?: string;
    processIsolated?: YesNoNa;
    processLockNo?: string;
    redDangerTags?: YesNoNa;
    areaCleaned?: YesNoNa;
    adjoiningHazardous?: YesNoNa;
    sparkToolsAllowed?: YesNoNa;
    others?: string;
    isolatorName?: string;
    ensuredIsolated?: YesNo;
    hasIsolatorSig?: boolean;
  };
  lineBreaking?: Record<string, YesNoNa>;
  excavation?: Record<string, YesNoNa>;
  materialMovement?: Record<string, YesNoNa>;
  foodSafety?: {
    ingredientsNearby?: YesNo;
    areaCovered?: YesNoNa;
    tarpaulinClean?: YesNoNa;
    crossContamination?: YesNoNa;
  };
  postIsolation?: {
    pressedStartButton?: YesNoNa;
    fieldInspectionDone?: YesNoNa;
    readPermitFirstAid?: YesNo;
    transitLotoRequired?: YesNo;
    transitLotoLockNo?: string;
    transitLotoAppliedBy?: string;
    equipmentLotoLockNo?: string;
    lotoRestored?: YesNo;
    criticalChecksDone?: YesNo;
  };
}

export interface HeightPermitFormData {
  docId: string;
  infoToConcernedDept?: YesNo;
  jobExecutionIncharge?: string;
  workingPersons?: string[];
  energyIsolation: {
    normalSupply?: YesNoNa;
    backupSupply?: YesNoNa;
    electricalLockNo?: string;
    breakdownType?: string;
    processIsolated?: YesNoNa;
    processLockNo?: string;
    redDangerTags?: YesNoNa;
    areaCleaned?: YesNoNa;
    adjoiningHazardous?: YesNoNa;
    sparkToolsAllowed?: YesNoNa;
    others?: string;
    isolatorName?: string;
    ensuredIsolated?: YesNo;
    hasIsolatorSig?: boolean;
  };
  hazards?: Record<string, YesNoNa>;
  otherHazards?: string;
  ppeOthersCol1?: string;
  ppeOthersCol2?: string;
  ppeOthersCol3?: string;
  jsa?: {
    conducted?: YesNo;
    trainingGiven?: YesNo;
  };
  accessEquipment?: {
    ladder?: YesNo;
    scaffolding?: YesNo;
    liftingEquipments?: YesNo;
    others?: string;
  };
  ladderChecks?: Record<string, YesNoNa>;
  scaffoldErectedBy?: string;
  scaffoldChecks?: Record<string, YesNoNa>;
  liftingNotes?: string;
  loneWorkingEnsured?: YesNo;
  foodSafety?: {
    ingredientsNearby?: YesNo;
    areaCovered?: YesNoNa;
    tarpaulinClean?: YesNoNa;
    crossContamination?: YesNoNa;
  };
  postIsolation?: {
    pressedStartButton?: YesNoNa;
    electricallyMechanicallyIsolated?: YesNoNa;
    fieldInspectionDone?: YesNoNa;
    understoodWorkAndRisk?: YesNo;
    transitLotoRequired?: YesNo;
    transitLotoLockNo?: string;
    transitLotoAppliedBy?: string;
    transitLotoDateTime?: string;
    equipmentLotoLockNo?: string;
    equipmentLotoRemovedBy?: string;
    equipmentLotoDateTime?: string;
    lotoRestored?: YesNoNa;
    criticalChecksDone?: YesNo;
    handedOverBy?: string;
    closedBy?: string;
  };
  termsAcceptedIndices?: number[];
}

export interface HotPermitFormData {
  docId: string;
  infoToConcernedDept?: YesNo;
  workingPersons?: string[];
  jobWithoutFlame?: YesNo;
  flameTypes?: string[];
  otherFlameDetail?: string;
  preFlame?: {
    containsFlammable?: YesNoNa;
    flammableMaterial?: string;
    lineIsolatedBlind?: YesNoNa;
    cleanOpenDrains?: YesNoNa;
    cleanExhaustVents?: YesNoNa;
    cleanSurroundingArea?: YesNoNa;
    provisionsMade?: string;
    windDirectionConsidered?: YesNo;
    lelValue?: string;
    uelValue?: string;
    wf_water_hose?: YesNoNa;
    wf_extinguisher?: YesNoNa;
    wf_drains_protected?: YesNoNa;
    wf_cabling_protected?: YesNoNa;
    wf_structure_protected?: YesNoNa;
    wf_isolation_required?: YesNoNa;
  };
  energyIsolation: {
    normalSupply?: YesNoNa;
    backupSupply?: YesNoNa;
    lockNo?: string;
    breakdownType?: string;
    processIsolated?: YesNoNa;
    redDangerTags?: YesNoNa;
    adjoiningHazardous?: YesNoNa;
    others?: string;
    isolatorName?: string;
    ensuredIsolated?: YesNo;
    hasIsolatorSig?: boolean;
    itemFreeOfFlammable?: YesNoNa;
    surroundingProtected?: YesNo;
    fireWatcherName?: string;
  };
  ppeOthersCol1?: string;
  ppeOthersCol2?: string;
  ppeOthersCol3?: string;
  ppeOthersCol4?: string;
  ppeOthersCol5?: string;
  foodSafety?: {
    ingredientsNearby?: YesNo;
    areaCovered?: YesNoNa;
    tarpaulinClean?: YesNoNa;
    crossContamination?: YesNoNa;
  };
  postIsolation?: {
    transitLotoRequired?: YesNo;
    transitLotoLockNo?: string;
    transitLotoAppliedBy?: string;
    transitLotoDateTime?: string;
    equipmentLotoLockNo?: string;
    equipmentLotoRemovedBy?: string;
    equipmentLotoDateTime?: string;
    lotoRestored?: YesNoNa;
    criticalChecksDone?: YesNo;
    handedBackBy?: string;
    closedBy?: string;
  };
}

export interface ConfinedEntryExitRow {
  name: string;
  entryTime?: string;
  exitTime?: string;
  turnNo?: string;
  workingCondition?: string;
}

export interface ConfinedPermitFormData {
  docId: string;
  plantOperating?: YesNo;
  confinedSpaceDesc?: string;
  isolation: {
    elecNormalSupply?: YesNoNa;
    elecBackupSupply?: YesNoNa;
    elecFusesPulled?: YesNoNa;
    elecLockTagNo?: string;
    breakdownType?: string;
    mechBeltsRemoved?: YesNoNa;
    mechCouplingDisengaged?: YesNoNa;
    mechOther?: YesNoNa;
    mechOtherDetail?: string;
    mechLockTagNo?: string;
    immobRotatingPart?: YesNoNa;
    immobPotentialRoll?: YesNoNa;
    immobOther?: YesNoNa;
    procLineBlind?: YesNoNa;
    procBlindsCount?: string;
    procBrokenSpread?: YesNoNa;
    procDoubleBlockBleed?: YesNoNa;
    procOrificeStipulated?: YesNoNa;
    procLotoLocksTags?: YesNoNa;
    procLotoDetails?: string;
    isolatorName?: string;
    hasIsolatorSig?: boolean;
  };
  checks: {
    washedPurgedFreeOfToxic?: YesNoNa;
    residualMaterialsRemoved?: YesNoNa;
    lowVoltageLighting24V?: YesNoNa;
    manholeWatchAssigned?: YesNoNa;
    manholeWatchName?: string;
    surroundingConditionsSafe?: YesNoNa;
  };
  gasTest: {
    combustiblesLel?: string;
    combustiblesSafe?: YesNoNa;
    toxicLevel?: string;
    toxicSafe?: YesNoNa;
    oxygenPct?: string;
    oxygenSafe?: YesNoNa;
  };
  rescuePlanAttached?: YesNo;
  rescuePlanUnderstood?: YesNo;
  availableFrom?: string;
  availableUpTo?: string;
  workingPersons?: string[];
  holeWatcherName?: string;
  entryExitLog?: ConfinedEntryExitRow[];
  handBack?: {
    handedOverBy?: string;
    cancelledBy?: string;
  };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface PpeItem {
  id: string;
  label: string;
  detail: string;
}

export interface SafetyPrecautionItem {
  id: string;
  label: string;
  detail: string;
}

export interface PermitTypeConfig {
  type: PermitType;
  label: string;
  shortLabel: string;
  hazardSummary: string;
  defaultDurationHours: number;
  ppeItems: PpeItem[];
  precautions: SafetyPrecautionItem[];
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export interface PermitRecord {
  id: string;
  permitNumber: string;
  permitType: PermitType;
  status: PermitStatus;
  isPublic: boolean;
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
  ppeCheckedIds: string[];
  customPpeItems?: string[];
  ppeTotalCount: number;
  precautionsCheckedIds?: string[];
  customPrecautions?: string[];
  fireWatchName?: string;
  hasLotoPhoto: boolean;
  hasAreaPhoto: boolean;
  hasIssuerSig?: boolean;
  hasReceiverSig?: boolean;
  hasIsolatorSig?: boolean;
  generalForm?: GeneralPermitFormData;
  heightForm?: HeightPermitFormData;
  hotForm?: HotPermitFormData;
  confinedForm?: ConfinedPermitFormData;
  lotoRef: string;
  areaRef: string;
  issuedAt: Timestamp | null;
  expiresAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  createdByUid: string;
  closedAt?: Timestamp | null;
  closedByUid?: string;
  closedByName?: string;
  closingRemarks?: string;
  approvalStatus?: ApprovalStatus;
  approverRole?: ApproverRole;
  approvedAt?: Timestamp | null;
  approvedByUid?: string;
  approvedByName?: string;
  approvalRemarks?: string;
}

export interface EvidencePhotoDoc {
  permitId: string;
  photoType: 'loto' | 'area' | 'issuer_sig' | 'receiver_sig' | 'isolator_sig';
  dataUrl: string;
  fileName: string;
  sizeBytes: number;
  capturedAt: Timestamp | null;
  uploadedByUid: string;
}

export interface PermitContactDoc {
  permitId: string;
  receiverMobile?: string;
  approverMobile?: string;
  updatedAt: Timestamp | null;
  updatedByUid: string;
}

export interface PreparedPhoto {
  dataUrl: string;
  fileName: string;
  sizeBytes: number;
}

export type AppView = 'dashboard' | 'create' | 'history';
