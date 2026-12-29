import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckSquare,
  Flame,
  HardHat,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Square,
  Wind,
  X,
} from 'lucide-react';
import {
  COMMON_ISSUERS,
  CONTRACTORS,
  DEPARTMENT_ISSUERS,
  FIELD_LIMITS,
  ISSUING_DEPARTMENTS,
  PERMIT_TYPES,
  PERMIT_TYPE_LIST,
  PLANT_ZONES,
  SHIFT_OPTIONS,
  formatPlantLocation,
  getApproverRoleForShift,
  getCurrentShift,
  getLocalDateKey,
} from '@/src/constants/ptw';
import { PhotoCaptureField } from '@/src/components/PhotoCaptureField';
import { SignaturePadField } from '@/src/components/SignaturePadField';
import { GeneralPermitFormSection } from '@/src/components/GeneralPermitFormSection';
import { HeightPermitFormSection } from '@/src/components/HeightPermitFormSection';
import { HotPermitFormSection } from '@/src/components/HotPermitFormSection';
import { ConfinedPermitFormSection } from '@/src/components/ConfinedPermitFormSection';
import { PermitReviewModal } from '@/src/components/PermitReviewModal';
import {
  GENERAL_PPE_CATEGORIES,
  GENERAL_PPE_MANDATORY_IDS,
  createEmptyGeneralPermitForm,
} from '@/src/constants/generalPermit';
import {
  HEIGHT_MANDATORY_INSTRUCTIONS,
  HEIGHT_PPE_COLUMNS,
  createEmptyHeightPermitForm,
} from '@/src/constants/heightPermit';
import {
  HOT_PPE_COLUMNS,
  createEmptyHotPermitForm,
} from '@/src/constants/hotPermit';
import {
  CONFINED_PERMIT_DOC_META,
  CONFINED_PPE_COLUMNS,
  createEmptyConfinedPermitForm,
} from '@/src/constants/confinedPermit';
import { createPermit, previewNextPermitNumber } from '@/src/lib/ptwService';
import type { PdfPermitData } from '@/src/lib/exportPdf';
import {
  clearPermitDraft,
  formatDraftTime,
  loadPermitDraft,
  savePermitDraft,
} from '@/src/lib/draftStorage';
import {
  isValidPhoneNumber,
  loadDefaultApproverPhone,
  sanitizePhoneInput,
  saveDefaultApproverPhone,
  type SmsPermitSummary,
} from '@/src/lib/smsUtils';
import {
  BRITANNIA_DOMAIN,
  isValidBritanniaId,
  loadVerifiedBritanniaId,
  normalizeBritanniaId,
  saveVerifiedBritanniaId,
} from '@/src/lib/britId';
import {
  PermitType,
  ShiftCode,
  type ConfinedPermitFormData,
  type GeneralPermitFormData,
  type HeightPermitFormData,
  type HotPermitFormData,
  type PreparedPhoto,
} from '@/src/types/ptw';

interface CreatePermitViewProps {
  onCreated: (permitNumber: string, smsSummary?: SmsPermitSummary, pdfData?: PdfPermitData) => void;
  onCancel: () => void;
  onDraftSaved?: (message: string) => void;
  onDraftChanged?: () => void;
}

const PERMIT_ICONS: Record<PermitType, typeof HardHat> = {
  [PermitType.HEIGHT_WORK]: HardHat,
  [PermitType.HOT_WORK]: Flame,
  [PermitType.CONFINED_SPACE]: Wind,
  [PermitType.GENERAL_WORK]: ShieldAlert,
};

