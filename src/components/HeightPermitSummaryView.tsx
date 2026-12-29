import {
  HEIGHT_ALL_HAZARDS,
  HEIGHT_LADDER_CHECKS,
  HEIGHT_MANDATORY_INSTRUCTIONS,
  HEIGHT_PERMIT_DOC_META,
  HEIGHT_SCAFFOLD_CHECKS,
} from '@/src/constants/heightPermit';
import { parseBreakdownTypes } from '@/src/components/BreakdownTypeMultiSelect';
import type { HeightPermitFormData, YesNo, YesNoNa } from '@/src/types/ptw';

interface HeightPermitSummaryViewProps {
  data: HeightPermitFormData;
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

export function HeightPermitSummaryView({
  data,
  isolatorSigSrc,
}: HeightPermitSummaryViewProps) {
  const ei = data.energyIsolation;
  const hazards = data.hazards ?? {};
  const jsa = data.jsa ?? {};
  const access = data.accessEquipment ?? {};
  const ladder = data.ladderChecks ?? {};
  const scaffold = data.scaffoldChecks ?? {};
  const fs = data.foodSafety ?? {};
  const pi = data.postIsolation ?? {};
  const workers = (data.workingPersons ?? []).filter((w) => w.trim().length > 0);

  const ppeOthers = [
    data.ppeOthersCol1 ? `Head/Eye: ${data.ppeOthersCol1}` : '',
    data.ppeOthersCol2 ? `Hand/Arm: ${data.ppeOthersCol2}` : '',
    data.ppeOthersCol3 ? `Fall: ${data.ppeOthersCol3}` : '',
  ].filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Doc Header & Section A Extra */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">
            {HEIGHT_PERMIT_DOC_META.title} ({data.docId || HEIGHT_PERMIT_DOC_META.docId})
          </span>
          <span className="font-mono text-amber-300 text-[11px]">
            {HEIGHT_PERMIT_DOC_META.emergencyNote}
          </span>
        </div>

        <div className="p-3.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Info to concerned dept:</span>
            <StatusPill value={data.infoToConcernedDept} />
          </div>
          {data.jobExecutionIncharge && (
            <div>
              <span className="text-slate-600">Job Execution In-charge: </span>
              <span className="font-semibold text-slate-900">{data.jobExecutionIncharge}</span>
            </div>
          )}
          {workers.length > 0 && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Personnel Working at Height: </span>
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

      {/* Energy Isolation */}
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

      {/* Section C: Hazards */}
      <div className="border border-amber-200 rounded-lg overflow-hidden">
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-bold text-amber-950">
          Section C: Hazards Associated with this Work
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 text-xs">
          {HEIGHT_ALL_HAZARDS.map((item) => (
            <div key={item.key} className="bg-white px-3.5 py-2 flex items-center justify-between gap-2">
              <span className="text-slate-800">{item.label}</span>
              <StatusPill value={hazards[item.key]} />
            </div>
          ))}
        </div>
        {data.otherHazards && (
          <div className="px-4 py-2 bg-amber-50/40 border-t border-amber-200 text-xs text-slate-700">
            <strong>Other Hazards:</strong> {data.otherHazards}
          </div>
        )}
      </div>

      {/* Section C-2: JSA & Section E: Lone Working */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-800 text-white px-4 py-2 text-xs font-bold">
            Section C-2: Job Safety Analysis (JSA)
          </div>
          <div className="divide-y divide-slate-200 text-xs">
            <div className="px-4 py-2 bg-white flex items-center justify-between">
              <span className="text-slate-700">JSA Conducted?</span>
              <StatusPill value={jsa.conducted} />
            </div>
            <div className="px-4 py-2 bg-white flex items-center justify-between">
              <span className="text-slate-700">Training on JSA given to workers?</span>
              <StatusPill value={jsa.trainingGiven} />
            </div>
          </div>
        </div>

        <div className="border border-red-200 rounded-lg overflow-hidden">
          <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs font-bold text-red-950">
            Section E: Lone Working Check
          </div>
          <div className="px-4 py-3 bg-white flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-800">No lone working ensured?</span>
            <StatusPill value={data.loneWorkingEnsured} />
          </div>
        </div>
      </div>

      {/* Section D: Access Equipment + Ladder / Scaffold / Lifting */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-xs font-bold text-slate-900">
          Section D: Equipment Used
        </div>
        <div className="p-3.5 bg-white flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">Ladder:</span>
            <StatusPill value={access.ladder} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">Scaffolding:</span>
            <StatusPill value={access.scaffolding} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">Lifting Equipments:</span>
            <StatusPill value={access.liftingEquipments} />
          </div>
          {access.others && (
            <span className="text-slate-700">
              <strong>Others:</strong> {access.others}
            </span>
          )}
        </div>

        {access.ladder === 'YES' && (
          <div className="border-t border-slate-200">
            <div className="bg-amber-50 px-4 py-1.5 text-[11px] font-bold text-amber-950">
              Section D-1: Ladder Checks
            </div>
            <div className="divide-y divide-slate-200 text-xs">
              {HEIGHT_LADDER_CHECKS.map((item) => (
                <div key={item.key} className="px-4 py-2 bg-white flex items-center justify-between gap-2">
                  <span className="text-slate-800">{item.label}</span>
                  <StatusPill value={ladder[item.key]} />
                </div>
              ))}
            </div>
          </div>
        )}

        {access.scaffolding === 'YES' && (
          <div className="border-t border-slate-200">
            <div className="bg-blue-50 px-4 py-1.5 text-[11px] font-bold text-blue-950 flex flex-wrap justify-between gap-2">
              <span>Section D-2: Scaffolding Checks</span>
              {data.scaffoldErectedBy && <span>Erected by: {data.scaffoldErectedBy}</span>}
            </div>
            <div className="divide-y divide-slate-200 text-xs">
              {HEIGHT_SCAFFOLD_CHECKS.map((item) => (
                <div key={item.key} className="px-4 py-2 bg-white flex items-center justify-between gap-2">
                  <span className="text-slate-800">{item.label}</span>
                  <StatusPill value={scaffold[item.key]} />
                </div>
              ))}
            </div>
          </div>
        )}

        {access.liftingEquipments === 'YES' && data.liftingNotes && (
          <div className="border-t border-slate-200 px-4 py-2 bg-slate-50 text-xs text-slate-700">
            <strong>Section D-3 Lifting Note:</strong> {data.liftingNotes}
          </div>
        )}
      </div>

      {/* Section F: Food Safety */}
      <div className="border border-emerald-200 rounded-lg overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-950">
          Section F: Food Safety Related Checks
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

      {/* Sections H–J (only shown for legacy permits with issue-time data) */}
      {(pi.criticalChecksDone ||
        pi.transitLotoRequired === 'YES' ||
        pi.understoodWorkAndRisk ||
        pi.handedOverBy ||
        pi.closedBy) && (
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 text-xs font-bold text-slate-900">
          Sections H–J: Receiver Responsibility, Transit LOTO &amp; Hand Over
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 text-xs">
          {[
            { label: 'Start button pressed?', val: pi.pressedStartButton },
            { label: 'Mechanically / Electrically Isolated', val: pi.electricallyMechanicallyIsolated },
            { label: 'Field inspection by receiver', val: pi.fieldInspectionDone },
            { label: 'Understood work & risk assessment', val: pi.understoodWorkAndRisk },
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
        {(pi.transitLotoRequired === 'YES' || pi.handedOverBy || pi.closedBy) && (
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-700 flex flex-wrap gap-x-4 gap-y-1">
            {pi.transitLotoRequired === 'YES' && (
              <>
                <span>
                  <strong>Transit Lock:</strong> {pi.transitLotoLockNo || '-'}
                </span>
                <span>
                  <strong>Applied By:</strong> {pi.transitLotoAppliedBy || '-'}
                </span>
                {pi.equipmentLotoLockNo && (
                  <span>
                    <strong>Equip Lock:</strong> {pi.equipmentLotoLockNo}
                  </span>
                )}
              </>
            )}
            {pi.handedOverBy && (
              <span>
                <strong>Handed Over By:</strong> {pi.handedOverBy}
              </span>
            )}
            {pi.closedBy && (
              <span>
                <strong>Cancelled/Closed By:</strong> {pi.closedBy}
              </span>
            )}
          </div>
        )}
      </div>
      )}

      {/* Terms & Conditions Acceptance Summary */}
      <div className="border border-emerald-200 rounded-lg overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-emerald-950">
            Terms &amp; Conditions — Mandatory Instructions
          </span>
          <span className="font-bold text-emerald-800">
            {(data.termsAcceptedIndices ?? []).length} / {HEIGHT_MANDATORY_INSTRUCTIONS.length} Accepted
          </span>
        </div>
        <div className="p-3.5 bg-white grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
          {HEIGHT_MANDATORY_INSTRUCTIONS.map((rule, idx) => {
            const accepted = (data.termsAcceptedIndices ?? []).includes(idx);
            return (
              <div key={rule.en} className="flex items-start gap-1.5">
                <span
                  className={`font-bold shrink-0 ${
                    accepted ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {accepted ? '✓' : '○'}
                </span>
                <span className={accepted ? 'text-slate-800' : 'text-slate-400'}>
                  <span className="block">
                    {idx + 1}. {rule.en}
                  </span>
                  <span
                    className={`block text-[10px] ${
                      accepted ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {rule.hi}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
