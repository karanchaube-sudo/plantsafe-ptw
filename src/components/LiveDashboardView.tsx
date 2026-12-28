import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPlus,
  Database,
  Eye,
  Film,
  Flame,
  HardHat,
  PencilLine,
  Presentation,
  Save,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  PERMIT_TYPES,
  PERMIT_TYPE_LIST,
  formatShiftLabel,
  getApproverRoleForShift,
  getLocalDateKey,
} from '@/src/constants/ptw';
import { formatTimestamp, getEffectiveStatus } from '@/src/lib/ptwService';
import { StatusBadge } from '@/src/components/StatusBadge';
import {
  ApprovalStatus,
  EffectiveStatus,
  PermitStatus,
  PermitType,
  type PermitRecord,
} from '@/src/types/ptw';

interface LiveDashboardViewProps {
  permits: PermitRecord[];
  loading: boolean;
  onCreateNew: () => void;
  onViewPermit: (permit: PermitRecord) => void;
  onEditPermit: (permit: PermitRecord) => void;
  onClosePermit: (permit: PermitRecord) => void;
  onLoadSamples: () => Promise<void>;
  loadingSamples: boolean;
  onOpenDemoVideo: () => void;
  onOpenPptDeck: () => void;
  hasSavedDraft?: boolean;
}

