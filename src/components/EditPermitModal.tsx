import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckSquare,
  LogIn,
  PencilLine,
  Plus,
  Square,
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
  parsePlantLocation,
} from '@/src/constants/ptw';
import { isAuthorizedUser } from '@/src/lib/firebase';
import { fetchPermitContacts, updatePermit } from '@/src/lib/ptwService';
import {
  isValidPhoneNumber,
  loadDefaultApproverPhone,
  sanitizePhoneInput,
  saveDefaultApproverPhone,
} from '@/src/lib/smsUtils';
import { PermitType, ShiftCode, type PermitRecord } from '@/src/types/ptw';

interface EditPermitModalProps {
  permit: PermitRecord | null;
  user: User | null;
  onSignIn: () => Promise<void>;
  onClose: () => void;
  onUpdated: (permitNumber: string) => void;
}

export function EditPermitModal({
  permit,
  user,
  onSignIn,
  onClose,
  onUpdated,
}: EditPermitModalProps) {
  const [permitType, setPermitType] = useState<PermitType>(PermitType.HOT_WORK);
  const [shift, setShift] = useState<ShiftCode>(ShiftCode.A);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSubArea, setSelectedSubArea] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [machineNumber, setMachineNumber] = useState('');
  const [workDescription, setWorkDescription] = useState('');
  const [issuerName, setIssuerName] = useState('');
  const [issuingDepartment, setIssuingDepartment] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverContractor, setReceiverContractor] = useState('');
  const [customContractor, setCustomContractor] = useState('');
  const [receiverMobile, setReceiverMobile] = useState('');
  const [approverMobile, setApproverMobile] = useState('');
  const [checkedPpe, setCheckedPpe] = useState<Record<string, boolean>>({});
  const [customPpeItems, setCustomPpeItems] = useState<string[]>([]);
  const [newCustomPpe, setNewCustomPpe] = useState('');
  const [checkedPrecautions, setCheckedPrecautions] = useState<Record<string, boolean>>({});
  const [customPrecautions, setCustomPrecautions] = useState<string[]>([]);
  const [newCustomPrecaution, setNewCustomPrecaution] = useState('');
  const [fireWatchName, setFireWatchName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!permit) return;
    setPermitType(permit.permitType);
    setShift(permit.shift);
    setMachineNumber(permit.machineNumber);
    setWorkDescription(permit.workDescription);
    setIssuerName(permit.issuerName);
    setIssuingDepartment(permit.issuingDepartment ?? '');
    setReceiverName(permit.receiverName);
    const existingContractor = (permit.receiverContractor ?? '').trim();
    if (!existingContractor) {
      setReceiverContractor('');
      setCustomContractor('');
    } else if (CONTRACTORS.some((c) => c.toLowerCase() === existingContractor.toLowerCase())) {
      setReceiverContractor(
        CONTRACTORS.find((c) => c.toLowerCase() === existingContractor.toLowerCase()) || existingContractor,
      );
      setCustomContractor('');
    } else {
      setReceiverContractor('Other');
      setCustomContractor(existingContractor);
    }

    const parsed = parsePlantLocation(permit.locationArea);
    const matchingZone = PLANT_ZONES.find((z) => z.department === parsed.department);
    if (matchingZone) {
      setSelectedDepartment(matchingZone.department);
      setSelectedSubArea(
        matchingZone.subAreas.includes(parsed.subArea)
          ? parsed.subArea
          : matchingZone.subAreas[0] ?? '',
      );
      setCustomLocation('');
    } else {
      setSelectedDepartment('');
      setSelectedSubArea('');
      setCustomLocation(permit.locationArea);
    }

    const initialChecked: Record<string, boolean> = {};
    for (const id of permit.ppeCheckedIds) {
      initialChecked[id] = true;
    }
    setCheckedPpe(initialChecked);
    setCustomPpeItems(permit.customPpeItems ?? []);
    setNewCustomPpe('');

    const initialPrecChecked: Record<string, boolean> = {};
    for (const id of permit.precautionsCheckedIds ?? []) {
      initialPrecChecked[id] = true;
    }
    setCheckedPrecautions(initialPrecChecked);
    setCustomPrecautions(permit.customPrecautions ?? []);
    setNewCustomPrecaution('');
    setFireWatchName(permit.fireWatchName ?? '');
    setReceiverMobile('');
    setApproverMobile(loadDefaultApproverPhone(getApproverRoleForShift(permit.shift)));
    setError(null);

    if (isAuthorizedUser(user)) {
      let cancelled = false;
      fetchPermitContacts(permit.id).then((contacts) => {
        if (!cancelled) {
          setReceiverMobile(contacts.receiverMobile);
          if (contacts.approverMobile) {
            setApproverMobile(contacts.approverMobile);
          }
        }
      });
      return () => {
        cancelled = true;
      };
    }
  }, [permit, user]);

  if (!permit) return null;

  const activeConfig = PERMIT_TYPES[permitType];
  const activeZone = PLANT_ZONES.find((z) => z.department === selectedDepartment) ?? null;
  const subAreaOptions = activeZone?.subAreas ?? [];

  function handleDepartmentChange(nextDept: string) {
    setSelectedDepartment(nextDept);
    const zone = PLANT_ZONES.find((z) => z.department === nextDept);
    setSelectedSubArea(zone && zone.subAreas.length === 1 ? zone.subAreas[0] : '');
    if (nextDept) setCustomLocation('');
  }

  function handlePermitTypeChange(nextType: PermitType) {
    setPermitType(nextType);
    setCheckedPpe({});
    setCheckedPrecautions({});
  }

  function handleAddCustomPpe() {
    const trimmed = newCustomPpe.trim().slice(0, 60);
    if (!trimmed || customPpeItems.length >= 10) return;
    setCustomPpeItems((prev) => [...prev, trimmed]);
    setNewCustomPpe('');
  }

  function handleRemoveCustomPpe(idx: number) {
    setCustomPpeItems((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleAddCustomPrecaution() {
    const trimmed = newCustomPrecaution.trim().slice(0, 100);
    if (!trimmed || customPrecautions.length >= 10) return;
    setCustomPrecautions((prev) => [...prev, trimmed]);
    setNewCustomPrecaution('');
  }

  function handleRemoveCustomPrecaution(idx: number) {
    setCustomPrecautions((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!permit) return;
    setError(null);

    if (!user) {
      setError('Please sign in with Google to save changes.');
      return;
    }

    const locationArea = selectedDepartment
      ? formatPlantLocation(selectedDepartment, selectedSubArea)
      : customLocation.trim();

    if (selectedDepartment && !selectedSubArea) {
      setError('Please select a Sub-Area / Equipment option.');
      return;
    }
    if (locationArea.length < FIELD_LIMITS.locationAreaMin) {
      setError('Please select or enter a valid Location / Area.');
      return;
    }
    if (receiverContractor === 'Other' && customContractor.trim().length < 2) {
      setError('Enter the custom contractor / vendor name.');
      return;
    }
    if (receiverMobile.trim() && !isValidPhoneNumber(receiverMobile)) {
      setError('Enter a valid receiver mobile number (7–15 digits).');
      return;
    }
    if (approverMobile.trim() && !isValidPhoneNumber(approverMobile)) {
      setError('Enter a valid approver WhatsApp number (7–15 digits).');
      return;
    }

    const ppeCheckedIds = activeConfig.ppeItems
      .filter((item) => checkedPpe[item.id])
      .map((item) => item.id);
    const precautionsCheckedIds = activeConfig.precautions
      .filter((item) => checkedPrecautions[item.id])
      .map((item) => item.id);
    const resolvedContractor =
      receiverContractor === 'Other' ? customContractor.trim() : receiverContractor.trim();
    const cleanApproverMobile = sanitizePhoneInput(approverMobile).trim();
    const approverRole = getApproverRoleForShift(shift);
    if (cleanApproverMobile && isValidPhoneNumber(cleanApproverMobile)) {
      saveDefaultApproverPhone(approverRole, cleanApproverMobile);
    }

    setSaving(true);
    try {
      await updatePermit(permit.id, {
        permitType,
        shift,
        locationArea,
        machineNumber,
        workDescription,
        issuerName,
        issuingDepartment,
        receiverName,
        receiverContractor: resolvedContractor,
        receiverMobile: sanitizePhoneInput(receiverMobile).trim(),
        approverMobile: cleanApproverMobile,
        ppeCheckedIds,
        customPpeItems,
        precautionsCheckedIds,
        customPrecautions,
        fireWatchName: checkedPrecautions.ht_fire_watch ? fireWatchName : '',
      });
      onUpdated(permit.permitNumber);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save permit updates.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto p-3 sm:p-6 flex items-start justify-center no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-permit-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <PencilLine className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h2 id="edit-permit-title" className="text-base font-bold leading-tight">
                Edit Permit
              </h2>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {permit.permitNumber}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            aria-label="Close edit dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {!user ? (
            <div className="space-y-3 py-2">
              <p className="text-sm text-slate-700">
                Sign in with your Google account to edit this permit. Any verified team member can update active permit details.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Sign in with Google
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editType" className="block text-xs font-semibold text-slate-700 mb-1">
                    Permit Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="editType"
                    value={permitType}
                    onChange={(e) => handlePermitTypeChange(e.target.value as PermitType)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  >
                    {PERMIT_TYPE_LIST.map((cfg) => (
                      <option key={cfg.type} value={cfg.type}>
                        {cfg.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="editShift" className="block text-xs font-semibold text-slate-700 mb-1">
                    Shift <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="editShift"
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftCode)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  >
                    {SHIFT_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label} ({opt.hours})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editDept" className="block text-xs font-semibold text-slate-700 mb-1">
                    Area / Department <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="editDept"
                    value={selectedDepartment}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  >
                    <option value="">Select department...</option>
                    {PLANT_ZONES.map((zone) => (
                      <option key={zone.department} value={zone.department}>
                        {zone.department}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="editSubArea" className="block text-xs font-semibold text-slate-700 mb-1">
                    Sub-Area / Equipment <span className="text-red-600">*</span>
                  </label>
                  {selectedDepartment ? (
                    <select
                      id="editSubArea"
                      value={selectedSubArea}
                      onChange={(e) => setSelectedSubArea(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    >
                      <option value="">Select sub-area...</option>
                      {subAreaOptions.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="editSubArea"
                      type="text"
                      value={customLocation}
                      onChange={(e) => setCustomLocation(e.target.value)}
                      maxLength={FIELD_LIMITS.locationAreaMax}
                      placeholder="Enter location / area"
                      className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="editMachine" className="block text-xs font-semibold text-slate-700 mb-1">
                  Machine Number / Equipment ID <span className="text-red-600">*</span>
                </label>
                <input
                  id="editMachine"
                  type="text"
                  value={machineNumber}
                  onChange={(e) => setMachineNumber(e.target.value)}
                  maxLength={FIELD_LIMITS.machineNumberMax}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  required
                />
              </div>

              <div>
                <label htmlFor="editDesc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Description <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="editDesc"
                  rows={3}
                  value={workDescription}
                  onChange={(e) => setWorkDescription(e.target.value)}
                  maxLength={FIELD_LIMITS.workDescriptionMax}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editIssuingDept" className="block text-xs font-semibold text-slate-700 mb-1">
                    Issuing Department
                  </label>
                  <select
                    id="editIssuingDept"
                    value={issuingDepartment}
                    onChange={(e) => {
                      const nextDept = e.target.value;
                      setIssuingDepartment(nextDept);
                      const nextTeam = DEPARTMENT_ISSUERS[nextDept] ?? [];
                      if (
                        issuerName.trim() &&
                        COMMON_ISSUERS.some((n) => n.toLowerCase() === issuerName.trim().toLowerCase()) &&
                        !nextTeam.some((n) => n.toLowerCase() === issuerName.trim().toLowerCase())
                      ) {
                        setIssuerName('');
                      }
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  >
                    <option value="">Select department...</option>
                    {ISSUING_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="editIssuer" className="block text-xs font-semibold text-slate-700 mb-1">
                    Permit Issuer Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="editIssuer"
                    type="text"
                    list="edit-issuer-options"
                    value={issuerName}
                    onChange={(e) => setIssuerName(e.target.value)}
                    maxLength={FIELD_LIMITS.personNameMax}
                    placeholder={
                      issuingDepartment && DEPARTMENT_ISSUERS[issuingDepartment]
                        ? `Select ${issuingDepartment} officer`
                        : 'Select or type officer name'
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    required
                  />
                  <datalist id="edit-issuer-options">
                    {(DEPARTMENT_ISSUERS[issuingDepartment] ?? COMMON_ISSUERS).map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                  {DEPARTMENT_ISSUERS[issuingDepartment] ? (
                    <div className="mt-1.5 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                      {DEPARTMENT_ISSUERS[issuingDepartment].map((officer) => {
                        const selected = issuerName.trim().toLowerCase() === officer.toLowerCase();
                        return (
                          <button
                            key={officer}
                            type="button"
                            onClick={() => setIssuerName(officer)}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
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
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Select a department to see team names.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="editReceiver" className="block text-xs font-semibold text-slate-700 mb-1">
                    Receiver Person Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="editReceiver"
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    maxLength={FIELD_LIMITS.personNameMax}
                    placeholder="Enter person name"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="editContractor" className="block text-xs font-semibold text-slate-700 mb-1">
                    Receiver Contractor / Vendor
                  </label>
                  <select
                    id="editContractor"
                    value={receiverContractor}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReceiverContractor(val);
                      if (val !== 'Other') setCustomContractor('');
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  >
                    <option value="">Select contractor (optional)...</option>
                    {CONTRACTORS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                    <option value="Other">Other (Enter vendor name)</option>
                  </select>
                  {receiverContractor === 'Other' && (
                    <input
                      id="editCustomContractor"
                      type="text"
                      value={customContractor}
                      onChange={(e) => setCustomContractor(e.target.value)}
                      maxLength={FIELD_LIMITS.personNameMax}
                      placeholder="Type other vendor name"
                      className="mt-1.5 w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="editReceiverMobile" className="block text-xs font-semibold text-slate-700 mb-1">
                    Receiver Mobile Number
                  </label>
                  <input
                    id="editReceiverMobile"
                    type="tel"
                    inputMode="tel"
                    value={receiverMobile}
                    onChange={(e) => setReceiverMobile(sanitizePhoneInput(e.target.value))}
                    maxLength={20}
                    placeholder="e.g., 9876543210"
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Stored privately for SMS / WhatsApp alerts.
                  </p>
                </div>

                <div>
                  <label htmlFor="editApproverMobile" className="block text-xs font-semibold text-slate-700 mb-1">
                    {getApproverRoleForShift(shift)} WhatsApp Number
                  </label>
                  <input
                    id="editApproverMobile"
                    type="tel"
                    inputMode="tel"
                    value={approverMobile}
                    onChange={(e) => setApproverMobile(sanitizePhoneInput(e.target.value))}
                    maxLength={20}
                    placeholder={`Enter ${getApproverRoleForShift(shift)} WhatsApp no.`}
                    className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    A, B &amp; G → EHS · C → Line Incharge.
                  </p>
                </div>
              </div>

              {/* PPE Checklist */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-3.5 py-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    PPE Checklist (Optional)
                  </span>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {activeConfig.ppeItems.filter((i) => checkedPpe[i.id]).length + customPpeItems.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                  {activeConfig.ppeItems.map((item) => {
                    const checked = Boolean(checkedPpe[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setCheckedPpe((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className={`text-left px-3.5 py-2.5 flex items-center gap-2.5 text-xs transition-colors cursor-pointer ${
                          checked ? 'bg-emerald-50/70' : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={`font-medium ${checked ? 'text-slate-900' : 'text-slate-700'}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
                  {customPpeItems.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {customPpeItems.map((label, idx) => (
                        <span
                          key={`${label}-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-medium text-slate-800"
                        >
                          {label}
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomPpe(idx)}
                            className="text-slate-500 hover:text-red-600 cursor-pointer"
                            aria-label={`Remove ${label}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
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
                      placeholder="Add custom PPE item..."
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomPpe}
                      disabled={!newCustomPpe.trim() || customPpeItems.length >= 10}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Safety Precautions */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-amber-50/70 border-b border-slate-200 px-3.5 py-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Safety Precautions (Optional)
                  </span>
                  <span className="text-xs font-semibold text-amber-800 tabular-nums">
                    {activeConfig.precautions.filter((i) => checkedPrecautions[i.id]).length + customPrecautions.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
                  {activeConfig.precautions.map((item) => {
                    const checked = Boolean(checkedPrecautions[item.id]);
                    const isFireWatch = item.id === 'ht_fire_watch';
                    return (
                      <div
                        key={item.id}
                        className={`transition-colors ${
                          checked ? 'bg-amber-50/70' : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedPrecautions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-xs cursor-pointer"
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-amber-700 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className={`font-medium ${checked ? 'text-slate-900' : 'text-slate-700'}`}>
                            {item.label}
                          </span>
                        </button>
                        {isFireWatch && checked && (
                          <div className="px-3.5 pb-2.5">
                            <input
                              type="text"
                              value={fireWatchName}
                              onChange={(e) => setFireWatchName(e.target.value)}
                              maxLength={FIELD_LIMITS.personNameMax}
                              placeholder="Enter assigned fire watch name"
                              className="w-full min-h-[36px] rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
                  {customPrecautions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {customPrecautions.map((label, idx) => (
                        <span
                          key={`prec-${label}-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-xs font-medium text-slate-800"
                        >
                          {label}
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomPrecaution(idx)}
                            className="text-slate-500 hover:text-red-600 cursor-pointer"
                            aria-label={`Remove ${label}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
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
                      placeholder="Add custom precaution..."
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomPrecaution}
                      disabled={!newCustomPrecaution.trim() || customPrecautions.length >= 10}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
