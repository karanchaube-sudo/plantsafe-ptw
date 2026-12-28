import React from 'react';
import {
  AlertTriangle,
  FlaskConical,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  Wind,
} from 'lucide-react';
import {
  CONFINED_ELECTRICAL_ITEMS,
  CONFINED_GENERAL_INSTRUCTIONS,
  CONFINED_IMMOBILIZED_ITEMS,
  CONFINED_MECHANICAL_ITEMS,
  CONFINED_PERMIT_DOC_META,
  CONFINED_PROCESS_ITEMS,
} from '@/src/constants/confinedPermit';
import { SignaturePadField } from '@/src/components/SignaturePadField';
import type {
  ConfinedEntryExitRow,
  ConfinedPermitFormData,
  PreparedPhoto,
  YesNo,
  YesNoNa,
} from '@/src/types/ptw';

interface ConfinedPermitFormSectionProps {
  value: ConfinedPermitFormData;
  onChange: (next: ConfinedPermitFormData) => void;
  isolatorSignature: PreparedPhoto | null;
  onIsolatorSignatureChange: (sig: PreparedPhoto | null) => void;
}

function YesNoNaToggle({
  value,
  onChange,
  includeNa = true,
  label,
}: {
  value?: YesNoNa | YesNo;
  onChange: (val: YesNoNa) => void;
  includeNa?: boolean;
  label: string;
}) {
  const options: YesNoNa[] = includeNa ? ['YES', 'NO', 'NA'] : ['YES', 'NO'];
  return (
    <div
      className="inline-flex rounded-md border border-slate-300 overflow-hidden bg-white shrink-0"
      role="group"
      aria-label={label}
    >
      {options.map((opt) => {
        const active = value === opt;
        const activeCls =
          opt === 'YES'
            ? 'bg-emerald-600 text-white'
            : opt === 'NO'
              ? 'bg-red-600 text-white'
              : 'bg-slate-600 text-white';
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer min-w-[38px] ${
              active ? activeCls : 'text-slate-600 hover:bg-slate-100'
            } ${opt !== options[0] ? 'border-l border-slate-300' : ''}`}
          >
            {opt === 'NA' ? 'N/A' : opt}
          </button>
        );
      })}
    </div>
  );
}

export function ConfinedPermitFormSection({
  value,
  onChange,
  isolatorSignature,
  onIsolatorSignatureChange,
}: ConfinedPermitFormSectionProps) {
  const iso = value.isolation;
  const chk = value.checks;
  const gas = value.gasTest;
  const workers = value.workingPersons ?? ['', '', '', ''];
  const logRows = value.entryExitLog ?? [];
  const hb = value.handBack ?? {};

  const updateIso = (patch: Partial<ConfinedPermitFormData['isolation']>) => {
    onChange({ ...value, isolation: { ...iso, ...patch } });
  };

  const updateChk = (patch: Partial<ConfinedPermitFormData['checks']>) => {
    onChange({ ...value, checks: { ...chk, ...patch } });
  };

  const updateGas = (patch: Partial<ConfinedPermitFormData['gasTest']>) => {
    onChange({ ...value, gasTest: { ...gas, ...patch } });
  };

  const updateHb = (patch: Partial<NonNullable<ConfinedPermitFormData['handBack']>>) => {
    onChange({ ...value, handBack: { ...hb, ...patch } });
  };

  const updateWorker = (idx: number, name: string) => {
    const next = [...workers];
    while (next.length < 4) next.push('');
    next[idx] = name;
    onChange({ ...value, workingPersons: next.slice(0, 4) });
  };

  const addLogRow = () => {
    if (logRows.length >= 15) return;
    onChange({
      ...value,
      entryExitLog: [
        ...logRows,
        { name: '', entryTime: '', exitTime: '', turnNo: '', workingCondition: '' },
      ],
    });
  };

  const updateLogRow = (idx: number, patch: Partial<ConfinedEntryExitRow>) => {
    const next = logRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onChange({ ...value, entryExitLog: next });
  };

  const removeLogRow = (idx: number) => {
    onChange({ ...value, entryExitLog: logRows.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-6">
      {/* Official Header & Plant Operating Details */}
      <section className="bg-white border-2 border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-indigo-300 tracking-wide">
              {CONFINED_PERMIT_DOC_META.systemTitle}
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Wind className="w-5 h-5 text-indigo-400 shrink-0" />
              {CONFINED_PERMIT_DOC_META.title}
            </h2>
            <div className="text-[11px] text-slate-300">{CONFINED_PERMIT_DOC_META.level}</div>
          </div>
          <div className="text-[11px] font-mono text-slate-300 sm:text-right leading-relaxed">
            <div>DOC ID: {CONFINED_PERMIT_DOC_META.docId}</div>
            <div>
              REV: {CONFINED_PERMIT_DOC_META.rev} · DATE: {CONFINED_PERMIT_DOC_META.date}
            </div>
          </div>
        </div>

        <div className="bg-indigo-50 border-b border-indigo-200 px-5 py-2.5 flex items-start gap-2 text-xs font-bold text-indigo-950">
          <AlertTriangle className="w-4 h-4 shrink-0 text-indigo-700 mt-0.5" />
          <span>{CONFINED_PERMIT_DOC_META.notice}</span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">PLANT OPERATING?</div>
                <div className="text-[11px] text-slate-500">क्या प्लांट चालू है?</div>
              </div>
              <YesNoNaToggle
                label="Plant Operating"
                includeNa={false}
                value={value.plantOperating ?? 'NO'}
                onChange={(val) => onChange({ ...value, plantOperating: val as YesNo })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Available From (AM/PM)
                </label>
                <input
                  type="text"
                  value={value.availableFrom ?? ''}
                  onChange={(e) => onChange({ ...value, availableFrom: e.target.value })}
                  maxLength={30}
                  placeholder="e.g., 09:00 AM"
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Available Up To (AM/PM)
                </label>
                <input
                  type="text"
                  value={value.availableUpTo ?? ''}
                  onChange={(e) => onChange({ ...value, availableUpTo: e.target.value })}
                  maxLength={30}
                  placeholder="e.g., 01:00 PM"
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Confined Space to be Entered (Precisely what &amp; where?)
            </label>
            <input
              type="text"
              value={value.confinedSpaceDesc ?? ''}
              onChange={(e) => onChange({ ...value, confinedSpaceDesc: e.target.value })}
              maxLength={200}
              placeholder="e.g., Flour Silo #7 interior — bottom discharge cone & level sensor port"
              className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            />
          </div>
        </div>
      </section>

      {/* Equipment Preparation & Isolation (Items 1–4) */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Equipment Preparation &amp; Isolation Checklist (Items 1–4)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-300">YES / NO / N/A</span>
        </div>

        <div className="divide-y divide-slate-200">
          {/* 1. Electrical Isolation */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900">
                1. Equipment Electrically Isolated (LOTO ensured)
              </div>
              <input
                type="text"
                value={iso.elecLockTagNo ?? ''}
                onChange={(e) => updateIso({ elecLockTagNo: e.target.value })}
                maxLength={60}
                placeholder="LOTO Lock & Tag No."
                className="sm:w-52 min-h-[36px] rounded-lg border border-slate-300 px-3 py-1 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CONFINED_ELECTRICAL_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs font-semibold text-slate-800">{item.label}</span>
                  <YesNoNaToggle
                    label={item.label}
                    value={iso[item.key as keyof typeof iso] as YesNoNa}
                    onChange={(val) => updateIso({ [item.key]: val })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 2. Mechanical Isolation */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900">
                2. Equipment Mechanically Isolated (LOTO ensured)
              </div>
              <input
                type="text"
                value={iso.mechLockTagNo ?? ''}
                onChange={(e) => updateIso({ mechLockTagNo: e.target.value })}
                maxLength={60}
                placeholder="LOTO Lock & Tag No."
                className="sm:w-52 min-h-[36px] rounded-lg border border-slate-300 px-3 py-1 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
              {CONFINED_MECHANICAL_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {item.label}
                  </span>
                  <YesNoNaToggle
                    label={item.label}
                    value={iso[item.key as keyof typeof iso] as YesNoNa}
                    onChange={(val) => updateIso({ [item.key]: val })}
                  />
                </div>
              ))}
            </div>
            {iso.mechOther === 'YES' && (
              <input
                type="text"
                value={iso.mechOtherDetail ?? ''}
                onChange={(e) => updateIso({ mechOtherDetail: e.target.value })}
                maxLength={120}
                placeholder="Specify other mechanical isolation..."
                className="w-full min-h-[36px] rounded-lg border border-slate-300 px-3 py-1 text-xs"
              />
            )}
          </div>

          {/* 3. Equipment Immobilized */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="text-sm font-bold text-slate-900">3. Equipment Immobilized</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CONFINED_IMMOBILIZED_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {item.label}
                  </span>
                  <YesNoNaToggle
                    label={item.label}
                    value={iso[item.key as keyof typeof iso] as YesNoNa}
                    onChange={(val) => updateIso({ [item.key]: val })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Process Isolated */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="text-sm font-bold text-slate-900">4. Process Isolated</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CONFINED_PROCESS_ITEMS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {item.label}
                  </span>
                  <YesNoNaToggle
                    label={item.label}
                    value={iso[item.key as keyof typeof iso] as YesNoNa}
                    onChange={(val) => updateIso({ [item.key]: val })}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={iso.procBlindsCount ?? ''}
                onChange={(e) => updateIso({ procBlindsCount: e.target.value })}
                maxLength={60}
                placeholder="No. of blinds applied (if Line Blind = YES)"
                className="min-h-[36px] rounded-lg border border-slate-300 px-3 py-1 text-xs"
              />
              <input
                type="text"
                value={iso.procLotoDetails ?? ''}
                onChange={(e) => updateIso({ procLotoDetails: e.target.value })}
                maxLength={140}
                placeholder="Specify LOTO lock/tag details..."
                className="min-h-[36px] rounded-lg border border-slate-300 px-3 py-1 text-xs"
              />
            </div>

            {/* Authorised Person / Isolator Signature */}
            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Authorised Person / Isolator Name
                </label>
                <input
                  type="text"
                  value={iso.isolatorName ?? ''}
                  onChange={(e) => updateIso({ isolatorName: e.target.value })}
                  maxLength={80}
                  placeholder="Enter authorised isolating person name"
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <SignaturePadField
                  id="confined-isolator-signature"
                  label="Authorised Person Signature (Optional)"
                  signerRole="Isolator"
                  signerName={iso.isolatorName}
                  helperText="आइसोलेटर / अधिकृत व्यक्ति के हस्ताक्षर"
                  value={isolatorSignature}
                  onChange={onIsolatorSignatureChange}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Readiness Checks (Items 5–9) & Gas Test (Item 10) */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-indigo-900 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-indigo-300 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Safety Readiness (Items 5–9) &amp; Gas Test (Item 10)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-indigo-200">Mandatory Check</span>
        </div>

        <div className="divide-y divide-slate-200">
          {[
            {
              key: 'washedPurgedFreeOfToxic' as const,
              label: '5. Equipment washed / steamed out, purged and free of toxic gases?',
            },
            {
              key: 'residualMaterialsRemoved' as const,
              label: '6. Are all residual materials removed?',
            },
            {
              key: 'lowVoltageLighting24V' as const,
              label: '7. If portable lighting used, are they low voltage (24V hand lamp) type?',
            },
          ].map((row) => (
            <div
              key={row.key}
              className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <span className="text-xs sm:text-sm font-semibold text-slate-900">{row.label}</span>
              <YesNoNaToggle
                label={row.label}
                value={chk[row.key] ?? 'NA'}
                onChange={(val) => updateChk({ [row.key]: val })}
              />
            </div>
          ))}

          {/* Item 8: Man-hole watch */}
          <div className="p-4 sm:p-5 space-y-2.5 bg-amber-50/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                8. Man-hole watch is mandatory — Mention Name Here
              </span>
              <YesNoNaToggle
                label="Man-hole watch assigned"
                value={chk.manholeWatchAssigned ?? 'YES'}
                onChange={(val) => updateChk({ manholeWatchAssigned: val })}
              />
            </div>
            <input
              type="text"
              value={chk.manholeWatchName ?? value.holeWatcherName ?? ''}
              onChange={(e) => {
                const name = e.target.value;
                onChange({
                  ...value,
                  holeWatcherName: name,
                  checks: { ...chk, manholeWatchName: name },
                });
              }}
              maxLength={80}
              placeholder="Enter dedicated Man-hole Watch / Hole Watcher name"
              className="w-full min-h-[40px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm"
            />
          </div>

          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-xs sm:text-sm font-semibold text-slate-900">
              9. Are all surrounding conditions including weather &amp; wind direction safe for entry?
            </span>
            <YesNoNaToggle
              label="Surrounding conditions safe"
              value={chk.surroundingConditionsSafe ?? 'YES'}
              onChange={(val) => updateChk({ surroundingConditionsSafe: val })}
            />
          </div>

          {/* Item 10: Gas Test */}
          <div className="p-4 sm:p-5 space-y-3 bg-slate-50/70">
            <div className="text-sm font-bold text-slate-900">
              10. Gas Test Results (गैस परीक्षण)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">COMBUSTIBLES (% LEL)</span>
                  <YesNoNaToggle
                    label="Combustibles safe"
                    value={gas.combustiblesSafe ?? 'NA'}
                    onChange={(val) => updateGas({ combustiblesSafe: val })}
                  />
                </div>
                <input
                  type="text"
                  value={gas.combustiblesLel ?? ''}
                  onChange={(e) => updateGas({ combustiblesLel: e.target.value })}
                  maxLength={25}
                  placeholder="e.g., 0% LEL"
                  className="w-full min-h-[36px] rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">TOXIC (&lt; TLV / MSDS)</span>
                  <YesNoNaToggle
                    label="Toxic gas safe"
                    value={gas.toxicSafe ?? 'NA'}
                    onChange={(val) => updateGas({ toxicSafe: val })}
                  />
                </div>
                <input
                  type="text"
                  value={gas.toxicLevel ?? ''}
                  onChange={(e) => updateGas({ toxicLevel: e.target.value })}
                  maxLength={40}
                  placeholder="e.g., Nil / < TLV"
                  className="w-full min-h-[36px] rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">OXYGEN (20.5%–23%)</span>
                  <YesNoNaToggle
                    label="Oxygen safe"
                    value={gas.oxygenSafe ?? 'NA'}
                    onChange={(val) => updateGas({ oxygenSafe: val })}
                  />
                </div>
                <input
                  type="text"
                  value={gas.oxygenPct ?? ''}
                  onChange={(e) => updateGas({ oxygenPct: e.target.value })}
                  maxLength={25}
                  placeholder="e.g., 20.9%"
                  className="w-full min-h-[36px] rounded border border-slate-300 px-2.5 py-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rescue Plan & Working Team */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-700 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Rescue Plan &amp; Working Team (बचाव योजना और कार्यरत टीम)
          </h3>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-2 bg-indigo-50/60 border border-indigo-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">Rescue Plan Prepared &amp; Attached?</div>
                <div className="text-[11px] text-slate-600">Hard copy with receiver</div>
              </div>
              <YesNoNaToggle
                label="Rescue plan attached"
                includeNa={false}
                value={value.rescuePlanAttached ?? 'YES'}
                onChange={(val) => onChange({ ...value, rescuePlanAttached: val as YesNo })}
              />
            </div>
            <div className="flex items-center justify-between gap-2 bg-indigo-50/60 border border-indigo-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Team &amp; Hole Watcher Understood Rescue Plan?
                </div>
                <div className="text-[11px] text-slate-600">बचाव योजना समझी गई</div>
              </div>
              <YesNoNaToggle
                label="Rescue plan understood"
                includeNa={false}
                value={value.rescuePlanUnderstood ?? 'YES'}
                onChange={(val) => onChange({ ...value, rescuePlanUnderstood: val as YesNo })}
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              Names of Authorized Personnel Working in Confined Space (1 to 4)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400 w-5">{idx + 1}.</span>
                  <input
                    type="text"
                    value={workers[idx] ?? ''}
                    onChange={(e) => updateWorker(idx, e.target.value)}
                    maxLength={80}
                    placeholder={`Authorized worker ${idx + 1}`}
                    className="flex-1 min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Entry / Exit Register & Hand Back */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-800 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Entry / Exit Register (Hole Watcher) &amp; PTW Hand Back
            </h3>
          </div>
          <button
            type="button"
            onClick={addLogRow}
            disabled={logRows.length >= 15}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Entry Row ({logRows.length}/15)
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {logRows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
              No entry/exit rows logged yet. Tap &ldquo;Add Entry Row&rdquo; to digitally record confined space entry/exit times (optional at permit issue).
            </div>
          ) : (
            <div className="space-y-2.5">
              {logRows.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                >
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateLogRow(idx, { name: e.target.value })}
                    maxLength={60}
                    placeholder={`${idx + 1}. Name`}
                    className="sm:col-span-3 min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  />
                  <input
                    type="text"
                    value={row.entryTime ?? ''}
                    onChange={(e) => updateLogRow(idx, { entryTime: e.target.value })}
                    maxLength={20}
                    placeholder="Entry Time"
                    className="sm:col-span-2 min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={row.exitTime ?? ''}
                    onChange={(e) => updateLogRow(idx, { exitTime: e.target.value })}
                    maxLength={20}
                    placeholder="Exit Time"
                    className="sm:col-span-2 min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={row.turnNo ?? ''}
                    onChange={(e) => updateLogRow(idx, { turnNo: e.target.value })}
                    maxLength={15}
                    placeholder="Turn #"
                    className="sm:col-span-1 min-h-[34px] rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={row.workingCondition ?? ''}
                    onChange={(e) => updateLogRow(idx, { workingCondition: e.target.value })}
                    maxLength={60}
                    placeholder="Working condition"
                    className="sm:col-span-3 min-h-[34px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeLogRow(idx)}
                    aria-label={`Remove row ${idx + 1}`}
                    className="sm:col-span-1 p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Hand Back / Cancellation */}
          <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                PTW Handed Over By (optional)
              </label>
              <input
                type="text"
                value={hb.handedOverBy ?? ''}
                onChange={(e) => updateHb({ handedOverBy: e.target.value })}
                maxLength={80}
                placeholder="Name handing over permit"
                className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                PTW Cancelled / Closed By (optional)
              </label>
              <input
                type="text"
                value={hb.cancelledBy ?? ''}
                onChange={(e) => updateHb({ cancelledBy: e.target.value })}
                maxLength={80}
                placeholder="Name cancelling / closing permit"
                className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-[11px] text-slate-600">
            <div className="font-bold text-slate-800 mb-1">General Instructions:</div>
            <ul className="list-disc pl-4 space-y-0.5">
              {CONFINED_GENERAL_INSTRUCTIONS.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
