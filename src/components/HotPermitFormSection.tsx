import React from 'react';
import {
  AlertTriangle,
  Check,
  Flame,
  Lock,
  ShieldAlert,
  Utensils,
} from 'lucide-react';
import {
  HOT_FLAME_TYPES,
  HOT_MANDATORY_INSTRUCTIONS,
  HOT_PERMIT_DOC_META,
  HOT_WHILE_FLAME_PRECAUTIONS,
} from '@/src/constants/hotPermit';
import { SignaturePadField } from '@/src/components/SignaturePadField';
import type {
  HotPermitFormData,
  PreparedPhoto,
  YesNo,
  YesNoNa,
} from '@/src/types/ptw';

interface HotPermitFormSectionProps {
  value: HotPermitFormData;
  onChange: (next: HotPermitFormData) => void;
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

export function HotPermitFormSection({
  value,
  onChange,
  isolatorSignature,
  onIsolatorSignatureChange,
}: HotPermitFormSectionProps) {
  const pf = value.preFlame ?? {};
  const ei = value.energyIsolation;
  const fs = value.foodSafety ?? {};
  const pi = value.postIsolation ?? {};
  const workers = value.workingPersons ?? ['', '', '', ''];
  const flameTypes = value.flameTypes ?? [];

  const updatePf = (patch: Partial<NonNullable<HotPermitFormData['preFlame']>>) => {
    onChange({ ...value, preFlame: { ...pf, ...patch } });
  };

  const updateEi = (patch: Partial<HotPermitFormData['energyIsolation']>) => {
    onChange({ ...value, energyIsolation: { ...ei, ...patch } });
  };

  const updateFs = (patch: Partial<NonNullable<HotPermitFormData['foodSafety']>>) => {
    onChange({ ...value, foodSafety: { ...fs, ...patch } });
  };

  const updatePi = (patch: Partial<NonNullable<HotPermitFormData['postIsolation']>>) => {
    onChange({ ...value, postIsolation: { ...pi, ...patch } });
  };

  const updateWorker = (index: number, name: string) => {
    const next = [...workers];
    while (next.length < 4) next.push('');
    next[index] = name;
    onChange({ ...value, workingPersons: next.slice(0, 4) });
  };

  const toggleFlameType = (key: string) => {
    const exists = flameTypes.includes(key);
    onChange({
      ...value,
      flameTypes: exists ? flameTypes.filter((k) => k !== key) : [...flameTypes, key],
    });
  };

  return (
    <div className="space-y-6">
      {/* Official Form Header & Section A Extra Fields */}
      <section className="bg-white border-2 border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-red-300 tracking-wide">
              {HOT_PERMIT_DOC_META.systemTitle}
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-400 shrink-0" />
              {HOT_PERMIT_DOC_META.title}
            </h2>
          </div>
          <div className="text-[11px] font-mono text-slate-300 sm:text-right leading-relaxed">
            <div>DOC ID: {HOT_PERMIT_DOC_META.docId}</div>
            <div>
              REV: {HOT_PERMIT_DOC_META.rev} · DATE: {HOT_PERMIT_DOC_META.date}
            </div>
          </div>
        </div>

        <div className="bg-red-50 border-b border-red-200 px-5 py-2.5 flex items-center gap-2 text-xs font-bold text-red-900">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-700" />
          <span>{HOT_PERMIT_DOC_META.noFlameWarning}</span>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center justify-between gap-2.5 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Information required for concerned department?
                </div>
                <div className="text-[11px] text-slate-500">संबंधित विभाग को जानकारी दिया गया है</div>
              </div>
              <YesNoNaToggle
                label="Information required for concerned department"
                includeNa={false}
                value={value.infoToConcernedDept ?? 'YES'}
                onChange={(val) => onChange({ ...value, infoToConcernedDept: val as YesNo })}
              />
            </div>

            <div
              className={`flex items-center justify-between gap-2.5 border rounded-lg px-3.5 py-2.5 ${
                value.jobWithoutFlame === 'YES'
                  ? 'bg-red-100 border-red-400'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Can job be done WITHOUT a flame?
                </div>
                <div className="text-[11px] text-slate-600">
                  बिना लौ के काम होगा? (If YES, do not proceed)
                </div>
              </div>
              <YesNoNaToggle
                label="Job without flame"
                includeNa={false}
                value={value.jobWithoutFlame ?? 'NO'}
                onChange={(val) => onChange({ ...value, jobWithoutFlame: val as YesNo })}
              />
            </div>
          </div>

          {value.jobWithoutFlame === 'YES' && (
            <div className="rounded-lg border border-red-400 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-900">
              WARNING: Agar kaam bina flame/spark ke ho sakta hai to Hot Work Permit aage na badhayein — General / Cold Work Permit use karein.
            </div>
          )}

          {/* Type of Flame */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">
              Purpose / Type of Flame (ज्वाला का प्रकार — Tick applicable &amp; ensure equipment is earthed)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {HOT_FLAME_TYPES.map((ft) => {
                const checked = flameTypes.includes(ft.key);
                return (
                  <button
                    key={ft.key}
                    type="button"
                    onClick={() => toggleFlameType(ft.key)}
                    aria-pressed={checked}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-red-50 border-red-400'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-white border-slate-400'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">{ft.label}</div>
                      <div className="text-[10px] text-slate-500">{ft.hindi}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            {flameTypes.includes('other_flame') && (
              <input
                type="text"
                value={value.otherFlameDetail ?? ''}
                onChange={(e) => onChange({ ...value, otherFlameDetail: e.target.value })}
                maxLength={120}
                placeholder="Specify other flame-generating work..."
                className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            )}
          </div>

          {/* Working Persons 1-4 */}
          <div>
            <div className="text-xs font-bold text-slate-800 mb-2">
              Names of the Working Personnel (कार्यरत कर्मियों के नाम — 1 to 4)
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

      {/* Section B: Precautions Prior to & While Flame is Used */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-red-900 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Section B: Precautions Prior to Use of Flame (लौ से पहले की सावधानियां)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-red-200">YES / NO / N/A</span>
        </div>

        <div className="divide-y divide-slate-200">
          {/* 1 */}
          <div className="p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  1. Do the items to be exposed to heat contain flammable material?
                </div>
                <div className="text-[11px] text-slate-500">
                  क्या गर्मी के संपर्क में आने वाली वस्तुओं में ज्वलनशील पदार्थ है?
                </div>
              </div>
              <YesNoNaToggle
                label="Contains flammable material"
                value={pf.containsFlammable ?? 'NO'}
                onChange={(val) => updatePf({ containsFlammable: val })}
              />
            </div>
            {pf.containsFlammable === 'YES' && (
              <input
                type="text"
                value={pf.flammableMaterial ?? ''}
                onChange={(e) => updatePf({ flammableMaterial: e.target.value })}
                maxLength={120}
                placeholder="Specify flammable material..."
                className="w-full min-h-[38px] rounded-lg border border-red-300 bg-red-50/40 px-3 py-1.5 text-xs"
              />
            )}
          </div>

          {/* 2 */}
          <div className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                2. Line isolated and Blind (Slip plate applied) / Flushed / Decontaminated
              </div>
              <div className="text-[11px] text-slate-500">लाईन आईसोलेटेड और ब्लाइंड (स्लिप प्लेट लगाई गयी)</div>
            </div>
            <YesNoNaToggle
              label="Line isolated and blind"
              value={pf.lineIsolatedBlind ?? 'NA'}
              onChange={(val) => updatePf({ lineIsolatedBlind: val })}
            />
          </div>

          {/* 3 */}
          <div className="p-4 sm:p-5 space-y-2.5">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                3. Is the area clean of combustible materials (gases &amp; fluids) in and around:
              </div>
              <div className="text-[11px] text-slate-500">ज्वलनशील पदार्थों से साफ क्षेत्र</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { key: 'cleanOpenDrains' as const, label: 'Open drains' },
                { key: 'cleanExhaustVents' as const, label: 'Exhaust Vents' },
                { key: 'cleanSurroundingArea' as const, label: 'Spark fall area' },
              ].map((sub) => (
                <div
                  key={sub.key}
                  className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                >
                  <span className="text-xs font-semibold text-slate-800">{sub.label}</span>
                  <YesNoNaToggle
                    label={sub.label}
                    value={pf[sub.key] ?? 'YES'}
                    onChange={(val) => updatePf({ [sub.key]: val })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4 */}
          <div className="p-4 sm:p-5 space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              4. Provisions made to protect items or eliminate hazards (optional)
            </label>
            <input
              type="text"
              value={pf.provisionsMade ?? ''}
              onChange={(e) => updatePf({ provisionsMade: e.target.value })}
              maxLength={200}
              placeholder="e.g., Fire blanket, wet gunny bags, drain seal..."
              className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          {/* 5 & 6 Gas Test */}
          <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/60">
            <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
              <div>
                <div className="text-xs font-bold text-slate-900">5. Considered wind direction?</div>
                <div className="text-[11px] text-slate-500">क्या आपने हवा की दिशा पर विचार किया है?</div>
              </div>
              <YesNoNaToggle
                label="Considered wind direction"
                includeNa={false}
                value={pf.windDirectionConsidered ?? 'YES'}
                onChange={(val) => updatePf({ windDirectionConsidered: val as YesNo })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  6. Gas Test — LEL %
                </label>
                <input
                  type="text"
                  value={pf.lelValue ?? ''}
                  onChange={(e) => updatePf({ lelValue: e.target.value })}
                  maxLength={20}
                  placeholder="e.g., 0%"
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Gas Test — UEL %
                </label>
                <input
                  type="text"
                  value={pf.uelValue ?? ''}
                  onChange={(e) => updatePf({ uelValue: e.target.value })}
                  maxLength={20}
                  placeholder="e.g., 0%"
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* While Flame is Being Used (A–F) */}
          <div className="bg-amber-50/70 px-5 py-2.5 text-xs font-bold text-amber-950 border-t border-amber-200">
            Additional Precautions While Flame Is Being Used (A–F)
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:gap-px bg-slate-200">
            {HOT_WHILE_FLAME_PRECAUTIONS.map((item) => (
              <div
                key={item.key}
                className="bg-white px-4 py-3 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                  <div className="text-[10px] text-slate-500">{item.hindi}</div>
                </div>
                <YesNoNaToggle
                  label={item.label}
                  value={pf[item.key as keyof typeof pf] as YesNoNa}
                  onChange={(val) => updatePf({ [item.key]: val })}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Energy Isolation + Fire Watcher */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-800 text-white px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold">
              Section C: Energy Isolation &amp; Fire Watch (Points 1–4 by Engineering Team)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-300">YES / NO / N/A</span>
        </div>

        <div className="divide-y divide-slate-200">
          {/* 1 */}
          <div className="p-4 sm:p-5 space-y-3">
            <div className="text-sm font-bold text-slate-900">
              1. Equipment Electrically Isolated (Locked Out and Tagged Out)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

          {/* 2 */}
          <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex-1">
              <div className="text-sm font-bold text-slate-900">
                2. Equipment Process Isolated (valves shut &amp; lock, zero energy state entered)
              </div>
              <div className="text-[11px] text-slate-500">वाल्व बंद और लॉक ऊर्जा स्थिति में प्रवेश किया</div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={ei.lockNo ?? ''}
                onChange={(e) => updateEi({ lockNo: e.target.value })}
                maxLength={60}
                placeholder="Lock Number"
                className="w-44 min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
              />
              <YesNoNaToggle
                label="Process Isolated"
                value={ei.processIsolated ?? 'NA'}
                onChange={(val) => updateEi({ processIsolated: val })}
              />
            </div>
          </div>

          {/* 3 & 4 */}
          {[
            { key: 'redDangerTags' as const, num: 3, label: 'Red danger tags used', hindi: 'टैग का इस्तेमाल किया' },
            { key: 'adjoiningHazardous' as const, num: 4, label: 'Area adjoining equipment / operations hazardous to this job?', hindi: 'आस-पास के उपकरण / संचालन इस कार्य के लिए खतरनाक है?' },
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

          {/* Others + Isolator + Fire Watch */}
          <div className="p-4 sm:p-5 bg-slate-50/70 space-y-4">
            <input
              type="text"
              value={ei.others ?? ''}
              onChange={(e) => updateEi({ others: e.target.value })}
              maxLength={200}
              placeholder="Others (any additional isolation note)..."
              className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Isolator&apos;s Name (आइसोलेटर का नाम)
                  </label>
                  <input
                    type="text"
                    value={ei.isolatorName ?? ''}
                    onChange={(e) => updateEi({ isolatorName: e.target.value })}
                    maxLength={80}
                    placeholder="Enter engineering isolator name"
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
                  <span className="text-xs font-bold text-slate-800">Ensured Equipment Is Isolated</span>
                  <YesNoNaToggle
                    label="Ensured Equipment Is Isolated"
                    includeNa={false}
                    value={ei.ensuredIsolated ?? 'YES'}
                    onChange={(val) => updateEi({ ensuredIsolated: val as YesNo })}
                  />
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3">
                <SignaturePadField
                  id="hot-isolator-signature"
                  label="Isolator's Signature (Optional)"
                  signerRole="Isolator"
                  signerName={ei.isolatorName}
                  helperText="आइसोलेटर के हस्ताक्षर"
                  value={isolatorSignature}
                  onChange={onIsolatorSignatureChange}
                />
              </div>
            </div>

            {/* Point 5 & Fire Watcher */}
            <div className="border-t border-slate-200 pt-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="text-xs font-semibold text-slate-900">
                  5. Is the item to be exposed to heat now free of flammable materials?
                </span>
                <YesNoNaToggle
                  label="Item free of flammable materials"
                  value={ei.itemFreeOfFlammable ?? 'YES'}
                  onChange={(val) => updateEi({ itemFreeOfFlammable: val })}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3.5 py-2.5">
                <span className="text-xs font-semibold text-slate-900">
                  Is the surrounding area now protected?
                </span>
                <YesNoNaToggle
                  label="Surrounding area protected"
                  includeNa={false}
                  value={ei.surroundingProtected ?? 'YES'}
                  onChange={(val) => updateEi({ surroundingProtected: val as YesNo })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Fire Watcher Name (आग पर नजर रखने वाले का नाम)
                </label>
                <input
                  type="text"
                  value={ei.fireWatcherName ?? ''}
                  onChange={(e) => updateEi({ fireWatcherName: e.target.value })}
                  maxLength={80}
                  placeholder="Enter dedicated fire watcher name"
                  className="w-full min-h-[40px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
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
            { key: 'areaCovered' as const, num: 2, label: 'Area covered or barricaded by tarpaulin or covering cloth', hindi: 'तिरपाल या ढकने वाले कपड़े से ढका या बैरिकेड किया हुआ क्षेत्र' },
            { key: 'tarpaulinClean' as const, num: 3, label: 'Is tarpaulin or covering material clean?', hindi: 'क्या तिरपाल या ढकने वाली सामग्री साफ है?' },
            { key: 'crossContamination' as const, num: 4, label: 'Any other chance of cross contamination?', hindi: 'क्रॉस संदूषण का कोई अन्य मौका?' },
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

      {/* Sections F & H: Transit LOTO & Hand Back */}
      <section className="bg-white border border-slate-300 rounded-xl overflow-hidden">
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Sections F &amp; H: Transit LOTO &amp; Hand Back (ट्रांजिट लोटो और परमिट सौंपना)
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          <div className="p-4 sm:p-5 space-y-3 bg-slate-50/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Section F: Whether Transit LOTO required?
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

          <div className="p-4 sm:p-5 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Section H: Hand Back (खंड एच : परमिट सौंपना)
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
                value={pi.handedBackBy ?? ''}
                onChange={(e) => updatePi({ handedBackBy: e.target.value })}
                maxLength={80}
                placeholder="Handed back by (PTW Receiver) — optional"
                className="min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={pi.closedBy ?? ''}
                onChange={(e) => updatePi({ closedBy: e.target.value })}
                maxLength={80}
                placeholder="Received/Cancelled/Closed by (PTW Issuer) — optional"
                className="min-h-[38px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="px-4 sm:px-5 py-3 bg-slate-50 text-[11px] text-slate-600">
            <ul className="list-disc pl-4 space-y-0.5">
              {HOT_MANDATORY_INSTRUCTIONS.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