export function CreatePermitView({
  onCreated,
  onCancel,
  onDraftSaved,
  onDraftChanged,
}: CreatePermitViewProps) {
  const [nextPermitNumber, setNextPermitNumber] = useState<string>('PTW-2026-001');
  const [permitType, setPermitType] = useState<PermitType>(PermitType.HOT_WORK);
  const [dateKey, setDateKey] = useState<string>(() => getLocalDateKey());
  const [shift, setShift] = useState<ShiftCode>(() => getCurrentShift());
  const [durationHours, setDurationHours] = useState<number>(PERMIT_TYPES[PermitType.HOT_WORK].defaultDurationHours);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedSubArea, setSelectedSubArea] = useState<string>('');
  const [machineNumber, setMachineNumber] = useState<string>('');
  const [workDescription, setWorkDescription] = useState<string>('');
  const [issuerName, setIssuerName] = useState<string>('');
  const [issuerEmail, setIssuerEmail] = useState<string>(() => loadVerifiedBritanniaId());
  const [issuingDepartment, setIssuingDepartment] = useState<string>('');
  const [receiverName, setReceiverName] = useState<string>('');
  const [receiverContractor, setReceiverContractor] = useState<string>('');
  const [customContractor, setCustomContractor] = useState<string>('');
  const [receiverMobile, setReceiverMobile] = useState<string>('');
  const [approverMobile, setApproverMobile] = useState<string>(() =>
    loadDefaultApproverPhone(getApproverRoleForShift(getCurrentShift())),
  );
  const [checkedPpe, setCheckedPpe] = useState<Record<string, boolean>>({});
  const [customPpeItems, setCustomPpeItems] = useState<{ label: string; checked: boolean }[]>([]);
  const [newCustomPpe, setNewCustomPpe] = useState('');
  const [checkedPrecautions, setCheckedPrecautions] = useState<Record<string, boolean>>({});
  const [customPrecautions, setCustomPrecautions] = useState<{ label: string; checked: boolean }[]>([]);
  const [newCustomPrecaution, setNewCustomPrecaution] = useState('');
  const [fireWatchName, setFireWatchName] = useState('');
  const [lotoPhoto, setLotoPhoto] = useState<PreparedPhoto | null>(null);
  const [areaPhoto, setAreaPhoto] = useState<PreparedPhoto | null>(null);
  const [issuerSignature, setIssuerSignature] = useState<PreparedPhoto | null>(null);
  const [receiverSignature, setReceiverSignature] = useState<PreparedPhoto | null>(null);
  const [isolatorSignature, setIsolatorSignature] = useState<PreparedPhoto | null>(null);
  const [generalForm, setGeneralForm] = useState<GeneralPermitFormData>(() =>
    createEmptyGeneralPermitForm(),
  );
  const [heightForm, setHeightForm] = useState<HeightPermitFormData>(() =>
    createEmptyHeightPermitForm(),
  );
  const [hotForm, setHotForm] = useState<HotPermitFormData>(() =>
    createEmptyHotPermitForm(),
  );
  const [confinedForm, setConfinedForm] = useState<ConfinedPermitFormData>(() =>
    createEmptyConfinedPermitForm(),
  );

  const [submitting, setSubmitting] = useState(false);
  const [reviewData, setReviewData] = useState<PdfPermitData | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  // Restore saved draft automatically on mount so users resume right where they left off
  useEffect(() => {
    const draft = loadPermitDraft();
    if (!draft) return;
    setPermitType(draft.permitType);
    setDateKey(draft.dateKey || getLocalDateKey());
    setShift(draft.shift || getCurrentShift());
    setDurationHours(draft.durationHours || PERMIT_TYPES[draft.permitType].defaultDurationHours);
    setSelectedDepartment(draft.selectedDepartment || '');
    setSelectedSubArea(draft.selectedSubArea || '');
    setMachineNumber(draft.machineNumber || '');
    setWorkDescription(draft.workDescription || '');
    setIssuerName(draft.issuerName || '');
    if (draft.issuerEmail) {
      setIssuerEmail(draft.issuerEmail);
    }
    setIssuingDepartment(draft.issuingDepartment || '');
    setReceiverName(draft.receiverName || '');
    setReceiverContractor(draft.receiverContractor || '');
    setCustomContractor(draft.customContractor || '');
    setReceiverMobile(draft.receiverMobile || '');
    const restoredRole = getApproverRoleForShift(draft.shift || getCurrentShift());
    setApproverMobile(draft.approverMobile || loadDefaultApproverPhone(restoredRole));
    setCheckedPpe(draft.checkedPpe || {});
    setCustomPpeItems(draft.customPpeItems || []);
    setCheckedPrecautions(draft.checkedPrecautions || {});
    setCustomPrecautions(draft.customPrecautions || []);
    setFireWatchName(draft.fireWatchName || '');
    setLotoPhoto(draft.lotoPhoto || null);
    setAreaPhoto(draft.areaPhoto || null);
    setIssuerSignature(draft.issuerSignature || null);
    setReceiverSignature(draft.receiverSignature || null);
    setIsolatorSignature(draft.isolatorSignature || null);
    if (draft.generalForm) {
      setGeneralForm(draft.generalForm);
    }
    if (draft.heightForm) {
      setHeightForm(draft.heightForm);
    }
    if (draft.hotForm) {
      setHotForm(draft.hotForm);
    }
    if (draft.confinedForm) {
      setConfinedForm(draft.confinedForm);
    }
    setDraftSavedAt(draft.savedAt);
    setDraftNotice(`Resumed your saved draft from ${formatDraftTime(draft.savedAt)}.`);
  }, []);

  useEffect(() => {
    let active = true;
    previewNextPermitNumber().then((num) => {
      if (active) setNextPermitNumber(num);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeConfig = PERMIT_TYPES[permitType];
  const checkedStandardCount = activeConfig.ppeItems.filter((item) => checkedPpe[item.id]).length;
  const checkedCustomCount = customPpeItems.filter((item) => item.checked).length;
  const totalSelectedCount = checkedStandardCount + checkedCustomCount;
  const allPpeChecked =
    checkedStandardCount === activeConfig.ppeItems.length &&
    customPpeItems.every((item) => item.checked);

  const checkedStdPrecCount = activeConfig.precautions.filter((item) => checkedPrecautions[item.id]).length;
  const checkedCustomPrecCount = customPrecautions.filter((item) => item.checked).length;
  const totalPrecSelectedCount = checkedStdPrecCount + checkedCustomPrecCount;
  const allPrecChecked =
    checkedStdPrecCount === activeConfig.precautions.length &&
    customPrecautions.every((item) => item.checked);

  function handlePermitTypeSelect(nextType: PermitType) {
    setPermitType(nextType);
    setDurationHours(PERMIT_TYPES[nextType].defaultDurationHours);
    if (nextType === PermitType.GENERAL_WORK) {
      setCheckedPpe({ safety_shoes: true, hand_gloves: true });
    } else {
      setCheckedPpe({});
    }
    setCheckedPrecautions({});
  }

  const activeZone = PLANT_ZONES.find((zone) => zone.department === selectedDepartment) ?? null;
  const subAreaOptions = activeZone?.subAreas ?? [];

  function handleDepartmentChange(nextDepartment: string) {
    setSelectedDepartment(nextDepartment);
    const zone = PLANT_ZONES.find((z) => z.department === nextDepartment);
    // Auto-select when a department has exactly one sub-area; otherwise prompt selection
    setSelectedSubArea(zone && zone.subAreas.length === 1 ? zone.subAreas[0] : '');
    setFieldErrors((prev) => ({ ...prev, department: '', subArea: '' }));
  }

  function togglePpeItem(id: string) {
    setCheckedPpe((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function togglePpeCategory(ids: string[]) {
    const allSelected = ids.every((id) => checkedPpe[id]);
    setCheckedPpe((prev) => {
      const next = { ...prev };
      for (const id of ids) {
        next[id] = !allSelected;
      }
      return next;
    });
  }

  function handleAddCustomPpe() {
    const trimmed = newCustomPpe.trim().slice(0, 60);
    if (!trimmed) return;
    if (customPpeItems.length >= 10) return;
    if (customPpeItems.some((item) => item.label.toLowerCase() === trimmed.toLowerCase())) {
      setNewCustomPpe('');
      return;
    }
    setCustomPpeItems((prev) => [...prev, { label: trimmed, checked: true }]);
    setNewCustomPpe('');
  }

  function toggleCustomPpe(index: number) {
    setCustomPpeItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item)),
    );
  }

  function removeCustomPpe(index: number) {
    setCustomPpeItems((prev) => prev.filter((_, i) => i !== index));
  }

  function handleCheckAllPpe() {
    if (allPpeChecked) {
      setCheckedPpe({});
      setCustomPpeItems((prev) => prev.map((item) => ({ ...item, checked: false })));
    } else {
      const next: Record<string, boolean> = {};
      for (const item of activeConfig.ppeItems) {
        next[item.id] = true;
      }
      setCheckedPpe(next);
      setCustomPpeItems((prev) => prev.map((item) => ({ ...item, checked: true })));
    }
  }

  function togglePrecautionItem(id: string) {
    setCheckedPrecautions((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleAddCustomPrecaution() {
    const trimmed = newCustomPrecaution.trim().slice(0, 100);
    if (!trimmed) return;
    if (customPrecautions.length >= 10) return;
    if (customPrecautions.some((item) => item.label.toLowerCase() === trimmed.toLowerCase())) {
      setNewCustomPrecaution('');
      return;
    }
    setCustomPrecautions((prev) => [...prev, { label: trimmed, checked: true }]);
    setNewCustomPrecaution('');
  }

  function toggleCustomPrecaution(index: number) {
    setCustomPrecautions((prev) =>
      prev.map((item, i) => (i === index ? { ...item, checked: !item.checked } : item)),
    );
  }

  function removeCustomPrecaution(index: number) {
    setCustomPrecautions((prev) => prev.filter((_, i) => i !== index));
  }

  function handleCheckAllPrecautions() {
    if (allPrecChecked) {
      setCheckedPrecautions({});
      setCustomPrecautions((prev) => prev.map((item) => ({ ...item, checked: false })));
    } else {
      const next: Record<string, boolean> = {};
      for (const item of activeConfig.precautions) {
        next[item.id] = true;
      }
      setCheckedPrecautions(next);
      setCustomPrecautions((prev) => prev.map((item) => ({ ...item, checked: true })));
    }
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!selectedDepartment) {
      errors.department = 'Select an Area / Department.';
    }
    if (!selectedSubArea) {
      errors.subArea = 'Select a Sub-Area / Equipment.';
    }
    if (machineNumber.trim().length < FIELD_LIMITS.machineNumberMin) {
      errors.machineNumber = 'Machine Number / Equipment ID is mandatory.';
    }
    if (workDescription.trim().length < FIELD_LIMITS.workDescriptionMin) {
      errors.workDescription = 'Provide a short work description (min 5 characters).';
    }
    if (issuerName.trim().length < FIELD_LIMITS.personNameMin) {
      errors.issuerName = 'Enter the Permit Issuer name.';
    }
    const cleanIssuerEmail = normalizeBritanniaId(issuerEmail);
    if (!cleanIssuerEmail) {
      errors.issuerEmail = `Issuer Britannia ID (@${BRITANNIA_DOMAIN}) dalna compulsory hai.`;
    } else if (!isValidBritanniaId(cleanIssuerEmail)) {
      errors.issuerEmail = `Sirf @${BRITANNIA_DOMAIN} email ID allowed hai (e.g., name@${BRITANNIA_DOMAIN}).`;
    }
    if (!issuingDepartment) {
      errors.issuingDepartment = 'Select the issuing department.';
    }
    if (receiverName.trim().length < FIELD_LIMITS.personNameMin) {
      errors.receiverName = 'Enter the receiver person name.';
    }
    if (receiverContractor === 'Other' && customContractor.trim().length < 2) {
      errors.customContractor = 'Enter the contractor / vendor name.';
    }
    if (receiverMobile.trim() && !isValidPhoneNumber(receiverMobile)) {
      errors.receiverMobile = 'Enter a valid mobile number (7–15 digits).';
    }
    if (approverMobile.trim() && !isValidPhoneNumber(approverMobile)) {
      errors.approverMobile = 'Enter a valid WhatsApp number (7–15 digits).';
    }
    if (!lotoPhoto) {
      errors.lotoPhoto = 'LOTO (Lockout/Tagout) photo evidence is mandatory.';
    }
    if (!areaPhoto) {
      errors.areaPhoto = 'Work area condition photo before work is mandatory.';
    }
    if (!issuerSignature) {
      errors.issuerSignature = 'Permit Issuer ka digital signature compulsory hai.';
    }
    if (!receiverSignature) {
      errors.receiverSignature = 'Permit Receiver ka digital signature compulsory hai.';
    }
    if (permitType === PermitType.HEIGHT_WORK) {
      const accepted = new Set(heightForm.termsAcceptedIndices ?? []);
      const allAccepted = HEIGHT_MANDATORY_INSTRUCTIONS.every((_, idx) => accepted.has(idx));
      if (!allAccepted) {
        errors.heightTerms = `Please accept all ${HEIGHT_MANDATORY_INSTRUCTIONS.length} Terms & Conditions points to issue this Work at Height permit.`;
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function buildPdfSnapshot(permitNumber: string, isDraft: boolean): PdfPermitData | null {
    if (!lotoPhoto || !areaPhoto) return null;
    const checkedIds = activeConfig.ppeItems.map((i) => i.id).filter((id) => checkedPpe[id]);
    const selectedCustomPpe = customPpeItems
      .filter((item) => item.checked)
      .map((item) => item.label);
    const precautionIds = activeConfig.precautions
      .map((i) => i.id)
      .filter((id) => checkedPrecautions[id]);
    const selectedCustomPrecautions = customPrecautions
      .filter((item) => item.checked)
      .map((item) => item.label);
    const now = new Date();
    const expires = new Date(now.getTime() + durationHours * 60 * 60 * 1000);
    const fmt = (d: Date) =>
      d.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });

    const approverRole = getApproverRoleForShift(shift);
    return {
      permitNumber,
      statusLabel: isDraft ? 'DRAFT PREVIEW' : 'ACTIVE',
      approvalStatusLabel: isDraft ? undefined : 'PENDING APPROVAL',
      approverRole,
      permitType,
      dateKey,
      shift,
      locationArea: formatPlantLocation(selectedDepartment, selectedSubArea),
      machineNumber: machineNumber.trim(),
      workDescription: workDescription.trim(),
      issuerName: issuerName.trim(),
      issuerEmail: normalizeBritanniaId(issuerEmail),
      issuingDepartment,
      receiverName: receiverName.trim(),
      receiverContractor:
        receiverContractor === 'Other' ? customContractor.trim() : receiverContractor.trim(),
      receiverMobile: sanitizePhoneInput(receiverMobile).trim(),
      issuedAtText: isDraft ? undefined : fmt(now),
      expiresAtText: isDraft ? undefined : fmt(expires),
      durationHours,
      ppeCheckedIds: checkedIds,
      customPpeItems: selectedCustomPpe,
      precautionsCheckedIds: precautionIds,
      customPrecautions: selectedCustomPrecautions,
      fireWatchName:
        permitType === PermitType.HOT_WORK
          ? (hotForm.energyIsolation.fireWatcherName ?? fireWatchName).trim()
          : checkedPrecautions.ht_fire_watch
            ? fireWatchName.trim()
            : '',
      lotoPhotoSrc: lotoPhoto.dataUrl,
      areaPhotoSrc: areaPhoto.dataUrl,
      issuerSignatureSrc: issuerSignature?.dataUrl ?? null,
      receiverSignatureSrc: receiverSignature?.dataUrl ?? null,
      isolatorSignatureSrc:
        permitType === PermitType.GENERAL_WORK ||
        permitType === PermitType.HEIGHT_WORK ||
        permitType === PermitType.HOT_WORK ||
        permitType === PermitType.CONFINED_SPACE
          ? isolatorSignature?.dataUrl ?? null
          : null,
      generalForm: permitType === PermitType.GENERAL_WORK ? generalForm : undefined,
      heightForm: permitType === PermitType.HEIGHT_WORK ? heightForm : undefined,
      hotForm: permitType === PermitType.HOT_WORK ? hotForm : undefined,
      confinedForm: permitType === PermitType.CONFINED_SPACE ? confinedForm : undefined,
      lotoFileName: lotoPhoto.fileName,
      areaFileName: areaPhoto.fileName,
      isDraft,
    };
  }

  const heightTermsAcceptedCount =
    permitType === PermitType.HEIGHT_WORK
      ? HEIGHT_MANDATORY_INSTRUCTIONS.filter((_, idx) =>
          (heightForm.termsAcceptedIndices ?? []).includes(idx),
        ).length
      : HEIGHT_MANDATORY_INSTRUCTIONS.length;
  const allHeightTermsAccepted =
    permitType !== PermitType.HEIGHT_WORK ||
    heightTermsAcceptedCount === HEIGHT_MANDATORY_INSTRUCTIONS.length;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const valid = validate();
    if (!allHeightTermsAccepted) {
      setFormError(
        `Terms & Conditions compulsory: ${heightTermsAcceptedCount} / ${HEIGHT_MANDATORY_INSTRUCTIONS.length} accepted. Please click and tick all points.`,
      );
      document
        .getElementById('height-terms-conditions')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!valid || !lotoPhoto || !areaPhoto || !issuerSignature || !receiverSignature) {
      setFormError('Please complete all highlighted required fields, evidence photos, and both digital signatures.');
      return;
    }

    const preview = buildPdfSnapshot(nextPermitNumber, true);
    if (preview) {
      setReviewData(preview);
    }
  }

  async function handleConfirmIssue() {
    setFormError(null);
    if (!allHeightTermsAccepted) {
      setReviewData(null);
      setFormError(
        `Terms & Conditions compulsory: please accept all ${HEIGHT_MANDATORY_INSTRUCTIONS.length} points.`,
      );
      document
        .getElementById('height-terms-conditions')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!lotoPhoto || !areaPhoto || !issuerSignature || !receiverSignature) {
      setReviewData(null);
      return;
    }

    setSubmitting(true);
    try {
      const checkedIds = activeConfig.ppeItems.map((i) => i.id).filter((id) => checkedPpe[id]);
      const selectedCustomPpe = customPpeItems
        .filter((item) => item.checked)
        .map((item) => item.label);
      const precautionIds = activeConfig.precautions
        .map((i) => i.id)
        .filter((id) => checkedPrecautions[id]);
      const selectedCustomPrecautions = customPrecautions
        .filter((item) => item.checked)
        .map((item) => item.label);
      const cleanMobile = sanitizePhoneInput(receiverMobile).trim();
      const cleanApproverMobile = sanitizePhoneInput(approverMobile).trim();
      const approverRole = getApproverRoleForShift(shift);
      if (cleanApproverMobile && isValidPhoneNumber(cleanApproverMobile)) {
        saveDefaultApproverPhone(approverRole, cleanApproverMobile);
      }
      const resolvedContractor =
        receiverContractor === 'Other' ? customContractor.trim() : receiverContractor.trim();
      const locationArea = formatPlantLocation(selectedDepartment, selectedSubArea);
      const cleanFireWatch = checkedPrecautions.ht_fire_watch ? fireWatchName.trim() : '';
      const cleanIssuerEmail = normalizeBritanniaId(issuerEmail);
      if (!isValidBritanniaId(cleanIssuerEmail)) {
        setReviewData(null);
        setFieldErrors((p) => ({
          ...p,
          issuerEmail: `Sirf @${BRITANNIA_DOMAIN} email ID allowed hai.`,
        }));
        setFormError(`Valid Issuer Britannia ID (@${BRITANNIA_DOMAIN}) is compulsory.`);
        return;
      }
      saveVerifiedBritanniaId(cleanIssuerEmail);
      const createdId = await createPermit({
        permitType,
        dateKey,
        shift,
        locationArea,
        machineNumber,
        workDescription,
        issuerName,
        issuerEmail: cleanIssuerEmail,
        issuingDepartment,
        receiverName,
        receiverContractor: resolvedContractor,
        receiverMobile: cleanMobile,
        approverMobile: cleanApproverMobile,
        ppeCheckedIds: checkedIds,
        customPpeItems: selectedCustomPpe,
        precautionsCheckedIds: precautionIds,
        customPrecautions: selectedCustomPrecautions,
        fireWatchName: cleanFireWatch,
        durationHours,
        lotoPhoto,
        areaPhoto,
        issuerSignature,
        receiverSignature,
        isolatorSignature:
          permitType === PermitType.GENERAL_WORK ||
          permitType === PermitType.HEIGHT_WORK ||
          permitType === PermitType.HOT_WORK ||
          permitType === PermitType.CONFINED_SPACE
            ? isolatorSignature
            : null,
        generalForm: permitType === PermitType.GENERAL_WORK ? generalForm : undefined,
        heightForm: permitType === PermitType.HEIGHT_WORK ? heightForm : undefined,
        hotForm: permitType === PermitType.HOT_WORK ? hotForm : undefined,
        confinedForm: permitType === PermitType.CONFINED_SPACE ? confinedForm : undefined,
      });
      const finalPdfData = buildPdfSnapshot(createdId, false) ?? undefined;
      setReviewData(null);
      clearPermitDraft();
      onDraftChanged?.();
      onCreated(
        createdId,
        {
          permitNumber: createdId,
          permitType,
          dateKey,
          shift,
          locationArea,
          machineNumber: machineNumber.trim(),
          workDescription: workDescription.trim(),
          issuerName: issuerName.trim(),
          issuerEmail: cleanIssuerEmail,
          issuingDepartment,
          receiverName: receiverName.trim(),
          receiverContractor: resolvedContractor,
          receiverMobile: cleanMobile,
          approverRole,
          approverMobile: cleanApproverMobile,
          ppeCount: checkedIds.length + selectedCustomPpe.length,
          precautionsCheckedIds: precautionIds,
          customPrecautions: selectedCustomPrecautions,
          fireWatchName: cleanFireWatch,
          durationHours,
        },
        finalPdfData,
      );
    } catch (err) {
      setReviewData(null);
      setFormError(err instanceof Error ? err.message : 'Failed to issue permit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSaveDraft() {
    setFormError(null);
    const result = savePermitDraft({
      permitType,
      dateKey,
      shift,
      durationHours,
      selectedDepartment,
      selectedSubArea,
      machineNumber,
      workDescription,
      issuerName,
      issuerEmail: normalizeBritanniaId(issuerEmail),
      issuingDepartment,
      receiverName,
      receiverContractor,
      customContractor,
      receiverMobile,
      approverMobile,
      checkedPpe,
      customPpeItems,
      checkedPrecautions,
      customPrecautions,
      fireWatchName,
      lotoPhoto,
      areaPhoto,
      issuerSignature,
      receiverSignature,
      isolatorSignature,
      generalForm,
      heightForm,
      hotForm,
      confinedForm,
    });

    if (!result.ok) {
      setFormError('Could not save draft in browser storage.');
      return;
    }

    setDraftSavedAt(result.savedAt);
    const msg = result.photosSkipped
      ? 'Draft saved (text & checklists saved; photos were too large for browser storage).'
      : `Draft saved at ${formatDraftTime(result.savedAt)}. You can resume anytime.`;
    setDraftNotice(msg);
    onDraftChanged?.();
    onDraftSaved?.(result.photosSkipped ? 'Draft saved (re-attach photos before issuing).' : 'Permit draft saved.');
  }

  function handleClearDraft() {
    clearPermitDraft();
    setDraftSavedAt(null);
    setDraftNotice(null);
    setPermitType(PermitType.HOT_WORK);
    setDateKey(getLocalDateKey());
    setShift(getCurrentShift());
    setDurationHours(PERMIT_TYPES[PermitType.HOT_WORK].defaultDurationHours);
    setSelectedDepartment('');
    setSelectedSubArea('');
    setMachineNumber('');
    setWorkDescription('');
    setIssuerName('');
    setIssuerEmail(loadVerifiedBritanniaId());
    setIssuingDepartment('');
    setReceiverName('');
    setReceiverContractor('');
    setCustomContractor('');
    setReceiverMobile('');
    setApproverMobile(loadDefaultApproverPhone(getApproverRoleForShift(getCurrentShift())));
    setCheckedPpe({});
    setCustomPpeItems([]);
    setNewCustomPpe('');
    setCheckedPrecautions({});
    setCustomPrecautions([]);
    setNewCustomPrecaution('');
    setFireWatchName('');
    setLotoPhoto(null);
    setAreaPhoto(null);
    setIssuerSignature(null);
    setReceiverSignature(null);
    setIsolatorSignature(null);
    setGeneralForm(createEmptyGeneralPermitForm());
    setHeightForm(createEmptyHeightPermitForm());
    setHotForm(createEmptyHotPermitForm());
    setConfinedForm(createEmptyConfinedPermitForm());
    setFieldErrors({});
    setFormError(null);
    onDraftChanged?.();
    onDraftSaved?.('Saved draft cleared.');
  }

  const nowTimeDisplay = new Date().toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Create New Permit
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Select permit type, verify mandatory PPE, and attach LOTO and work area photo evidence.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#0052CC]" />
            Save Draft
          </button>
          <div className="bg-slate-900 text-white px-4 py-2.5 rounded-lg inline-flex items-center gap-3">
            <span className="text-xs text-slate-300 font-medium">Next Permit ID</span>
            <span className="font-mono text-sm font-semibold tabular-nums tracking-wide">
              {nextPermitNumber}
            </span>
          </div>
        </div>
      </div>

      {draftNotice && (
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-blue-950 font-medium">
            <Save className="w-4 h-4 text-[#0052CC] shrink-0" />
            <span>{draftNotice}</span>
          </div>
          {draftSavedAt && (
            <button
              type="button"
              onClick={handleClearDraft}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Draft
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Step 1: Permit Type Selector */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">1. Permit Type</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Selecting a permit type automatically loads its mandatory PPE checklist below.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PERMIT_TYPE_LIST.map((cfg) => {
              const Icon = PERMIT_ICONS[cfg.type];
              const selected = permitType === cfg.type;
              return (
                <button
                  key={cfg.type}
                  type="button"
                  onClick={() => handlePermitTypeSelect(cfg.type)}
                  className={`text-left p-4 rounded-lg border transition-colors cursor-pointer flex flex-col gap-2 min-h-[112px] ${
                    selected
                      ? 'border-[#0052CC] bg-blue-50/60 ring-1 ring-[#0052CC]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-9 h-9 rounded-md flex items-center justify-center border ${cfg.accentBg} ${cfg.accentText} ${cfg.accentBorder}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-[#0052CC] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{cfg.shortLabel}</div>
                    <div className="text-xs text-slate-600 mt-0.5 leading-snug">
                      {cfg.ppeItems.length} mandatory checks
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{activeConfig.label}:</span>{' '}
            {activeConfig.hazardSummary}
          </p>
        </section>

        {/* Step 2: Smart PPE Checklist (Optional + Custom Add) */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                2. PPE Checklist — {activeConfig.shortLabel}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                Check only applicable items ({totalSelectedCount} selected) · Add custom PPE below if needed
              </p>
            </div>
            <button
              type="button"
              onClick={handleCheckAllPpe}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allPpeChecked ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  Clear All
                </>
              ) : (
                <>
                  <CheckSquare className="w-3.5 h-3.5 text-[#0052CC]" />
                  Select All
                </>
              )}
            </button>
          </div>

          {permitType === PermitType.GENERAL_WORK ? (
            <div className="space-y-4">
              {/* Mandatory Personal Protections Required (matches paper form) */}
              <div className="rounded-lg border-2 border-slate-800 overflow-hidden">
                <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>MANDATORY PERSONAL PROTECTIONS REQUIRED</span>
                  <span className="text-[11px] font-normal text-slate-300">
                    अनिवार्य व्यक्तिगत सुरक्षा उपकरण
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-emerald-50/40">
                  {GENERAL_PPE_MANDATORY_IDS.map((id) => {
                    const item = activeConfig.ppeItems.find((p) => p.id === id);
                    if (!item) return null;
                    const checked = Boolean(checkedPpe[id]);
                    return (
                      <label
                        key={id}
                        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-emerald-50/70 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePpeItem(id)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-emerald-600/60'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{item.label}</div>
                          <div className="text-[11px] text-emerald-800 font-medium">{item.detail}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Risk-Based Additional Protection (with category & item tick boxes) */}
              <div className="rounded-lg border border-slate-300 overflow-hidden">
                <div className="bg-slate-100 border-b border-slate-300 px-4 py-2 text-xs font-bold text-slate-900 flex flex-wrap items-center justify-between gap-2">
                  <span>RISK BASED ADDITIONAL PROTECTION (Tick whichever is applicable)</span>
                  <span className="text-[11px] font-normal text-slate-600">
                    जोखिम आधारित अतिरिक्त सुरक्षा
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200">
                  {GENERAL_PPE_CATEGORIES.map((cat) => {
                    const catIds = cat.items.map((item) => item.id);
                    const selectedCount = catIds.filter((id) => checkedPpe[id]).length;
                    const allCatChecked = selectedCount === catIds.length;
                    const someCatChecked = selectedCount > 0 && !allCatChecked;
                    return (
                      <div key={cat.title} className="flex flex-col bg-white">
                        <button
                          type="button"
                          onClick={() => togglePpeCategory(catIds)}
                          aria-pressed={allCatChecked}
                          className={`px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            allCatChecked
                              ? 'bg-blue-50 hover:bg-blue-100/80'
                              : someCatChecked
                                ? 'bg-blue-50/40 hover:bg-slate-100'
                                : 'bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                allCatChecked
                                  ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                  : someCatChecked
                                    ? 'bg-blue-100 border-[#0052CC] text-[#0052CC]'
                                    : 'bg-white border-slate-400'
                              }`}
                            >
                              {allCatChecked ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : someCatChecked ? (
                                <span className="w-2.5 h-0.5 bg-[#0052CC] rounded-full" />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 leading-tight">
                                {cat.title}
                              </div>
                              <div className="text-[11px] text-slate-500">{cat.hindi}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 tabular-nums shrink-0">
                            {selectedCount}/{catIds.length}
                          </span>
                        </button>
                        <div className="divide-y divide-slate-100 flex-1">
                          {cat.items.map((item) => {
                            const checked = Boolean(checkedPpe[item.id]);
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors ${
                                  checked ? 'bg-blue-50/60' : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePpeItem(item.id)}
                                  className="sr-only"
                                />
                                <span
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                      : 'bg-white border-slate-400'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500">{item.hindi}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {customPpeItems.length > 0 && (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                  {customPpeItems.map((item, idx) => (
                    <div
                      key={`custom-gw-${idx}-${item.label}`}
                      className={`flex items-center gap-3.5 p-3 transition-colors ${
                        item.checked ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleCustomPpe(idx)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-[#0052CC] border-[#0052CC] text-white'
                              : 'bg-white border-slate-400'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 truncate">{item.label}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeCustomPpe(idx)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : permitType === PermitType.HEIGHT_WORK ? (
            <div className="space-y-4">
              <div className="rounded-lg border-2 border-slate-800 overflow-hidden">
                <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>SECTION C-1: PERSONAL PROTECTIVE EQUIPMENTS</span>
                  <span className="text-[11px] font-normal text-amber-300">
                    व्यक्तिगत सुरक्षा उपकरण (Tick applicable PPEs)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-200">
                  {HEIGHT_PPE_COLUMNS.map((col) => {
                    const catIds = col.items.map((item) => item.id);
                    const selectedCount = catIds.filter((id) => checkedPpe[id]).length;
                    const allCatChecked = selectedCount === catIds.length;
                    const someCatChecked = selectedCount > 0 && !allCatChecked;
                    return (
                      <div key={col.title} className="flex flex-col bg-white">
                        <button
                          type="button"
                          onClick={() => togglePpeCategory(catIds)}
                          aria-pressed={allCatChecked}
                          className={`px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            allCatChecked
                              ? 'bg-amber-50 hover:bg-amber-100/80'
                              : someCatChecked
                                ? 'bg-amber-50/40 hover:bg-slate-100'
                                : 'bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                allCatChecked
                                  ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                  : someCatChecked
                                    ? 'bg-blue-100 border-[#0052CC] text-[#0052CC]'
                                    : 'bg-white border-slate-400'
                              }`}
                            >
                              {allCatChecked ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : someCatChecked ? (
                                <span className="w-2.5 h-0.5 bg-[#0052CC] rounded-full" />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 leading-tight">
                                {col.title}
                              </div>
                              <div className="text-[11px] text-slate-500">{col.hindi}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 tabular-nums shrink-0">
                            {selectedCount}/{catIds.length}
                          </span>
                        </button>
                        <div className="divide-y divide-slate-100 flex-1">
                          {col.items.map((item) => {
                            const checked = Boolean(checkedPpe[item.id]);
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                                  checked ? 'bg-amber-50/70' : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePpeItem(item.id)}
                                  className="sr-only"
                                />
                                <span
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                      : 'bg-white border-slate-400'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500">{item.hindi}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        <div className="p-2.5 bg-slate-50 border-t border-slate-200">
                          <input
                            type="text"
                            value={heightForm[col.othersField] ?? ''}
                            onChange={(e) =>
                              setHeightForm({ ...heightForm, [col.othersField]: e.target.value })
                            }
                            maxLength={100}
                            placeholder="Others (अन्य)..."
                            className="w-full min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {customPpeItems.length > 0 && (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                  {customPpeItems.map((item, idx) => (
                    <div
                      key={`custom-hw-${idx}-${item.label}`}
                      className={`flex items-center gap-3.5 p-3 transition-colors ${
                        item.checked ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleCustomPpe(idx)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-[#0052CC] border-[#0052CC] text-white'
                              : 'bg-white border-slate-400'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 truncate">{item.label}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeCustomPpe(idx)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : permitType === PermitType.HOT_WORK ? (
            <div className="space-y-4">
              <div className="rounded-lg border-2 border-slate-800 overflow-hidden">
                <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>SECTION D: PERSONAL PROTECTIVE EQUIPMENT REQUIRED</span>
                  <span className="text-[11px] font-normal text-red-300">
                    आवश्यक व्यक्तिगत सुरक्षा उपकरण (Tick applicable PPEs)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200">
                  {HOT_PPE_COLUMNS.map((col) => {
                    const catIds = col.items.map((item) => item.id);
                    const selectedCount = catIds.filter((id) => checkedPpe[id]).length;
                    const allCatChecked = selectedCount === catIds.length;
                    const someCatChecked = selectedCount > 0 && !allCatChecked;
                    return (
                      <div key={col.title} className="flex flex-col bg-white">
                        <button
                          type="button"
                          onClick={() => togglePpeCategory(catIds)}
                          aria-pressed={allCatChecked}
                          className={`px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            allCatChecked
                              ? 'bg-red-50 hover:bg-red-100/80'
                              : someCatChecked
                                ? 'bg-red-50/40 hover:bg-slate-100'
                                : 'bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                allCatChecked
                                  ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                  : someCatChecked
                                    ? 'bg-blue-100 border-[#0052CC] text-[#0052CC]'
                                    : 'bg-white border-slate-400'
                              }`}
                            >
                              {allCatChecked ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : someCatChecked ? (
                                <span className="w-2.5 h-0.5 bg-[#0052CC] rounded-full" />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 leading-tight">
                                {col.title}
                              </div>
                              <div className="text-[11px] text-slate-500">{col.hindi}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 tabular-nums shrink-0">
                            {selectedCount}/{catIds.length}
                          </span>
                        </button>
                        <div className="divide-y divide-slate-100 flex-1">
                          {col.items.map((item) => {
                            const checked = Boolean(checkedPpe[item.id]);
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors ${
                                  checked ? 'bg-red-50/60' : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePpeItem(item.id)}
                                  className="sr-only"
                                />
                                <span
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                      : 'bg-white border-slate-400'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500">{item.hindi}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                        <div className="p-2.5 bg-slate-50 border-t border-slate-200">
                          <input
                            type="text"
                            value={hotForm[col.othersField] ?? ''}
                            onChange={(e) =>
                              setHotForm({ ...hotForm, [col.othersField]: e.target.value })
                            }
                            maxLength={100}
                            placeholder="Others (अन्य)..."
                            className="w-full min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {customPpeItems.length > 0 && (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                  {customPpeItems.map((item, idx) => (
                    <div
                      key={`custom-ht-${idx}-${item.label}`}
                      className={`flex items-center gap-3.5 p-3 transition-colors ${
                        item.checked ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleCustomPpe(idx)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-[#0052CC] border-[#0052CC] text-white'
                              : 'bg-white border-slate-400'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 truncate">{item.label}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeCustomPpe(idx)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : permitType === PermitType.CONFINED_SPACE ? (
            <div className="space-y-4">
              <div className="rounded-lg border-2 border-slate-800 overflow-hidden">
                <div className="bg-slate-900 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>PERSONAL PROTECTION — CONFINED SPACE</span>
                  <span className="text-[11px] font-normal text-indigo-300">
                    व्यक्तिगत सुरक्षा उपकरण (Tick applicable PPEs)
                  </span>
                </div>
                <div className="bg-indigo-50/70 border-b border-indigo-200 px-4 py-2 text-[11px] text-indigo-950 font-medium">
                  {CONFINED_PERMIT_DOC_META.ppeNotice}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200">
                  {CONFINED_PPE_COLUMNS.map((col) => {
                    const catIds = col.items.map((item) => item.id);
                    const selectedCount = catIds.filter((id) => checkedPpe[id]).length;
                    const allCatChecked = selectedCount === catIds.length;
                    const someCatChecked = selectedCount > 0 && !allCatChecked;
                    return (
                      <div key={col.title} className="flex flex-col bg-white">
                        <button
                          type="button"
                          onClick={() => togglePpeCategory(catIds)}
                          aria-pressed={allCatChecked}
                          className={`px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            allCatChecked
                              ? 'bg-indigo-50 hover:bg-indigo-100/80'
                              : someCatChecked
                                ? 'bg-indigo-50/40 hover:bg-slate-100'
                                : 'bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                allCatChecked
                                  ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                  : someCatChecked
                                    ? 'bg-blue-100 border-[#0052CC] text-[#0052CC]'
                                    : 'bg-white border-slate-400'
                              }`}
                            >
                              {allCatChecked ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : someCatChecked ? (
                                <span className="w-2.5 h-0.5 bg-[#0052CC] rounded-full" />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 leading-tight">
                                {col.title}
                              </div>
                              <div className="text-[11px] text-slate-500">{col.hindi}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 tabular-nums shrink-0">
                            {selectedCount}/{catIds.length}
                          </span>
                        </button>
                        <div className="divide-y divide-slate-100 flex-1">
                          {col.items.map((item) => {
                            const checked = Boolean(checkedPpe[item.id]);
                            return (
                              <label
                                key={item.id}
                                className={`flex items-center gap-3 px-3.5 py-2.5 cursor-pointer transition-colors ${
                                  checked ? 'bg-indigo-50/60' : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePpeItem(item.id)}
                                  className="sr-only"
                                />
                                <span
                                  className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                                      : 'bg-white border-slate-400'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500">{item.hindi}</div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {customPpeItems.length > 0 && (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                  {customPpeItems.map((item, idx) => (
                    <div
                      key={`custom-cs-${idx}-${item.label}`}
                      className={`flex items-center gap-3.5 p-3 transition-colors ${
                        item.checked ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleCustomPpe(idx)}
                          className="sr-only"
                        />
                        <span
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                            item.checked
                              ? 'bg-[#0052CC] border-[#0052CC] text-white'
                              : 'bg-white border-slate-400'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 truncate">{item.label}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeCustomPpe(idx)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
            {activeConfig.ppeItems.map((item) => {
              const checked = Boolean(checkedPpe[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3.5 p-3.5 cursor-pointer transition-colors min-h-[52px] ${
                    checked ? 'bg-emerald-50/50' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePpeItem(item.id)}
                    className="mt-0.5 w-5 h-5 rounded border-slate-300 accent-[#0052CC] shrink-0 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                    <div className="text-xs text-slate-600">{item.detail}</div>
                  </div>
                </label>
              );
            })}
            {customPpeItems.map((item, idx) => (
              <div
                key={`custom-${idx}-${item.label}`}
                className={`flex items-center gap-3.5 p-3.5 transition-colors min-h-[52px] ${
                  item.checked ? 'bg-blue-50/50' : 'bg-white hover:bg-slate-50'
                }`}
              >
                <label className="flex items-center gap-3.5 flex-1 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleCustomPpe(idx)}
                    className="w-5 h-5 rounded border-slate-300 accent-[#0052CC] shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{item.label}</div>
                    <div className="text-xs text-slate-500">Custom PPE added for this permit</div>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={() => removeCustomPpe(idx)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  aria-label={`Remove ${item.label}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          )}

          {/* Add Custom PPE Input */}
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newCustomPpe}
              onChange={(e) => setNewCustomPpe(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomPpe();
                }
              }}
              maxLength={60}
              disabled={customPpeItems.length >= 10}
              placeholder="Add extra PPE (e.g., Ear plugs, Dust mask, Face shield)..."
              className="flex-1 min-h-[42px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC] disabled:bg-slate-100"
            />
            <button
              type="button"
              onClick={handleAddCustomPpe}
              disabled={!newCustomPpe.trim() || customPpeItems.length >= 10}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add PPE
            </button>
          </div>
          {customPpeItems.length >= 10 && (
            <p className="mt-1.5 text-xs text-slate-500">Maximum 10 custom PPE items reached.</p>
          )}
        </section>

        {/* General / Cold Work OR Work at Height Official Form Section OR Standard Safety Precautions */}
        {permitType === PermitType.GENERAL_WORK ? (
          <GeneralPermitFormSection
            value={generalForm}
            onChange={setGeneralForm}
            isolatorSignature={isolatorSignature}
            onIsolatorSignatureChange={setIsolatorSignature}
          />
        ) : permitType === PermitType.HEIGHT_WORK ? (
          <HeightPermitFormSection
            value={heightForm}
            onChange={(next) => {
              setHeightForm(next);
              const accepted = new Set(next.termsAcceptedIndices ?? []);
              if (
                fieldErrors.heightTerms &&
                HEIGHT_MANDATORY_INSTRUCTIONS.every((_, idx) => accepted.has(idx))
              ) {
                setFieldErrors((prev) => {
                  const copy = { ...prev };
                  delete copy.heightTerms;
                  return copy;
                });
              }
            }}
            isolatorSignature={isolatorSignature}
            onIsolatorSignatureChange={setIsolatorSignature}
            termsError={fieldErrors.heightTerms}
          />
        ) : permitType === PermitType.HOT_WORK ? (
          <HotPermitFormSection
            value={hotForm}
            onChange={setHotForm}
            isolatorSignature={isolatorSignature}
            onIsolatorSignatureChange={setIsolatorSignature}
          />
        ) : permitType === PermitType.CONFINED_SPACE ? (
          <ConfinedPermitFormSection
            value={confinedForm}
            onChange={setConfinedForm}
            isolatorSignature={isolatorSignature}
            onIsolatorSignatureChange={setIsolatorSignature}
          />
        ) : (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Safety Precautions — {activeConfig.shortLabel}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Recommended work-site precautions (optional). Select all that apply or add custom precautions below.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md tabular-nums">
                {totalPrecSelectedCount} Selected
              </span>
              <button
                type="button"
                onClick={handleCheckAllPrecautions}
                className="text-xs font-semibold text-[#0052CC] hover:underline cursor-pointer"
              >
                {allPrecChecked ? 'Clear all' : 'Select all'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeConfig.precautions.map((item) => {
              const checked = Boolean(checkedPrecautions[item.id]);
              const isFireWatch = item.id === 'ht_fire_watch';
              return (
                <div
                  key={item.id}
                  className={`rounded-lg border transition-colors ${
                    checked
                      ? 'border-amber-400 bg-amber-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePrecautionItem(item.id)}
                    className="w-full text-left p-3.5 flex items-start gap-3 cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{item.detail}</div>
                    </div>
                  </button>
                  {isFireWatch && checked && (
                    <div className="px-3.5 pb-3.5 pt-0.5">
                      <label
                        htmlFor="fireWatchNameInput"
                        className="block text-xs font-semibold text-amber-950 mb-1"
                      >
                        Fire Watch Person Name
                      </label>
                      <input
                        id="fireWatchNameInput"
                        type="text"
                        value={fireWatchName}
                        onChange={(e) => setFireWatchName(e.target.value)}
                        maxLength={FIELD_LIMITS.personNameMax}
                        placeholder="Enter assigned fire watch name"
                        className="w-full min-h-[40px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {customPrecautions.map((item, idx) => (
              <div
                key={`custom-prec-${idx}-${item.label}`}
                className={`rounded-lg border p-3.5 flex items-start justify-between gap-2 transition-colors ${
                  item.checked
                    ? 'border-[#0052CC] bg-blue-50/60'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCustomPrecaution(idx)}
                  className="flex-1 text-left flex items-start gap-3 cursor-pointer min-w-0"
                >
                  {item.checked ? (
                    <CheckSquare className="w-5 h-5 text-[#0052CC] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 break-words">
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">Custom precaution</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => removeCustomPrecaution(idx)}
                  className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                  aria-label={`Remove ${item.label}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newCustomPrecaution}
              onChange={(e) => setNewCustomPrecaution(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomPrecaution();
                }
              }}
              maxLength={100}
              disabled={customPrecautions.length >= 10}
              placeholder="Add extra precaution (e.g., Inform control room, Keep exit clear)..."
              className="flex-1 min-h-[42px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC] disabled:bg-slate-100"
            />
            <button
              type="button"
              onClick={handleAddCustomPrecaution}
              disabled={!newCustomPrecaution.trim() || customPrecautions.length >= 10}
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add Precaution
            </button>
          </div>
          {customPrecautions.length >= 10 && (
            <p className="mt-1.5 text-xs text-slate-500">Maximum 10 custom precautions reached.</p>
          )}
        </section>
        )}

        {/* Step 3: Key Permit Details */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">3. Permit Details & Personnel</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="permitDate" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Date <span className="text-slate-400 font-normal text-xs">(Issued ~{nowTimeDisplay})</span>
              </label>
              <input
                id="permitDate"
                type="date"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] focus:border-[#0052CC] tabular-nums"
                required
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-1.5">Shift</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SHIFT_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      const prevRole = getApproverRoleForShift(shift);
                      const nextRole = getApproverRoleForShift(opt.code);
                      setShift(opt.code);
                      if (nextRole !== prevRole) {
                        const prevDefault = loadDefaultApproverPhone(prevRole);
                        if (!approverMobile.trim() || approverMobile.trim() === prevDefault) {
                          setApproverMobile(loadDefaultApproverPhone(nextRole));
                        }
                        setFieldErrors((p) => ({ ...p, approverMobile: '' }));
                      }
                    }}
                    className={`min-h-[44px] px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                      shift === opt.code
                        ? 'border-[#0052CC] bg-[#0052CC] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{opt.label}</div>
                    <div
                      className={`text-[10px] tabular-nums ${
                        shift === opt.code ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {opt.hours}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="departmentSelect" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Area / Department <span className="text-red-600">*</span>
              </label>
              <select
                id="departmentSelect"
                value={selectedDepartment}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className={`w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.department ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                <option value="">Select Area / Department...</option>
                {PLANT_ZONES.map((zone) => (
                  <option key={zone.department} value={zone.department}>
                    {zone.department}
                  </option>
                ))}
              </select>
              {fieldErrors.department && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.department}</p>
              )}
            </div>

            <div>
              <label htmlFor="subAreaSelect" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Sub-Area / Equipment <span className="text-red-600">*</span>
              </label>
              <select
                id="subAreaSelect"
                value={selectedSubArea}
                disabled={!selectedDepartment}
                onChange={(e) => {
                  setSelectedSubArea(e.target.value);
                  setFieldErrors((p) => ({ ...p, subArea: '' }));
                }}
                className={`w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed ${
                  fieldErrors.subArea ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                <option value="">
                  {selectedDepartment
                    ? 'Select Sub-Area / Equipment...'
                    : 'Choose Area / Department first'}
                </option>
                {subAreaOptions.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              {fieldErrors.subArea && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.subArea}</p>
              )}
            </div>

            <div>
              <label htmlFor="machineNumber" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Machine Number / Equipment ID <span className="text-red-600">*</span>
              </label>
              <input
                id="machineNumber"
                type="text"
                value={machineNumber}
                onChange={(e) => {
                  setMachineNumber(e.target.value);
                  setFieldErrors((p) => ({ ...p, machineNumber: '' }));
                }}
                maxLength={FIELD_LIMITS.machineNumberMax}
                placeholder="e.g., PKG-WLD-104"
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.machineNumber ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.machineNumber && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.machineNumber}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="workDescription" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Work Description <span className="text-red-600">*</span>
              </label>
              <textarea
                id="workDescription"
                rows={3}
                value={workDescription}
                onChange={(e) => {
                  setWorkDescription(e.target.value);
                  setFieldErrors((p) => ({ ...p, workDescription: '' }));
                }}
                maxLength={FIELD_LIMITS.workDescriptionMax}
                placeholder="Describe exact task scope, tools used, and isolation points..."
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.workDescription ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              <div className="mt-1 flex justify-between text-xs text-slate-500">
                <span className="text-red-700 font-medium">{fieldErrors.workDescription || ''}</span>
                <span className="tabular-nums">
                  {workDescription.length}/{FIELD_LIMITS.workDescriptionMax}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="issuingDepartment" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Issuing Department <span className="text-red-600">*</span>
              </label>
              <select
                id="issuingDepartment"
                value={issuingDepartment}
                onChange={(e) => {
                  const nextDept = e.target.value;
                  setIssuingDepartment(nextDept);
                  setFieldErrors((p) => ({ ...p, issuingDepartment: '' }));
                  const nextTeam = DEPARTMENT_ISSUERS[nextDept] ?? [];
                  if (
                    issuerName.trim() &&
                    COMMON_ISSUERS.some((n) => n.toLowerCase() === issuerName.trim().toLowerCase()) &&
                    !nextTeam.some((n) => n.toLowerCase() === issuerName.trim().toLowerCase())
                  ) {
                    setIssuerName('');
                  }
                }}
                className={`w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.issuingDepartment ? 'border-red-500' : 'border-slate-300'
                }`}
              >
                <option value="">Select issuing department...</option>
                {ISSUING_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {fieldErrors.issuingDepartment && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.issuingDepartment}</p>
              )}
            </div>

            <div>
              <label htmlFor="issuerName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Permit Issuer Name <span className="text-red-600">*</span>
              </label>
              <input
                id="issuerName"
                type="text"
                list="common-issuers-list"
                value={issuerName}
                onChange={(e) => {
                  setIssuerName(e.target.value);
                  setFieldErrors((p) => ({ ...p, issuerName: '' }));
                }}
                maxLength={FIELD_LIMITS.personNameMax}
                placeholder={
                  issuingDepartment && DEPARTMENT_ISSUERS[issuingDepartment]
                    ? `Select ${issuingDepartment} officer or type name`
                    : 'Select or type officer name'
                }
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.issuerName ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              <datalist id="common-issuers-list">
                {(DEPARTMENT_ISSUERS[issuingDepartment] ?? COMMON_ISSUERS).map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {DEPARTMENT_ISSUERS[issuingDepartment] ? (
                <div className="mt-2">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1.5">
                    {issuingDepartment} Team ({DEPARTMENT_ISSUERS[issuingDepartment].length})
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {DEPARTMENT_ISSUERS[issuingDepartment].map((officer) => {
                      const selected = issuerName.trim().toLowerCase() === officer.toLowerCase();
                      return (
                        <button
                          key={officer}
                          type="button"
                          onClick={() => {
                            setIssuerName(officer);
                            setFieldErrors((p) => ({ ...p, issuerName: '' }));
                          }}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#0052CC] bg-blue-50 text-[#0052CC]'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {officer}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Select an Issuing Department above to see its team names, or type any officer name.
                </p>
              )}
              {fieldErrors.issuerName && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.issuerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="issuerEmail" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Issuer Britannia ID (@{BRITANNIA_DOMAIN}) <span className="text-red-600">*</span>
              </label>
              <input
                id="issuerEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={issuerEmail}
                onChange={(e) => {
                  setIssuerEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, issuerEmail: '' }));
                }}
                maxLength={120}
                placeholder={`name@${BRITANNIA_DOMAIN}`}
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.issuerEmail ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.issuerEmail ? (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.issuerEmail}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Compulsory. Only valid <span className="font-mono font-semibold text-slate-700">@{BRITANNIA_DOMAIN}</span> corporate ID is accepted.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="receiverName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Receiver Person Name <span className="text-red-600">*</span>
              </label>
              <input
                id="receiverName"
                type="text"
                value={receiverName}
                onChange={(e) => {
                  setReceiverName(e.target.value);
                  setFieldErrors((p) => ({ ...p, receiverName: '' }));
                }}
                maxLength={FIELD_LIMITS.personNameMax}
                placeholder="Enter person name receiving permit"
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.receiverName ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.receiverName && (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.receiverName}</p>
              )}
            </div>

            <div>
              <label htmlFor="receiverContractor" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Receiver Contractor / Vendor
              </label>
              <select
                id="receiverContractor"
                value={receiverContractor}
                onChange={(e) => {
                  const val = e.target.value;
                  setReceiverContractor(val);
                  if (val !== 'Other') setCustomContractor('');
                  setFieldErrors((p) => ({ ...p, customContractor: '' }));
                }}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              >
                <option value="">Select contractor / vendor (optional)...</option>
                {CONTRACTORS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="Other">Other (Enter vendor name)</option>
              </select>
              {receiverContractor === 'Other' && (
                <div className="mt-2">
                  <input
                    id="customContractor"
                    type="text"
                    value={customContractor}
                    onChange={(e) => {
                      setCustomContractor(e.target.value);
                      setFieldErrors((p) => ({ ...p, customContractor: '' }));
                    }}
                    maxLength={FIELD_LIMITS.personNameMax}
                    placeholder="Type other contractor / vendor name"
                    className={`w-full min-h-[42px] rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                      fieldErrors.customContractor ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {fieldErrors.customContractor && (
                    <p className="mt-1 text-xs font-medium text-red-700">
                      {fieldErrors.customContractor}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="receiverMobile" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Receiver Mobile Number <span className="text-slate-400 font-normal text-xs">(for SMS / WhatsApp)</span>
              </label>
              <input
                id="receiverMobile"
                type="tel"
                inputMode="tel"
                value={receiverMobile}
                onChange={(e) => {
                  setReceiverMobile(sanitizePhoneInput(e.target.value));
                  setFieldErrors((p) => ({ ...p, receiverMobile: '' }));
                }}
                maxLength={20}
                placeholder="e.g., 9876543210 or +91 9876543210"
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.receiverMobile ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.receiverMobile ? (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.receiverMobile}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Stored privately. After issuing, SMS/WhatsApp opens pre-filled with full permit details.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="approverMobile" className="block text-sm font-semibold text-slate-800 mb-1.5">
                {getApproverRoleForShift(shift)} WhatsApp Number{' '}
                <span className="text-slate-400 font-normal text-xs">(for Approval Link)</span>
              </label>
              <input
                id="approverMobile"
                type="tel"
                inputMode="tel"
                value={approverMobile}
                onChange={(e) => {
                  setApproverMobile(sanitizePhoneInput(e.target.value));
                  setFieldErrors((p) => ({ ...p, approverMobile: '' }));
                }}
                maxLength={20}
                placeholder={`Enter ${getApproverRoleForShift(shift)} WhatsApp number`}
                className={`w-full min-h-[44px] rounded-lg border px-3.5 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] ${
                  fieldErrors.approverMobile ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.approverMobile ? (
                <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.approverMobile}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Shift rule: <strong>A, B &amp; G → EHS</strong> · <strong>C → Line Incharge</strong>. Saved as default on this device.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="validityDuration" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Permit Validity Window
              </label>
              <select
                id="validityDuration"
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              >
                <option value={2}>2 hours (Short task)</option>
                <option value={4}>4 hours (High-risk standard)</option>
                <option value={6}>6 hours (Hot work shift)</option>
                <option value={8}>8 hours (Full shift)</option>
                <option value={12}>12 hours (Extended turnaround)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Step 4: Mandatory Photo Evidence */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">4. Mandatory Photo Evidence</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Photos are compressed automatically for rapid upload over factory mobile connections.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PhotoCaptureField
              id="loto-photo"
              label="LOTO (Lockout/Tagout) Photo"
              helperText="Capture locked disconnect switch, valve padlock, and danger tag clearly."
              photo={lotoPhoto}
              onChange={(photo) => {
                setLotoPhoto(photo);
                setFieldErrors((p) => ({ ...p, lotoPhoto: '' }));
              }}
              error={fieldErrors.lotoPhoto}
            />
            <PhotoCaptureField
              id="area-photo"
              label="Work Area Condition Photo"
              helperText="Capture barricaded zone, housekeeping, and fire extinguisher/ventilation setup."
              photo={areaPhoto}
              onChange={(photo) => {
                setAreaPhoto(photo);
                setFieldErrors((p) => ({ ...p, areaPhoto: '' }));
              }}
              error={fieldErrors.areaPhoto}
            />
          </div>
        </section>

        {/* Step 5: Mandatory Digital Signatures (Issuer & Receiver) */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              5. Digital Signatures (Issuer &amp; Receiver)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Dono parties apni finger ya mouse se sign karein. Yeh signatures PDF aur permit record mein save honge.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SignaturePadField
              id="issuer-signature"
              label="Permit Issuer Digital Signature"
              signerRole="Issuer"
              signerName={issuerName}
              helperText={issuerEmail ? `Verified ID: ${issuerEmail}` : 'Permit issuing officer signature.'}
              value={issuerSignature}
              onChange={(sig) => {
                setIssuerSignature(sig);
                if (sig) setFieldErrors((p) => ({ ...p, issuerSignature: '' }));
              }}
              error={fieldErrors.issuerSignature}
            />
            <SignaturePadField
              id="receiver-signature"
              label="Permit Receiver Digital Signature"
              signerRole="Receiver"
              signerName={receiverName}
              helperText={
                receiverContractor === 'Other'
                  ? customContractor.trim() || 'Receiver / vendor acknowledgement.'
                  : receiverContractor || 'Person executing the work.'
              }
              value={receiverSignature}
              onChange={(sig) => {
                setReceiverSignature(sig);
                if (sig) setFieldErrors((p) => ({ ...p, receiverSignature: '' }));
              }}
              error={fieldErrors.receiverSignature}
            />
          </div>
        </section>

        {formError && (
          <div
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 flex items-center gap-2.5"
            role="alert"
          >
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {permitType === PermitType.HEIGHT_WORK && !allHeightTermsAccepted && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-950 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Terms &amp; Conditions compulsory: {heightTermsAcceptedCount} /{' '}
                {HEIGHT_MANDATORY_INSTRUCTIONS.length} accepted. Sabhi points tick karne ke baad hi permit issue hoga.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('height-terms-conditions')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
              className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Go to Terms &amp; Conditions
            </button>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={submitting}
              className="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#0052CC] bg-blue-50 hover:bg-blue-100 text-[#0052CC] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              Save Draft
            </button>
            {draftSavedAt && (
              <button
                type="button"
                onClick={handleClearDraft}
                disabled={submitting}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard
              </button>
            )}
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="min-h-[46px] px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !allHeightTermsAccepted}
              title={
                !allHeightTermsAccepted
                  ? `Accept all ${HEIGHT_MANDATORY_INSTRUCTIONS.length} Terms & Conditions points first`
                  : undefined
              }
              className="min-h-[46px] px-6 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Issuing Permit...' : 'Review & Issue Permit'}
            </button>
          </div>
        </div>
      </form>

      <PermitReviewModal
        data={reviewData}
        submitting={submitting}
        onEdit={() => setReviewData(null)}
        onConfirmIssue={handleConfirmIssue}
      />
    </div>
  );
}
