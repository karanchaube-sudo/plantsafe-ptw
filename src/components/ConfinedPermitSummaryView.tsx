import {
  CONFINED_ELECTRICAL_ITEMS,
  CONFINED_IMMOBILIZED_ITEMS,
  CONFINED_MECHANICAL_ITEMS,
  CONFINED_PERMIT_DOC_META,
  CONFINED_PROCESS_ITEMS,
} from '@/src/constants/confinedPermit';
import { parseBreakdownTypes } from '@/src/components/BreakdownTypeMultiSelect';
import type { ConfinedPermitFormData, YesNo, YesNoNa } from '@/src/types/ptw';

interface ConfinedPermitSummaryViewProps {
  data: ConfinedPermitFormData;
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

export function ConfinedPermitSummaryView({
  data,
  isolatorSigSrc,
}: ConfinedPermitSummaryViewProps) {
  const iso = data.isolation;
  const chk = data.checks;
  const gas = data.gasTest;
  const workers = (data.workingPersons ?? []).filter((w) => w.trim().length > 0);
  const logRows = (data.entryExitLog ?? []).filter((r) => r.name.trim().length > 0);
  const hb = data.handBack ?? {};

  return (
    <div className="space-y-4">
      {/* Header & Basic Info */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">
            {CONFINED_PERMIT_DOC_META.title} ({data.docId || CONFINED_PERMIT_DOC_META.docId})
          </span>
          <span className="font-mono text-indigo-300 text-[11px]">
            REV {CONFINED_PERMIT_DOC_META.rev}
          </span>
        </div>
        <div className="p-3.5 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Plant Operating:</span>
            <StatusPill value={data.plantOperating} />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Rescue Plan Attached / Understood:</span>
            <div className="flex items-center gap-1.5">
              <StatusPill value={data.rescuePlanAttached} />
              <StatusPill value={data.rescuePlanUnderstood} />
            </div>
          </div>
          {data.confinedSpaceDesc && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Confined Space: </span>
              <span className="font-semibold text-slate-900">{data.confinedSpaceDesc}</span>
            </div>
          )}
          {(data.availableFrom || data.availableUpTo) && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Window: </span>
              <span className="font-semibold text-slate-900">
                {data.availableFrom || '-'} to {data.availableUpTo || '-'}
              </span>
            </div>
          )}
          {workers.length > 0 && (
            <div className="sm:col-span-2">
              <span className="text-slate-600">Working Team: </span>
              <span className="font-semibold text-slate-900">{workers.join(', ')}</span>
            </div>
          )}
          {(data.holeWatcherName || chk.manholeWatchName) && (
            <div className="sm:col-span-2 text-amber-950 font-semibold">
              Man-hole Watch / Hole Watcher: {data.holeWatcherName || chk.manholeWatchName}
            </div>
          )}
        </div>
      </div>

      {/* Equipment Preparation & Isolation */}
      <div className="border border-slate-300 rounded-lg overflow-hidden">
        <div className="bg-slate-800 text-white px-4 py-2 text-xs font-bold">
          Equipment Preparation &amp; Isolation (Items 1–4)
        </div>
        <div className="divide-y divide-slate-200 text-xs bg-white">
          <div className="px-4 py-2 space-y-1">
            <div className="font-bold text-slate-800 flex flex-wrap items-center gap-2">
              <span>
                1. Electrical Isolation
                {iso.elecLockTagNo ? ` — Lock/Tag: ${iso.elecLockTagNo}` : ''}
              </span>
              {parseBreakdownTypes(iso.breakdownType).map((bt) => (
                <span
                  key={bt}
                  className="bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[11px] font-semibold text-blue-900"
                >
                  Breakdown: {bt}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {CONFINED_ELECTRICAL_ITEMS.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5 text-slate-700">
                  {item.label}: <StatusPill value={iso[item.key as keyof typeof iso] as YesNoNa} />
                </span>
              ))}
            </div>
          </div>

          <div className="px-4 py-2 space-y-1">
            <div className="font-bold text-slate-800">
              2. Mechanical Isolation
              {iso.mechLockTagNo ? ` — Lock/Tag: ${iso.mechLockTagNo}` : ''}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {CONFINED_MECHANICAL_ITEMS.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5 text-slate-700">
                  {item.label}: <StatusPill value={iso[item.key as keyof typeof iso] as YesNoNa} />
                </span>
              ))}
            </div>
            {iso.mechOtherDetail && (
              <div className="text-[11px] text-slate-600">Detail: {iso.mechOtherDetail}</div>
            )}
          </div>

