import {
  GENERAL_EXCAVATION_ITEMS,
  GENERAL_LINE_BREAKING_ITEMS,
  GENERAL_MATERIAL_MOVEMENT_ITEMS,
  GENERAL_PERMIT_DOC_META,
} from '@/src/constants/generalPermit';
import { parseBreakdownTypes } from '@/src/components/BreakdownTypeMultiSelect';
import type { GeneralPermitFormData, YesNo, YesNoNa } from '@/src/types/ptw';

interface GeneralPermitSummaryViewProps {
  data: GeneralPermitFormData;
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

export function GeneralPermitSummaryView({
  data,
  isolatorSigSrc,
}: GeneralPermitSummaryViewProps) {
  const ei = data.energyIsolation;
  const fs = data.foodSafety ?? {};
  const pi = data.postIsolation ?? {};
  const workers = (data.workingPersons ?? []).filter((w) => w.trim().length > 0);

  const activeGroups = [
    {
      title: 'Line Breaking Precautions',
      items: GENERAL_LINE_BREAKING_ITEMS,
      values: data.lineBreaking ?? {},
    },
    {
      title: 'Excavation Precautions',
      items: GENERAL_EXCAVATION_ITEMS,
      values: data.excavation ?? {},
    },
    {
      title: 'Material Movement Precautions',
      items: GENERAL_MATERIAL_MOVEMENT_ITEMS,
      values: data.materialMovement ?? {},
    },
  ].filter((g) => g.items.some((item) => g.values[item.key] && g.values[item.key] !== 'NA'));

  return (
    <div className="space-y-4">
      {/* Doc Header */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">
            {GENERAL_PERMIT_DOC_META.title} ({data.docId || GENERAL_PERMIT_DOC_META.docId})
          </span>
          <span className="font-mono text-amber-300 text-[11px]">
            {GENERAL_PERMIT_DOC_META.emergencyNote}
          </span>
        </div>

        <div className="p-3.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Info to concerned dept:</span>
            <StatusPill value={data.infoToConcernedDept} />
          </div>
          {workers.length > 0 && (
            <div>
              <span className="text-slate-600">Working Persons: </span>
              <span className="font-semibold text-slate-900">{workers.join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Energy Isolation Table */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-800 text-white px-4 py-2 text-xs font-bold">
          Energy Isolation (Verified by Engineering Team)
        </div>
        <div className="divide-y divide-slate-200 text-xs">
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">1. Normal Supply / Back Up Supply</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500">Normal:</span>
              <StatusPill value={ei.normalSupply} />
              <span className="text-slate-500 ml-1">Backup:</span>
              <StatusPill value={ei.backupSupply} />
              {ei.electricalLockNo && (
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-800">
                  Lock: {ei.electricalLockNo}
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
            </div>
          </div>
          <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">2. Process Isolated (Valves / Zero Energy)</span>
            <div className="flex items-center gap-2">
              {ei.processLockNo && (
                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-800">
                  Lock: {ei.processLockNo}
                </span>
              )}
              <StatusPill value={ei.processIsolated} />
            </div>
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">3. Red danger tags used</span>
            <StatusPill value={ei.redDangerTags} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">4. Area cleaned of oil, chemicals, combustibles</span>
            <StatusPill value={ei.areaCleaned} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">5. Adjoining equipment / ops hazardous?</span>
            <StatusPill value={ei.adjoiningHazardous} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2 bg-white">
            <span className="font-medium text-slate-800">6. Spark producing tools allowed?</span>
            <StatusPill value={ei.sparkToolsAllowed} />
          </div>
          {ei.others && (
            <div className="px-4 py-2 bg-white text-slate-700">
              <strong>Others:</strong> {ei.others}
            </div>
          )}
          <div className="px-4 py-2.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div>
                <span className="text-slate-500">Isolator: </span>
                <span className="font-semibold text-slate-900">{ei.isolatorName || '—'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Ensured Equipment Isolated:</span>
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

      {/* Active Activity-Specific Precautions */}
      {activeGroups.map((group) => (
        <div key={group.title} className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-bold text-amber-950">
            {group.title}
          </div>
          <div className="divide-y divide-slate-200 text-xs">
            {group.items
              .filter((item) => group.values[item.key] && group.values[item.key] !== 'NA')
              .map((item) => (
                <div key={item.key} className="px-4 py-2 flex items-center justify-between gap-2 bg-white">
                  <span className="text-slate-800">{item.label}</span>
                  <StatusPill value={group.values[item.key]} />
                </div>
              ))}
          </div>
        </div>
      ))}

      {/* Food Safety */}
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

      {/* Post-Isolation / Transit LOTO (only shown for legacy permits with issue-time data) */}
      {(pi.lotoRestored ||
        pi.criticalChecksDone ||
        pi.transitLotoRequired === 'YES' ||
        pi.readPermitFirstAid) && (
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-xs font-bold text-slate-900">
          Receiver Verification, Transit LOTO &amp; Hand Back
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 text-xs">
          {[
            { label: 'Start button pressed?', val: pi.pressedStartButton },
            { label: 'Field inspection by receiver', val: pi.fieldInspectionDone },
            { label: 'Understood precautions & First Aid', val: pi.readPermitFirstAid },
            { label: 'Transit LOTO required?', val: pi.transitLotoRequired },
            { label: 'LOTO Restored / Removed', val: pi.lotoRestored },
            { label: 'Critical Checks Done', val: pi.criticalChecksDone },
          ].map((row) => (
            <div key={row.label} className="bg-white px-4 py-2 flex items-center justify-between gap-2">
              <span className="text-slate-700">{row.label}</span>
              <StatusPill value={row.val} />
            </div>
          ))}
        </div>
        {pi.transitLotoRequired === 'YES' && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700 flex flex-wrap gap-x-4 gap-y-1">
            <span>
              <strong>Transit Lock:</strong> {pi.transitLotoLockNo || '-'}
            </span>
            <span>
              <strong>Applied By:</strong> {pi.transitLotoAppliedBy || '-'}
            </span>
            <span>
              <strong>Equipment Lock:</strong> {pi.equipmentLotoLockNo || '-'}
            </span>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
