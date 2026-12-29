import React from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  HardHat,
  Lock,
  ShieldAlert,
  UserCheck,
  Utensils,
} from 'lucide-react';
import {
  HEIGHT_HAZARD_COLUMNS,
  HEIGHT_LADDER_CHECKS,
  HEIGHT_MANDATORY_INSTRUCTIONS,
  HEIGHT_PERMIT_DOC_META,
  HEIGHT_SCAFFOLD_CHECKS,
} from '@/src/constants/heightPermit';
import { SignaturePadField } from '@/src/components/SignaturePadField';
import type {
  HeightPermitFormData,
  PreparedPhoto,
  YesNo,
  YesNoNa,
} from '@/src/types/ptw';

interface HeightPermitFormSectionProps {
  value: HeightPermitFormData;
  onChange: (next: HeightPermitFormData) => void;
  isolatorSignature: PreparedPhoto | null;
  onIsolatorSignatureChange: (sig: PreparedPhoto | null) => void;
  termsError?: string;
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

export function HeightPermitFormSection({
  value,
  onChange,
  isolatorSignature,
  onIsolatorSignatureChange,
  termsError,
}: HeightPermitFormSectionProps) {
  const ei = value.energyIsolation;
  const hazards = value.hazards ?? {};
  const jsa = value.jsa ?? {};
  const access = value.accessEquipment ?? {};
  const ladder = value.ladderChecks ?? {};
  const scaffold = value.scaffoldChecks ?? {};
  const fs = value.foodSafety ?? {};
  const pi = value.postIsolation ?? {};
  const workers = value.workingPersons ?? ['', '', '', '', '', ''];
  const acceptedTerms = value.termsAcceptedIndices ?? [];
  const totalTerms = HEIGHT_MANDATORY_INSTRUCTIONS.length;
  const allTermsAccepted =
    totalTerms > 0 && HEIGHT_MANDATORY_INSTRUCTIONS.every((_, idx) => acceptedTerms.includes(idx));

  const toggleTerm = (idx: number) => {
    const next = acceptedTerms.includes(idx)
      ? acceptedTerms.filter((n) => n !== idx)
      : [...acceptedTerms, idx].sort((a, b) => a - b);
    onChange({ ...value, termsAcceptedIndices: next });
  };

  const updateEi = (patch: Partial<HeightPermitFormData['energyIsolation']>) => {
    onChange({ ...value, energyIsolation: { ...ei, ...patch } });
  };

  const updateJsa = (patch: Partial<NonNullable<HeightPermitFormData['jsa']>>) => {
    onChange({ ...value, jsa: { ...jsa, ...patch } });
  };

  const updateAccess = (patch: Partial<NonNullable<HeightPermitFormData['accessEquipment']>>) => {
    onChange({ ...value, accessEquipment: { ...access, ...patch } });
  };

  const updateFs = (patch: Partial<NonNullable<HeightPermitFormData['foodSafety']>>) => {
    onChange({ ...value, foodSafety: { ...fs, ...patch } });
  };

  const updatePi = (patch: Partial<NonNullable<HeightPermitFormData['postIsolation']>>) => {
    onChange({ ...value, postIsolation: { ...pi, ...patch } });
  };

  const updateWorker = (index: number, name: string) => {
    const next = [...workers];
    while (next.length < 6) next.push('');
    next[index] = name;
    onChange({ ...value, workingPersons: next.slice(0, 6) });
  };

  return (
    <div className="space-y-6">
      {/* Official Form Header & Section A Extra Fields */}
      <section className="bg-white border-2 border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-amber-300 tracking-wide">
              {HEIGHT_PERMIT_DOC_META.systemTitle}
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <HardHat className="w-5 h-5 text-amber-400 shrink-0" />
              {HEIGHT_PERMIT_DOC_META.title}
            </h2>
          </div>
          <div className="text-[11px] font-mono text-slate-300 sm:text-right leading-relaxed">
            <div>DOC ID: {HEIGHT_PERMIT_DOC_META.docId}</div>
            <div>
              REV: {HEIGHT_PERMIT_DOC_META.rev} · DATE: {HEIGHT_PERMIT_DOC_META.date}
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-center gap-2 text-xs font-bold text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>
            {HEIGHT_PERMIT_DOC_META.elevationNote} · {HEIGHT_PERMIT_DOC_META.emergencyNote}
          </span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-3 border-b border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Name of Job Execution In-charge (कार्य निष्पादन प्रभारी का नाम)
              </label>
              <input
                type="text"
                value={value.jobExecutionIncharge ?? ''}
                onChange={(e) => onChange({ ...value, jobExecutionIncharge: e.target.value })}
                maxLength={80}
                placeholder="Enter job execution in-charge name"
                className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">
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
          </div>

          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              Names of personnel who will be working at height (ऊँचाई पर कार्य करने वाले कर्मियों के नाम — 1 to 6)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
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

      {/* Energy Isolation Section (Exact Match with Sheet) */}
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
          {/* Point 1 */}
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
                  Lock Number(s) (लॉक नंबर)
                </label>
                <input
                  type="text"
                  value={ei.electricalLockNo ?? ''}
                  onChange={(e) => updateEi({ electricalLockNo: e.target.value })}
                  maxLength={60}
                  placeholder="e.g., LOTO-E-204"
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

          {/* Point 2 */}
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
                placeholder="Lock No."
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

          {/* Others + Isolator Signature */}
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
                  id="height-isolator-signature"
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

      {/* Section C: Hazards associated with this work */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-amber-900 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Section C: Hazards Associated with this Work (इस कार्य से जुड़े खतरे)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-amber-200">YES / NO / N/A</span>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Risk assessment needs to be done; select applicable hazards for adequate controls.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {HEIGHT_HAZARD_COLUMNS.map((col, colIdx) => (
              <div
                key={colIdx}
                className="border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden"
              >
                {col.items.map((item) => (
                  <div
                    key={item.key}
                    className="p-3 bg-white flex flex-col gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.hindi}</div>
                    </div>
                    <YesNoNaToggle
                      label={item.label}
                      value={hazards[item.key] ?? 'NA'}
                      onChange={(val) =>
                        onChange({
                          ...value,
                          hazards: { ...hazards, [item.key]: val },
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Other Hazards not listed above (अन्य खतरे — if any)
            </label>
            <input
              type="text"
              value={value.otherHazards ?? ''}
              onChange={(e) => onChange({ ...value, otherHazards: e.target.value })}
              maxLength={200}
              placeholder="Specify any other height hazard..."
              className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            />
          </div>
        </div>
      </section>

      {/* Section C-2: Job Safety Analysis (JSA) */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-800 text-white px-5 py-3 flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-blue-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold">
            Section C-2: Job Safety Analysis (JSA) (कार्य सुरक्षा विश्लेषण)
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Job Safety Analysis Conducted?
              </div>
              <div className="text-[11px] text-slate-500">
                कार्य सुरक्षा विश्लेषण किया गया? (Mandatory for all work at height)
              </div>
            </div>
            <YesNoNaToggle
              label="JSA Conducted"
              includeNa={false}
              value={jsa.conducted ?? 'YES'}
              onChange={(val) => updateJsa({ conducted: val as YesNo })}
            />
          </div>
          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Training on JSA given to workers?
              </div>
              <div className="text-[11px] text-slate-500">
                कार्यकर्ताओं को दिया गया जेएसए का प्रशिक्षण?
              </div>
            </div>
            <YesNoNaToggle
              label="JSA Training given"
              includeNa={false}
              value={jsa.trainingGiven ?? 'YES'}
              onChange={(val) => updateJsa({ trainingGiven: val as YesNo })}
            />
          </div>
        </div>
      </section>

      {/* Section D: Access Equipment (Ladder / Scaffolding / Lifting) */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Section D: Does the work involve the use of? (क्या कार्य में इसका उपयोग शामिल है?)
          </h3>
        </div>
        <div className="p-4 sm:p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { key: 'ladder' as const, label: 'Ladder (सीढ़ी)' },
              { key: 'scaffolding' as const, label: 'Scaffolding (मचान)' },
              { key: 'liftingEquipments' as const, label: 'Lifting Equipments (लिफ्टिंग उपकरण)' },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5"
              >
                <span className="text-xs font-bold text-slate-900">{item.label}</span>
                <YesNoNaToggle
                  label={item.label}
                  includeNa={false}
                  value={access[item.key] ?? 'NO'}
                  onChange={(val) => updateAccess({ [item.key]: val as YesNo })}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Others (अन्य उपकरण — optional)
            </label>
            <input
              type="text"
              value={access.others ?? ''}
              onChange={(e) => updateAccess({ others: e.target.value })}
              maxLength={120}
              placeholder="e.g., Boom lift, scissor lift, crawling board..."
              className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          {/* Section D-1: Ladder Checks */}
          {access.ladder === 'YES' && (
            <div className="border border-amber-300 rounded-xl overflow-hidden">
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs font-bold text-amber-950">
                Section D-1: Ladder Checks (सीढ़ी की जाँच)
              </div>
              <div className="divide-y divide-slate-200 bg-white">
                {HEIGHT_LADDER_CHECKS.map((item, idx) => (
                  <div
                    key={item.key}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">
                        <span className="text-slate-400 font-mono mr-1.5">{idx + 1}.</span>
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-500 pl-4">{item.hindi}</div>
                    </div>
                    <YesNoNaToggle
                      label={item.label}
                      value={ladder[item.key] ?? 'NA'}
                      onChange={(val) =>
                        onChange({ ...value, ladderChecks: { ...ladder, [item.key]: val } })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section D-2: Scaffolding Checks */}
          {access.scaffolding === 'YES' && (
            <div className="border border-blue-300 rounded-xl overflow-hidden">
              <div className="bg-blue-50 border-b border-blue-200 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-950">
                  Section D-2: Scaffolding Checks (मचान की जाँच)
                </span>
                <input
                  type="text"
                  value={value.scaffoldErectedBy ?? ''}
                  onChange={(e) => onChange({ ...value, scaffoldErectedBy: e.target.value })}
                  maxLength={80}
                  placeholder="Scaffold erected by (name)"
                  className="sm:w-64 min-h-[34px] rounded-md border border-blue-200 bg-white px-2.5 py-1 text-xs text-slate-900"
                />
              </div>
              <div className="divide-y divide-slate-200 bg-white">
                {HEIGHT_SCAFFOLD_CHECKS.map((item, idx) => (
                  <div
                    key={item.key}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">
                        <span className="text-slate-400 font-mono mr-1.5">{idx + 1}.</span>
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-500 pl-4">{item.hindi}</div>
                    </div>
                    <YesNoNaToggle
                      label={item.label}
                      value={scaffold[item.key] ?? 'NA'}
                      onChange={(val) =>
                        onChange({ ...value, scaffoldChecks: { ...scaffold, [item.key]: val } })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section D-3: Lifting Equipment Checks */}
          {access.liftingEquipments === 'YES' && (
            <div className="border border-slate-300 rounded-xl p-4 bg-slate-50 space-y-2">
              <div className="text-xs font-bold text-slate-900">
                Section D-3: Lifting Equipment Checks (उपकरणों की जाँच)
              </div>
              <p className="text-[11px] text-slate-600">
                Use equipment-specific checklists for checking lifting equipments and confirm validity/load test tag.
              </p>
              <input
                type="text"
                value={value.liftingNotes ?? ''}
                onChange={(e) => onChange({ ...value, liftingNotes: e.target.value })}
                maxLength={200}
                placeholder="Enter checklist ref / TPI certificate / equipment note..."
                className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
          )}
        </div>
      </section>

      {/* Section E: Lone Working Checks */}
      <section className="bg-white border-2 border-red-200 rounded-xl overflow-hidden">
        <div className="bg-red-50 border-b border-red-200 px-5 py-3 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-red-700 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-red-950">
            Section E: Lone Working Checks (लोन वर्किंग की जाँच)
          </h3>
        </div>
        <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <div className="text-sm font-semibold text-slate-900">
              No Lone Working is allowed in case of working at height. Have you ensured the same?
            </div>
            <div className="text-[11px] text-slate-500">
              ऊँचाई पर काम करने के मामले में अकेले काम करने की अनुमति नहीं है। क्या आपने सुनिश्चित किया है?
            </div>
          </div>
          <YesNoNaToggle
            label="No lone working ensured"
            includeNa={false}
            value={value.loneWorkingEnsured ?? 'YES'}
            onChange={(val) => onChange({ ...value, loneWorkingEnsured: val as YesNo })}
          />
        </div>
      </section>

      {/* Section F: Food Safety Related Checks */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-emerald-900 text-white px-5 py-3 flex items-center gap-2">
          <Utensils className="w-4 h-4 text-emerald-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold">
            Section F: Food Safety Related Checks (खाद्य सुरक्षा संबंधी जाँच)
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

      {/* Sections H, I, J: Receiver Responsibility, Transit LOTO & Hand Over */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Sections H–J: Receiver Responsibility, Transit LOTO &amp; Hand Over
          </h3>
          <p className="text-[11px] text-slate-500">
            Reverse side checks from Work at Height Permit ({HEIGHT_PERMIT_DOC_META.docId})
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
                Is the Equipment Mechanically / Electrically Isolated?
              </div>
              <div className="text-[11px] text-slate-500">
                क्या उपकरण यंत्रवत / विद्युत रूप से पृथक है?
              </div>
            </div>
            <YesNoNaToggle
              label="Equipment mechanically/electrically isolated"
              value={pi.electricallyMechanicallyIsolated ?? 'NA'}
              onChange={(val) => updatePi({ electricallyMechanicallyIsolated: val })}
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
                Understood work, risk assessment, method statement &amp; stop-work authority?
              </div>
              <div className="text-[11px] text-slate-500">
                मैं इस कार्य, विधि विवरण और सुरक्षा सावधानियों को समझता हूँ।
              </div>
            </div>
            <YesNoNaToggle
              label="Understood work and risk assessment"
              includeNa={false}
              value={pi.understoodWorkAndRisk ?? 'YES'}
              onChange={(val) => updatePi({ understoodWorkAndRisk: val as YesNo })}
            />
          </div>

          {/* Section I: Transit LOTO */}
          <div className="p-4 sm:p-5 space-y-3 bg-slate-50/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Section I: Whether Transit LOTO required?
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <input
                  type="text"
                  value={pi.transitLotoLockNo ?? ''}
                  onChange={(e) => updatePi({ transitLotoLockNo: e.target.value })}
                  maxLength={50}
                  placeholder="Transit LOTO Lock No."
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={pi.transitLotoAppliedBy ?? ''}
                  onChange={(e) => updatePi({ transitLotoAppliedBy: e.target.value })}
                  maxLength={80}
                  placeholder="Transit LOTO Applied By"
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={pi.transitLotoDateTime ?? ''}
                  onChange={(e) => updatePi({ transitLotoDateTime: e.target.value })}
                  maxLength={50}
                  placeholder="Applied Date & Time"
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={pi.equipmentLotoLockNo ?? ''}
                  onChange={(e) => updatePi({ equipmentLotoLockNo: e.target.value })}
                  maxLength={50}
                  placeholder="Equipment LOTO Lock No."
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={pi.equipmentLotoRemovedBy ?? ''}
                  onChange={(e) => updatePi({ equipmentLotoRemovedBy: e.target.value })}
                  maxLength={80}
                  placeholder="Transit Removed / Equip LOTO By"
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={pi.equipmentLotoDateTime ?? ''}
                  onChange={(e) => updatePi({ equipmentLotoDateTime: e.target.value })}
                  maxLength={50}
                  placeholder="Removed Date & Time"
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            )}
          </div>

          {/* Section J: Hand Over & Cancellation */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Section J: PTW Hand Over &amp; Cancellation (पीटीडब्ल्यू सौंपना और रद्द करना)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <span className="text-xs font-semibold text-slate-800">LOTO Restored / Removed</span>
                <YesNoNaToggle
                  label="LOTO Restored / Removed"
                  value={pi.lotoRestored ?? 'NA'}
                  onChange={(val) => updatePi({ lotoRestored: val })}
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
              <input
                type="text"
                value={pi.handedOverBy ?? ''}
                onChange={(e) => updatePi({ handedOverBy: e.target.value })}
                maxLength={80}
                placeholder="PTW Handed Over By (optional)"
                className="min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={pi.closedBy ?? ''}
                onChange={(e) => updatePi({ closedBy: e.target.value })}
                maxLength={80}
                placeholder="PTW Cancelled / Closed By (optional)"
                className="min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Terms & Conditions Acceptance — All Mandatory Instructions Must Be Clicked & Accepted */}
      <section
        id="height-terms-conditions"
        className={`bg-white rounded-xl overflow-hidden border-2 transition-colors ${
          termsError && !allTermsAccepted
            ? 'border-red-400'
            : allTermsAccepted
              ? 'border-emerald-400'
              : 'border-amber-300'
        }`}
      >
        <div
          className={`px-5 py-3 flex flex-wrap items-center justify-between gap-2 ${
            allTermsAccepted
              ? 'bg-emerald-700 text-white'
              : termsError
                ? 'bg-red-700 text-white'
                : 'bg-slate-900 text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4.5 h-4.5 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold leading-tight flex flex-wrap items-center gap-1.5">
                <span>Terms &amp; Conditions — Mandatory Instructions</span>
                <span className="text-red-300" aria-hidden="true">*</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                    allTermsAccepted
                      ? 'bg-emerald-900/60 text-emerald-100'
                      : 'bg-red-600 text-white'
                  }`}
                >
                  {allTermsAccepted ? 'Completed' : 'Compulsory'}
                </span>
              </h3>
              <p className="text-[11px] opacity-90">
                All {totalTerms} points are compulsory — click and tick every point to unlock permit issuance.
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap ${
              allTermsAccepted
                ? 'bg-white text-emerald-800'
                : termsError
                  ? 'bg-white text-red-700'
                  : 'bg-amber-400 text-slate-900'
            }`}
          >
            {acceptedTerms.length} / {totalTerms} Accepted
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-2.5">
          {termsError && !allTermsAccepted && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{termsError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {HEIGHT_MANDATORY_INSTRUCTIONS.map((rule, idx) => {
              const checked = acceptedTerms.includes(idx);
              const showMissing = Boolean(termsError && !checked);
              return (
                <label
                  key={rule.en}
                  className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors select-none ${
                    checked
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : showMissing
                        ? 'bg-red-50/60 border-red-300 text-slate-900 hover:bg-red-50'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTerm(idx)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : showMissing
                          ? 'bg-white border-red-400'
                          : 'bg-white border-slate-400'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span className="text-xs leading-snug space-y-1">
                    <span className="block">
                      <span className="font-mono font-bold text-slate-500 mr-1.5">
                        {idx + 1}.
                      </span>
                      <span className={checked ? 'font-semibold' : 'font-medium'}>
                        {rule.en}
                      </span>
                    </span>
                    <span
                      className={`block text-[11px] leading-relaxed ${
                        checked ? 'text-emerald-800' : 'text-slate-600'
                      }`}
                    >
                      {rule.hi}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
