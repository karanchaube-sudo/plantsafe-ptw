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
  photoType: 'loto' | 'area' | 'issuer_sig' | 'receiver_sig';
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