          <div className="px-4 py-2 space-y-1">
            <div className="font-bold text-slate-800">3. Equipment Immobilized</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {CONFINED_IMMOBILIZED_ITEMS.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5 text-slate-700">
                  {item.label}: <StatusPill value={iso[item.key as keyof typeof iso] as YesNoNa} />
                </span>
              ))}
            </div>
          </div>

          <div className="px-4 py-2 space-y-1">
            <div className="font-bold text-slate-800">
              4. Process Isolated
              {iso.procBlindsCount ? ` — Blinds: ${iso.procBlindsCount}` : ''}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {CONFINED_PROCESS_ITEMS.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5 text-slate-700">
                  {item.label}: <StatusPill value={iso[item.key as keyof typeof iso] as YesNoNa} />
                </span>
              ))}
            </div>
            {iso.procLotoDetails && (
              <div className="text-[11px] text-slate-600">LOTO Details: {iso.procLotoDetails}</div>
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-slate-500">Authorised Person / Isolator: </span>
              <span className="font-semibold text-slate-900">{iso.isolatorName || '—'}</span>
            </div>
            {isolatorSigSrc && (
              <div className="border border-slate-200 bg-white rounded px-2 py-1 text-center">
                <img
                  src={isolatorSigSrc}
                  alt="Authorised Person Signature"
                  className="h-10 max-w-[140px] object-contain mx-auto"
                />
                <div className="text-[9px] text-slate-500 font-semibold">Authorised Sig</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Safety Readiness & Gas Test */}
      <div className="border border-indigo-200 rounded-lg overflow-hidden">
        <div className="bg-indigo-50 border-b border-indigo-200 px-4 py-2 text-xs font-bold text-indigo-950">
          Safety Readiness (Items 5–9) &amp; Gas Test (Item 10)
        </div>
        <div className="divide-y divide-slate-200 text-xs bg-white">
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span>5. Washed / steamed out / purged &amp; free of toxic gases</span>
            <StatusPill value={chk.washedPurgedFreeOfToxic} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span>6. Residual materials removed</span>
            <StatusPill value={chk.residualMaterialsRemoved} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span>7. Low voltage (24V hand lamp) portable lighting</span>
            <StatusPill value={chk.lowVoltageLighting24V} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span>
              8. Man-hole watch assigned
              {chk.manholeWatchName ? ` (${chk.manholeWatchName})` : ''}
            </span>
            <StatusPill value={chk.manholeWatchAssigned} />
          </div>
          <div className="px-4 py-2 flex items-center justify-between gap-2">
            <span>9. Surrounding conditions / weather / wind safe</span>
            <StatusPill value={chk.surroundingConditionsSafe} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
            <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                LEL: {gas.combustiblesLel || '—'}
              </span>
              <StatusPill value={gas.combustiblesSafe} />
            </div>
            <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                Toxic: {gas.toxicLevel || '—'}
              </span>
              <StatusPill value={gas.toxicSafe} />
            </div>
            <div className="bg-white px-4 py-2 flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                O₂: {gas.oxygenPct || '—'}
              </span>
              <StatusPill value={gas.oxygenSafe} />
            </div>
          </div>
        </div>
      </div>

      {/* Entry / Exit Log & Hand Back */}
      {(logRows.length > 0 || hb.handedOverBy || hb.cancelledBy) && (
        <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
          <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 font-bold text-slate-900">
            Entry / Exit Register &amp; PTW Hand Back
          </div>
          {logRows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 text-[10px] text-slate-600 uppercase">
                  <tr>
                    <th className="px-3 py-1.5 border-b border-slate-200">#</th>
                    <th className="px-3 py-1.5 border-b border-slate-200">Name</th>
                    <th className="px-3 py-1.5 border-b border-slate-200">Entry</th>
                    <th className="px-3 py-1.5 border-b border-slate-200">Exit</th>
                    <th className="px-3 py-1.5 border-b border-slate-200">Turn</th>
                    <th className="px-3 py-1.5 border-b border-slate-200">Condition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-1.5 font-mono text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-1.5 font-semibold text-slate-900">{row.name}</td>
                      <td className="px-3 py-1.5 font-mono">{row.entryTime || '-'}</td>
                      <td className="px-3 py-1.5 font-mono">{row.exitTime || '-'}</td>
                      <td className="px-3 py-1.5 font-mono">{row.turnNo || '-'}</td>
                      <td className="px-3 py-1.5">{row.workingCondition || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(hb.handedOverBy || hb.cancelledBy) && (
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-x-6 gap-y-1 text-[11px] text-slate-700">
              {hb.handedOverBy && (
                <span>
                  <strong>PTW Handed Over By:</strong> {hb.handedOverBy}
                </span>
              )}
              {hb.cancelledBy && (
                <span>
                  <strong>PTW Cancelled / Closed By:</strong> {hb.cancelledBy}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
