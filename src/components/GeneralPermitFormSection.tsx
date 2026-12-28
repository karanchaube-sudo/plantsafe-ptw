import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Lock,
  ShieldAlert,
  Utensils,
} from 'lucide-react';
import {
  GENERAL_EXCAVATION_ITEMS,
  GENERAL_LINE_BREAKING_ITEMS,
  GENERAL_MATERIAL_MOVEMENT_ITEMS,
  GENERAL_PERMIT_DOC_META,
  GENERAL_RETENTION_RULES,
  type GeneralCheckItem,
} from '@/src/constants/generalPermit';
import { SignaturePadField } from '@/src/components/SignaturePadField';
import type {
  GeneralPermitFormData,
  PreparedPhoto,
  YesNo,
  YesNoNa,
} from '@/src/types/ptw';

interface GeneralPermitFormSectionProps {
  value: GeneralPermitFormData;
  onChange: (next: GeneralPermitFormData) => void;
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

function CollapsibleCheckGroup({
  title,
  subtitle,
  items,
  values,
  onItemChange,
  defaultOpen = false,
}: {
  title: string;
  subtitle: string;
  items: GeneralCheckItem[];
  values: Record<string, YesNoNa>;
  onItemChange: (key: string, val: YesNoNa) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const answeredCount = items.filter((item) => values[item.key] && values[item.key] !== 'NA').length;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 flex items-center gap-2 flex-wrap">
            <span>{title}</span>
            {answeredCount > 0 && (
              <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[11px] font-semibold text-[#0052CC] tabular-nums">
                {answeredCount} Marked
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {open ? (
          <ChevronUp className="w-4.5 h-4.5 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4.5 h-4.5 text-slate-500 shrink-0" />
        )}
      </button>

      {open && (
        <div className="divide-y divide-slate-200">
          {items.map((item, idx) => (
            <div
              key={item.key}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs sm:text-sm font-medium text-slate-900">
                  <span className="text-slate-400 font-mono mr-1.5">{idx + 1}.</span>
                  {item.label}
                </div>
                {item.hindi && (
                  <div className="text-[11px] text-slate-500 mt-0.5 pl-4">{item.hindi}</div>
                )}
              </div>
              <div className="pl-4 sm:pl-0 self-start sm:self-center">
                <YesNoNaToggle
                  label={item.label}
                  value={values[item.key] ?? 'NA'}
                  onChange={(val) => onItemChange(item.key, val)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function GeneralPermitFormSection({
  value,
  onChange,
  isolatorSignature,
  onIsolatorSignatureChange,
}: GeneralPermitFormSectionProps) {
  const ei = value.energyIsolation;
  const fs = value.foodSafety ?? {};
  const pi = value.postIsolation ?? {};
  const workers = value.workingPersons ?? ['', '', '', ''];

  const updateEi = (patch: Partial<GeneralPermitFormData['energyIsolation']>) => {
    onChange({
      ...value,
      energyIsolation: { ...ei, ...patch },
    });
  };

  const updateFs = (patch: Partial<NonNullable<GeneralPermitFormData['foodSafety']>>) => {
    onChange({
      ...value,
      foodSafety: { ...fs, ...patch },
    });
  };

  const updatePi = (patch: Partial<NonNullable<GeneralPermitFormData['postIsolation']>>) => {
    onChange({
      ...value,
      postIsolation: { ...pi, ...patch },
    });
  };

  const updateWorker = (index: number, name: string) => {
    const next = [...workers];
    while (next.length < 4) next.push('');
    next[index] = name;
    onChange({ ...value, workingPersons: next.slice(0, 4) });
  };

  return (
    <div className="space-y-6">
      {/* Official Form Header & Emergency Void Banner */}
      <section className="bg-white border-2 border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-blue-300 tracking-wide">
              {GENERAL_PERMIT_DOC_META.systemTitle}
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {GENERAL_PERMIT_DOC_META.title}
            </h2>
          </div>
          <div className="text-[11px] font-mono text-slate-300 sm:text-right leading-relaxed">
            <div>DOC ID: {GENERAL_PERMIT_DOC_META.docId}</div>
            <div>
              REV: {GENERAL_PERMIT_DOC_META.rev} · DATE: {GENERAL_PERMIT_DOC_META.date}
            </div>
          </div>
        </div>

        <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 flex items-center gap-2 text-xs font-bold text-red-800">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>NOTE: {GENERAL_PERMIT_DOC_META.emergencyNote}</span>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Information required for concerned department?
              </div>
              <div className="text-[11px] text-slate-500">
                सूचना संबंधित विभाग को दे दी गयी है
              </div>
            </div>
            <YesNoNaToggle
              label="Information required for concerned department"
              includeNa={false}
              value={value.infoToConcernedDept ?? 'YES'}
              onChange={(val) => onChange({ ...value, infoToConcernedDept: val as YesNo })}
            />
          </div>

          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              Name of the Working Persons (कार्यरत कर्मियों के नाम — Optional, up to 4)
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
                    placeholder={`Worker name ${idx + 1}`}
                    className="flex-1 min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Energy Isolation Section */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Energy Isolation (Points 1–4 verified by Engineering Team)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-300">YES / NO / N/A</span>
        </div>

        <div className="divide-y divide-slate-200">
          {/* Point 1: Electrical Isolation */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  1. Equipment Electrically Isolated (Locked Out and Tagged Out)
                </div>
                <div className="text-[11px] text-slate-500">
                  उपकरण से बिजली काट दिया गया है (लॉकआउट और टैग आउट)
                </div>
              </div>
              <div className="w-full lg:w-64 shrink-0">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Electrical Lock Number(s) (लॉक नंबर)
                </label>
                <input
                  type="text"
                  value={ei.electricalLockNo ?? ''}
                  onChange={(e) => updateEi({ electricalLockNo: e.target.value })}
                  maxLength={60}
                  placeholder="e.g., LOTO-E-102"
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-0 sm:pl-4">
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <span className="text-xs font-bold text-slate-700">NORMAL SUPPLY</span>
                <YesNoNaToggle
                  label="Normal Supply"
                  value={ei.normalSupply ?? 'NA'}
                  onChange={(val) => updateEi({ normalSupply: val })}
                />
              </div>
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <span className="text-xs font-bold text-slate-700">BACK UP SUPPLY</span>
                <YesNoNaToggle
                  label="Back Up Supply"
                  value={ei.backupSupply ?? 'NA'}
                  onChange={(val) => updateEi({ backupSupply: val })}
                />
              </div>
            </div>
          </div>

          {/* Point 2: Process Isolation */}
          <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex-1">
              <div className="text-sm font-bold text-slate-900">
                2. Equipment process isolated (valves shut &amp; lock, zero energy state ensured)
              </div>
              <div className="text-[11px] text-slate-500">
                उपकरण प्रक्रिया पृथक शून्य ऊर्जा स्थिति सुनिश्चित की गई
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={ei.processLockNo ?? ''}
                onChange={(e) => updateEi({ processLockNo: e.target.value })}
                maxLength={60}
                placeholder="Process Lock No."
                className="w-44 min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
              <YesNoNaToggle
                label="Process Isolated"
                value={ei.processIsolated ?? 'NA'}
                onChange={(val) => updateEi({ processIsolated: val })}
              />
            </div>
          </div>

          {/* Points 3–6 */}
          {[
            {
              key: 'redDangerTags' as const,
              num: 3,
              label: 'Red danger tags used',
              hindi: 'टैग का इस्तेमाल किया',
            },
            {
              key: 'areaCleaned' as const,
              num: 4,
              label: 'Area cleaned of oil, chemicals, combustibles',
              hindi: 'क्षेत्र को तेल, रसायन, ज्वलनशील पदार्थों से मुक्त किया गया',
            },
            {
              key: 'adjoiningHazardous' as const,
              num: 5,
              label: 'Area adjoining equipment / operations hazardous to this job?',
              hindi: 'आस-पास के उपकरण / संचालन इस कार्य के लिए खतरनाक है?',
            },
            {
              key: 'sparkToolsAllowed' as const,
              num: 6,
              label: 'Can spark producing tools be used (e.g. hammer)?',
              hindi: 'क्या स्पार्क जनरेटिंग टूल्स का इस्तेमाल किया जा सकता है?',
            },
          ].map((row) => (
            <div
              key={row.key}
              className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {row.num}. {row.label}
                </div>
                <div className="text-[11px] text-slate-500">{row.hindi}</div>
              </div>
              <YesNoNaToggle
                label={row.label}
                value={ei[row.key] ?? 'NA'}
                onChange={(val) => updateEi({ [row.key]: val })}
              />
            </div>
          ))}

          {/* Others + Isolator Details & Signature */}
          <div className="p-4 sm:p-5 bg-slate-50/70 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Others (अन्य विवरण — optional)
              </label>
              <input
                type="text"
                value={ei.others ?? ''}
                onChange={(e) => updateEi({ others: e.target.value })}
                maxLength={200}
                placeholder="Any other energy isolation note..."
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Isolator&apos;s Name (लॉक लगाने वाले का नाम)
                  </label>
                  <input
                    type="text"
                    value={ei.isolatorName ?? ''}
                    onChange={(e) => updateEi({ isolatorName: e.target.value })}
                    maxLength={80}
                    placeholder="Enter engineering isolator name"
                    className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Ensured Equipment is Isolated
                    </div>
                    <div className="text-[11px] text-slate-500">
                      सुनिश्चित करें कि इक्विपमेंट में एनर्जी नहीं है
                    </div>
                  </div>
                  <YesNoNaToggle
                    label="Ensured Equipment is Isolated"
                    includeNa={false}
                    value={ei.ensuredIsolated ?? 'YES'}
                    onChange={(val) => updateEi({ ensuredIsolated: val as YesNo })}
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <SignaturePadField
                  id="isolator-signature"
                  label="Isolator's Signature (Optional)"
                  signerRole="Isolator"
                  signerName={ei.isolatorName}
                  helperText="लॉक लगाने वाले का सिग्नेचर"
                  value={isolatorSignature}
                  onChange={onIsolatorSignatureChange}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Special Work Precautions (Collapsible Cards) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4.5 h-4.5 text-[#0052CC]" />
          <h3 className="text-base font-bold text-slate-900">
            Activity-Specific Precautions (Expand if applicable)
          </h3>
        </div>
        <CollapsibleCheckGroup
          title="Line Breaking Precautions"
          subtitle="7 checks · Purging, safety shower, pipeline isolation, depressurization & barricading"
          items={GENERAL_LINE_BREAKING_ITEMS}
          values={value.lineBreaking ?? {}}
          onItemChange={(key, val) =>
            onChange({ ...value, lineBreaking: { ...(value.lineBreaking ?? {}), [key]: val } })
          }
        />
        <CollapsibleCheckGroup
          title="Excavation Precautions"
          subtitle="7 checks · Oxygen check, access/egress, underground utilities, >1.2m confined space & shoring"
          items={GENERAL_EXCAVATION_ITEMS}
          values={value.excavation ?? {}}
          onItemChange={(key, val) =>
            onChange({ ...value, excavation: { ...(value.excavation ?? {}), [key]: val } })
          }
        />
        <CollapsibleCheckGroup
          title="Material Movement Precautions (Not involving height)"
          subtitle="8 checks · Stack height 1.2m, weight limits, walking speed, floor & crane overload check"
          items={GENERAL_MATERIAL_MOVEMENT_ITEMS}
          values={value.materialMovement ?? {}}
          onItemChange={(key, val) =>
            onChange({
              ...value,
              materialMovement: { ...(value.materialMovement ?? {}), [key]: val },
            })
          }
        />
        <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
          <strong>NOTE:</strong> {GENERAL_PERMIT_DOC_META.methodStatementNote}
        </p>
      </section>

      {/* Section E: Food Safety Related Checks */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-emerald-900 text-white px-5 py-3 flex items-center gap-2">
          <Utensils className="w-4 h-4 text-emerald-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold">
            Section E: Food Safety Related Checks (खाद्य सुरक्षा संबंधी जांच)
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                1. Any ingredients and food items are stored nearby?
              </div>
              <div className="text-[11px] text-slate-500">
                कोई भी सामग्री और खाने का सामान पास में रखा हो? (If YES, fill points 2, 3, 4)
              </div>
            </div>
            <YesNoNaToggle
              label="Ingredients and food items nearby"
              includeNa={false}
              value={fs.ingredientsNearby ?? 'NO'}
              onChange={(val) => updateFs({ ingredientsNearby: val as YesNo })}
            />
          </div>

          {[
            {
              key: 'areaCovered' as const,
              num: 2,
              label: 'Area covered or barricaded by tarpaulin or covering cloth',
              hindi: 'तिरपाल या ढकने वाले कपड़े से ढका या बैरिकेड किया हुआ क्षेत्र',
            },
            {
              key: 'tarpaulinClean' as const,
              num: 3,
              label: 'Is tarpaulin or covering material clean?',
              hindi: 'क्या तिरपाल या ढकने वाली सामग्री साफ है?',
            },
            {
              key: 'crossContamination' as const,
              num: 4,
              label: 'Any other chance of cross contamination?',
              hindi: 'क्रॉस संदूषण का कोई अन्य मौका?',
            },
          ].map((row) => (
            <div
              key={row.key}
              className={`px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                fs.ingredientsNearby === 'YES' ? 'bg-amber-50/40' : ''
              }`}
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  {row.num}. {row.label}
                </div>
                <div className="text-[11px] text-slate-500">{row.hindi}</div>
              </div>
              <YesNoNaToggle
                label={row.label}
                value={fs[row.key] ?? 'NA'}
                onChange={(val) => updateFs({ [row.key]: val })}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Post-Isolation / Receiver Verification & Transit LOTO */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Equipment Verification, Transit LOTO &amp; Hand Back
          </h3>
          <p className="text-[11px] text-slate-500">
            Reverse side checks from BRIT/LKO/EHS/LEVEL 4 F-43
          </p>
        </div>
        <div className="divide-y divide-slate-200">
          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Have you pressed the start button?
              </div>
              <div className="text-[11px] text-slate-500">क्या आपने स्टार्ट बटन दबाया है?</div>
            </div>
            <YesNoNaToggle
              label="Pressed start button"
              value={pi.pressedStartButton ?? 'NA'}
              onChange={(val) => updatePi({ pressedStartButton: val })}
            />
          </div>

          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Plant / equipment field inspection carried out by receiver?
              </div>
              <div className="text-[11px] text-slate-500">
                संयंत्र / उपकरण फील्ड निरीक्षण रिसीवर द्वारा किया गया है?
              </div>
            </div>
            <YesNoNaToggle
              label="Field inspection done"
              value={pi.fieldInspectionDone ?? 'YES'}
              onChange={(val) => updatePi({ fieldInspectionDone: val })}
            />
          </div>

          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Read permit, understood precautions &amp; know nearest First Aid location?
              </div>
              <div className="text-[11px] text-slate-500">
                सावधानियों को समझ गया हूँ और निकटतम प्राथमिक चिकित्सा स्थान पता है।
              </div>
            </div>
            <YesNoNaToggle
              label="Understood precautions and First Aid location"
              includeNa={false}
              value={pi.readPermitFirstAid ?? 'YES'}
              onChange={(val) => updatePi({ readPermitFirstAid: val as YesNo })}
            />
          </div>

          <div className="p-4 sm:p-5 space-y-3 bg-slate-50/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Whether Transit LOTO required?
                </div>
                <div className="text-[11px] text-slate-500">क्या ट्रांजिट लोटो की आवश्यकता है?</div>
              </div>
              <YesNoNaToggle
                label="Transit LOTO required"
                includeNa={false}
                value={pi.transitLotoRequired ?? 'NO'}
                onChange={(val) => updatePi({ transitLotoRequired: val as YesNo })}
              />
            </div>

            {pi.transitLotoRequired === 'YES' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <input
                  type="text"
                  value={pi.transitLotoLockNo ?? ''}
                  onChange={(e) => updatePi({ transitLotoLockNo: e.target.value })}
                  maxLength={50}
                  placeholder="Transit LOTO Lock No."
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={pi.transitLotoAppliedBy ?? ''}
                  onChange={(e) => updatePi({ transitLotoAppliedBy: e.target.value })}
                  maxLength={80}
                  placeholder="Transit LOTO Applied By"
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={pi.equipmentLotoLockNo ?? ''}
                  onChange={(e) => updatePi({ equipmentLotoLockNo: e.target.value })}
                  maxLength={50}
                  placeholder="Equipment LOTO Lock No."
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
              </div>
            )}
          </div>

          <div className="px-4 sm:px-5 py-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-slate-800">LOTO Restored / Removed</span>
              <YesNoNaToggle
                label="LOTO Restored / Removed"
                includeNa={false}
                value={pi.lotoRestored}
                onChange={(val) => updatePi({ lotoRestored: val as YesNo })}
              />
            </div>
            <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-xs font-semibold text-slate-800">Critical Checks Done</span>
              <YesNoNaToggle
                label="Critical Checks Done"
                includeNa={false}
                value={pi.criticalChecksDone}
                onChange={(val) => updatePi({ criticalChecksDone: val as YesNo })}
              />
            </div>
          </div>

          <div className="px-4 sm:px-5 py-3 bg-slate-50 text-[11px] text-slate-600">
            <ul className="list-disc pl-4 space-y-0.5">
              {GENERAL_RETENTION_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