export function LiveDashboardView({
  permits,
  loading,
  onCreateNew,
  onViewPermit,
  onEditPermit,
  onClosePermit,
  onLoadSamples,
  loadingSamples,
  onOpenDemoVideo,
  onOpenPptDeck,
  hasSavedDraft = false,
}: LiveDashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | PermitType>('all');
  const [statusFilter, setStatusFilter] = useState<'live' | 'all' | 'closed' | 'expired'>('live');

  const todayKey = getLocalDateKey();
  const nowMs = Date.now();

  const metrics = useMemo(() => {
    let activeCount = 0;
    let closedTodayCount = 0;
    let hotActiveCount = 0;
    let heightActiveCount = 0;

    for (const permit of permits) {
      const eff = getEffectiveStatus(permit, nowMs);
      if (permit.status === PermitStatus.ACTIVE) {
        activeCount += 1;
        if (permit.permitType === PermitType.HOT_WORK) hotActiveCount += 1;
        if (permit.permitType === PermitType.HEIGHT_WORK) heightActiveCount += 1;
      } else if (permit.status === PermitStatus.CLOSED) {
        const closedDateKey = permit.closedAt
          ? getLocalDateKey(permit.closedAt.toDate())
          : permit.dateKey;
        if (closedDateKey === todayKey || eff === EffectiveStatus.CLOSED && permit.dateKey === todayKey) {
          closedTodayCount += 1;
        }
      }
    }

    return { activeCount, closedTodayCount, hotActiveCount, heightActiveCount };
  }, [permits, todayKey, nowMs]);

  const filteredPermits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return permits.filter((permit) => {
      const eff = getEffectiveStatus(permit, nowMs);
      if (statusFilter === 'live' && permit.status !== PermitStatus.ACTIVE) return false;
      if (statusFilter === 'closed' && permit.status !== PermitStatus.CLOSED) return false;
      if (statusFilter === 'expired' && eff !== EffectiveStatus.EXPIRED) return false;
      if (typeFilter !== 'all' && permit.permitType !== typeFilter) return false;

      if (q) {
        const hay = `${permit.permitNumber} ${permit.machineNumber} ${permit.locationArea} ${permit.issuerName} ${permit.issuerEmail ?? ''} ${permit.issuingDepartment ?? ''} ${permit.receiverName} ${permit.receiverContractor ?? ''} ${permit.workDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [permits, searchQuery, typeFilter, statusFilter, nowMs]);

  const summaryCards = [
    {
      label: 'Active Permits',
      value: metrics.activeCount,
      hint: 'Currently running on floor',
      Icon: ShieldCheck,
      tone: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Closed Today',
      value: metrics.closedTodayCount,
      hint: `Signed off · ${todayKey}`,
      Icon: CheckCircle2,
      tone: 'text-slate-700 bg-slate-100 border-slate-200',
    },
    {
      label: 'Hot Work Active',
      value: metrics.hotActiveCount,
      hint: 'Fire watch required',
      Icon: Flame,
      tone: 'text-red-700 bg-red-50 border-red-200',
    },
    {
      label: 'Height Work Active',
      value: metrics.heightActiveCount,
      hint: 'Fall arrestor verified',
      Icon: HardHat,
      tone: 'text-amber-700 bg-amber-50 border-amber-200',
    },
  ];

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Live Active Permits
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Shared plant-floor board showing active work, machine IDs, and safety zones in real time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={onOpenPptDeck}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Presentation className="w-4 h-4 text-[#0052CC]" />
            PPT Deck
          </button>
          <button
            type="button"
            onClick={onOpenDemoVideo}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Film className="w-4 h-4 text-[#0052CC]" />
            Demo Video
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasSavedDraft ? (
              <>
                <Save className="w-4 h-4" />
                Resume Saved Draft
              </>
            ) : (
              <>
                <ClipboardPlus className="w-4 h-4" />
                Create New Permit
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map(({ label, value, hint, Icon, tone }) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-slate-600">{label}</span>
              <span className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${tone}`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900 font-display tabular-nums leading-none">
                {loading ? '—' : value}
              </div>
              <div className="text-xs text-slate-500 mt-1.5">{hint}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search machine ID, permit number, area, issuer, or receiver..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'live', label: 'Active' },
                { id: 'expired', label: 'Expired' },
                { id: 'closed', label: 'Closed' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              typeFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            All Permit Types
          </button>
          {PERMIT_TYPE_LIST.map((cfg) => (
            <button
              key={cfg.type}
              type="button"
              onClick={() => setTypeFilter(cfg.type)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                typeFilter === cfg.type
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cfg.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Permits Listing */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {[1, 2, 3].map((row) => (
            <div key={row} className="p-5 animate-pulse flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-slate-200 rounded w-40" />
                <div className="h-3 bg-slate-100 rounded w-72" />
              </div>
              <div className="h-8 bg-slate-200 rounded w-24" />
            </div>
          ))}
        </div>
      ) : filteredPermits.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="mx-auto w-12 h-12 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            {permits.length === 0 ? 'No permits issued yet' : 'No permits match these filters'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mt-1 mb-6">
            {permits.length === 0
              ? 'Issue the first digital Permit to Work or load four sample factory permits to preview the live board.'
              : 'Adjust your search term, status tab, or permit type filter to see other records.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0052CC] hover:bg-[#003D99] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <ClipboardPlus className="w-4 h-4" />
              Issue First Permit
            </button>
            {permits.length === 0 && (
              <button
                type="button"
                onClick={onLoadSamples}
                disabled={loadingSamples}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Database className="w-4 h-4" />
                {loadingSamples ? 'Loading Samples...' : 'Load 4 Sample Permits'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Permit ID</th>
                    <th className="py-3 px-4">Type & Work Scope</th>
                    <th className="py-3 px-4">Machine / Area</th>
                    <th className="py-3 px-4">Issuing Dept</th>
                    <th className="py-3 px-4">Issuer / Receiver</th>
                    <th className="py-3 px-4">Shift & Time</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredPermits.map((permit) => {
                    const typeCfg = PERMIT_TYPES[permit.permitType];
                    const eff = getEffectiveStatus(permit, nowMs);
                    return (
                      <tr key={permit.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {permit.permitNumber}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {permit.ppeCheckedIds.length + (permit.customPpeItems?.length ?? 0)} PPE checked
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top max-w-[260px]">
                          <div className="font-semibold text-slate-900">{typeCfg.shortLabel}</div>
                          <div className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                            {permit.workDescription}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {permit.machineNumber}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">{permit.locationArea}</div>
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          {permit.issuingDepartment ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800">
                              {permit.issuingDepartment}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs">
                          <div className="text-slate-900 font-medium">{permit.issuerName}</div>
                          {permit.issuerEmail && (
                            <div className="text-[11px] font-mono text-slate-500 truncate max-w-[190px]">
                              {permit.issuerEmail}
                            </div>
                          )}
                          <div className="text-slate-600 mt-0.5">{permit.receiverName}</div>
                          {permit.receiverContractor && (
                            <div className="text-[11px] text-slate-500">{permit.receiverContractor}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-slate-900">{formatShiftLabel(permit.shift)}</div>
                          <div className="text-slate-500 mt-0.5">
                            {formatTimestamp(permit.issuedAt, false)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <StatusBadge status={eff} compact />
                          {permit.approvalStatus === ApprovalStatus.APPROVED ? (
                            <div className="mt-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                              Approved ({permit.approverRole ?? getApproverRoleForShift(permit.shift)})
                            </div>
                          ) : permit.approvalStatus === ApprovalStatus.REJECTED ? (
                            <div className="mt-1 text-[11px] font-semibold text-red-700 whitespace-nowrap">
                              Rejected ({permit.approverRole ?? getApproverRoleForShift(permit.shift)})
                            </div>
                          ) : permit.status === PermitStatus.ACTIVE ? (
                            <div className="mt-1 text-[11px] font-semibold text-amber-700 whitespace-nowrap">
                              Pending {permit.approverRole ?? getApproverRoleForShift(permit.shift)}
                            </div>
                          ) : null}
                        </td>
                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewPermit(permit)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            {permit.status === PermitStatus.ACTIVE && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onEditPermit(permit)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                                >
                                  <PencilLine className="w-3.5 h-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onClosePermit(permit)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors cursor-pointer"
                                >
                                  Close
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Card List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-3">
            {filteredPermits.map((permit) => {
              const typeCfg = PERMIT_TYPES[permit.permitType];
              const eff = getEffectiveStatus(permit, nowMs);
              return (
                <article
                  key={permit.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {permit.permitNumber}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {typeCfg.shortLabel} · {formatShiftLabel(permit.shift)}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <StatusBadge status={eff} compact />
                      {permit.approvalStatus === ApprovalStatus.APPROVED ? (
                        <span className="text-[10px] font-semibold text-emerald-700">
                          Approved ({permit.approverRole ?? getApproverRoleForShift(permit.shift)})
                        </span>
                      ) : permit.approvalStatus === ApprovalStatus.REJECTED ? (
                        <span className="text-[10px] font-semibold text-red-700">
                          Rejected ({permit.approverRole ?? getApproverRoleForShift(permit.shift)})
                        </span>
                      ) : permit.status === PermitStatus.ACTIVE ? (
                        <span className="text-[10px] font-semibold text-amber-700">
                          Pending {permit.approverRole ?? getApproverRoleForShift(permit.shift)}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <div>
                      <span className="text-slate-500 block">Machine ID</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {permit.machineNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Area</span>
                      <span className="font-semibold text-slate-900">{permit.locationArea}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 line-clamp-2">{permit.workDescription}</p>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      Issuer: {permit.issuerName}
                      {permit.issuerEmail ? ` (${permit.issuerEmail})` : ''}
                    </span>
                    {permit.issuingDepartment && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">{permit.issuingDepartment}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      Receiver: {permit.receiverName}
                      {permit.receiverContractor ? ` (${permit.receiverContractor})` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Issued {formatTimestamp(permit.issuedAt, false)}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onViewPermit(permit)}
                      className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Details
                    </button>
                    {permit.status === PermitStatus.ACTIVE && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEditPermit(permit)}
                          className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          <PencilLine className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onClosePermit(permit)}
                          className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
                        >
                          Close Permit
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
