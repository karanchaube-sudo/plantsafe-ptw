import {
  HOT_FLAME_TYPES,
  HOT_PERMIT_DOC_META,
  HOT_WHILE_FLAME_PRECAUTIONS,
} from '@/src/constants/hotPermit';
import { parseBreakdownTypes } from '@/src/components/BreakdownTypeMultiSelect';
import type { HotPermitFormData, YesNo, YesNoNa } from '@/src/types/ptw';

interface HotPermitSummaryViewProps {
  data: HotPermitFormData;
  isolatorSigSrc?: string | null;
}

function StatusPill({ value }: { value?: YesNoNa | YesNo }) {
  if (!value) {
    return <span className="text-[11px] text-slate-400 font-medium">—</span>;
  }
  const cls =
    value === 'YES'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : value === 'NO'
        ? 'bg-red-50 text-red-800 border-red-200'
        : 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${cls}`}>
      {value === 'NA' ? 'N/A' : value}
    </span>
  );
}

export function HotPermitSummaryView({
  data,
  isolatorSigSrc,
}: HotPermitSummaryViewProps) {
  const pf = data.preFlame ?? {};
  const ei = data.energyIsolation;
  const fs = data.foodSafety ?? {};
  const pi = data.postIsolation ?? {};
  const workers = (data.workingPersons ?? []).filter((w) => w.trim().length > 0);
  const selectedFlames = (data.flameTypes ?? []).map(
    (k) => HOT_FLAME_TYPES.find((f) => f.key === k)?.label || k,
  );
  const ppeOthers = [
    data.ppeOthersCol1 ? `Eye: ${data.ppeOthersCol1}` : '',
    data.ppeOthersCol2 ? `Hand: ${data.ppeOthersCol2}` : '',
    data.ppeOthersCol3 ? `Ear: ${data.ppeOthersCol3}` : '',
    data.ppeOthersCol4 ? `Breathing: ${data.ppeOthersCol4}` : '',
    data.ppeOthersCol5 ? `Body: ${data.ppeOthersCol5}` : '',
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Header & Section A */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">
            {HOT_PERMIT_DOC_META.title} ({data.docId || HOT_PERMIT_DOC_META.docId})
          </span>
          <span className="font-mono text-red-300 text-[11px]">
            {selectedFlames.length > 0 ? selectedFlames.join(', ') : 'Hot Work'}
          </span>
        </div>

        <div className="p-3.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Info to concerned dept:</span>
            <StatusPill value={data.infoToConcernedDept} />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Job without flame?:</span>
            <StatusPill value={data.jobWithoutFlame} />
          </div>
          {data.otherFlameDetail && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Other Flame Work: </span>
              <span className="font-semibold text-slate-900">{data.otherFlameDetail}</span>
            </div>
          )}
          {workers.length > 0 && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Working Personnel: </span>
              <span className="font-semibold text-slate-900">{workers.join(', ')}</span>
            </div>
          )}
          {ppeOthers.length > 0 && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Additional PPE Notes: </span>
              <span className="font-semibold text-slate-900">{ppeOthers.join(' · ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Section B: Pre-Flame & While-Flame */}
      <div className="border border-red-200 rounded-lg overflow-hidden">
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs font-bold text-red-950">
          Section B: Pre-Flame &amp; While-Flame Precautions
        </div>
        <div className="divide-y divide-slate-200 text-xs bg-white">
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-slate-800">
              1. Items contain flammable material?
              {pf.flammableMaterial ? ` (${pf.flammableMaterial})` : ''}
            </span>
            <StatusPill value={pf.containsFlammable} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-slate-800">2. Line isolated &amp; blind / flushed / decontaminated</span>
            <StatusPill value={pf.lineIsolatedBlind} />
          </div>
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-800">3. Clean of combustibles (drains / vents / spark area)</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-500">Drains:</span>
              <StatusPill value={pf.cleanOpenDrains} />
              <span className="text-[10px] text-slate-500 ml-1">Vents:</span>
              <StatusPill value={pf.cleanExhaustVents} />
              <span className="text-[10px] text-slate-500 ml-1">Area:</span>
              <StatusPill value={pf.cleanSurroundingArea} />
            </div>
          </div>
          {pf.provisionsMade && (
            <div className="px-4 py-2 text-slate-700">
              <strong>4. Provisions made:</strong> {pf.provisionsMade}
            </div>
          )}
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-800">5. Wind direction considered?</span>
            <div className="flex items-center gap-2">
              <StatusPill value={pf.windDirectionConsidered} />
              {(pf.lelValue || pf.uelValue) && (
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                  LEL: {pf.lelValue || '-'} · UEL: {pf.uelValue || '-'}
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
            {HOT_WHILE_FLAME_PRECAUTIONS.map((item) => (
              <div key={item.key} className="bg-white px-4 py-2 flex items-center justify-between gap-2">
                <span className="text-slate-700">{item.label}</span>
                <StatusPill value={pf[item.key as keyof typeof pf] as YesNoNa} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section C: Energy Isolation & Fire Watch */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-800 text-white px-4 py-2 text-xs font-bold">
          Section C: Energy Isolation &amp; Fire Watcher
        </div>
        <div className="divide-y divide-slate-200 text-xs bg-white">
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium text-slate-800">1. Normal / Back Up Supply</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Normal:</span>
              <StatusPill value={ei.normalSupply} />
              <span className="text-slate-500 ml-1">Backup:</span>
              <StatusPill value={ei.backupSupply} />
            </div>
          </div>
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium text-slate-800">2. Process Isolated</span>
            <div className="flex flex-wrap items-center gap-2">
              {ei.lockNo && (
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                  Lock: {ei.lockNo}
                </span>
              )}
              {parseBreakdownTypes(ei.breakdownType).map((bt) => (
                <span
                  key={bt}
                  className="bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[11px] font-semibold text-blue-900"
                >
                  Breakdown: {bt}
                </span>
              ))}
              <StatusPill value={ei.processIsolated} />
            </div>
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="font-medium text-slate-800">3. Red danger tags used</span>
            <StatusPill value={ei.redDangerTags} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="font-medium text-slate-800">4. Adjoining equipment / ops hazardous?</span>
            <StatusPill value={ei.adjoiningHazardous} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="font-medium text-slate-800">5. Item free of flammable materials?</span>
            <StatusPill value={ei.itemFreeOfFlammable} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span className="font-medium text-slate-800">Surrounding area protected?</span>
            <StatusPill value={ei.surroundingProtected} />
          </div>
          {ei.fireWatcherName && (
            <div className="px-4 py-2 bg-amber-50/60 text-amber-950 font-semibold">
              Fire Watcher: {ei.fireWatcherName}
            </div>
          )}
          <div className="px-4 py-2.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div>
                <span className="text-slate-500">Isolator: </span>
                <span className="font-semibold text-slate-900">{ei.isolatorName || '—'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Ensured Isolated:</span>
                <StatusPill value={ei.ensuredIsolated} />
              </div>
            </div>
            {isolatorSigSrc && (
              <div className="border border-slate-200 bg-white rounded px-2 py-1 text-center">
                <img
                  src={isolatorSigSrc}
                  alt="Isolator Signature"
                  className="h-10 max-w-[140px] object-contain mx-auto"
                />
                <div className="text-[9px] text-slate-500 font-semibold">Isolator Signature</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section E: Food Safety */}
      <div className="border border-emerald-200 rounded-lg overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-950">
          Section E: Food Safety Related Checks
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 text-xs">
          {[
            { label: 'Ingredients / food items nearby', val: fs.ingredientsNearby },
            { label: 'Area covered / barricaded by tarpaulin', val: fs.areaCovered },
            { label: 'Tarpaulin / covering clean', val: fs.tarpaulinClean },
            { label: 'Chance of cross contamination', val: fs.crossContamination },
          ].map((row) => (
            <div key={row.label} className="bg-white px-4 py-2 flex items-center justify-between gap-2">
              <span className="text-slate-700">{row.label}</span>
              <StatusPill value={row.val} />
            </div>
          ))}
        </div>
      </div>

      {/* Sections F & H (only shown for legacy permits with issue-time data) */}
      {(pi.criticalChecksDone ||
        pi.transitLotoRequired === 'YES' ||
        pi.handedBackBy ||
        pi.closedBy) && (
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-xs font-bold text-slate-900">
          Sections F &amp; H: Transit LOTO &amp; Hand Back
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 text-xs">
          <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-slate-700">Transit LOTO?</span>
            <StatusPill value={pi.transitLotoRequired} />
          </div>
          <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-slate-700">LOTO Restored</span>
            <StatusPill value={pi.lotoRestored} />
          </div>
          <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
            <span className="text-slate-700">Critical Checks</span>
            <StatusPill value={pi.criticalChecksDone} />
          </div>
        </div>
        {(pi.transitLotoRequired === 'YES' || pi.handedBackBy || pi.closedBy) && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700 flex flex-wrap gap-x-4 gap-y-1">
            {pi.transitLotoRequired === 'YES' && (
              <>
                <span>
                  <strong>Transit Lock:</strong> {pi.transitLotoLockNo || '-'}
                </span>
                <span>
                  <strong>Applied By:</strong> {pi.transitLotoAppliedBy || '-'}
                </span>
              </>
            )}
            {pi.handedBackBy && (
              <span>
                <strong>Handed Back By:</strong> {pi.handedBackBy}
              </span>
            )}
            {pi.closedBy && (
              <span>
                <strong>Closed By:</strong> {pi.closedBy}
              </span>
            )}
          </div>
        )}
      </div>
      )}
    </div>
  );
}
