import { useMemo, useState } from 'react';
import { Calendar, Download, Eye, PencilLine, Search, X } from 'lucide-react';
import {
  PERMIT_TYPES,
  PERMIT_TYPE_LIST,
  PLANT_AREAS,
  formatShiftLabel,
  getApproverRoleForShift,
  getLocalDateKey,
} from '@/src/constants/ptw';
import { exportPermitsToCsv } from '@/src/lib/exportCsv';
import { formatTimestamp, getEffectiveStatus } from '@/src/lib/ptwService';
import { StatusBadge } from '@/src/components/StatusBadge';
import { ApprovalStatus, PermitStatus, PermitType, type PermitRecord } from '@/src/types/ptw';

interface HistoryArchiveViewProps {
  permits: PermitRecord[];
  loading: boolean;
  onViewPermit: (permit: PermitRecord) => void;
  onEditPermit: (permit: PermitRecord) => void;
}

export function HistoryArchiveView({
  permits,
  loading,
  onViewPermit,
  onEditPermit,
}: HistoryArchiveViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | PermitType>('all');
  const [areaFilter, setAreaFilter] = useState<string>('all');

  const nowMs = Date.now();

  const availableAreas = useMemo(() => {
    const set = new Set<string>(PLANT_AREAS);
    for (const p of permits) {
      if (p.locationArea) {
        const dept = p.locationArea.split('—')[0].trim();
        set.add(dept || p.locationArea);
      }
    }
    return Array.from(set).sort();
  }, [permits]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return permits.filter((permit) => {
      if (selectedDate && permit.dateKey !== selectedDate) return false;
      if (typeFilter !== 'all' && permit.permitType !== typeFilter) return false;
      if (
        areaFilter !== 'all' &&
        permit.locationArea !== areaFilter &&
        !permit.locationArea.startsWith(`${areaFilter} —`)
      ) {
        return false;
      }

      if (q) {
        const hay = `${permit.permitNumber} ${permit.machineNumber} ${permit.locationArea} ${permit.issuerName} ${permit.issuerEmail ?? ''} ${permit.issuingDepartment ?? ''} ${permit.receiverName} ${permit.receiverContractor ?? ''} ${permit.workDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [permits, selectedDate, typeFilter, areaFilter, searchQuery]);

  function handleExportCsv() {
    if (filtered.length === 0) return;
    const label = selectedDate || `all-${getLocalDateKey()}`;
    exportPermitsToCsv(filtered, label);
  }

  function handleClearFilters() {
    setSelectedDate('');
    setSearchQuery('');
    setTypeFilter('all');
    setAreaFilter('all');
  }

  const hasFilters = Boolean(selectedDate || searchQuery || typeFilter !== 'all' || areaFilter !== 'all');

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            History & Archive
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse 1-year (12-month) daily permit logs by date, search by machine or personnel, print PDFs, or export to CSV/Excel.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export CSV / Excel ({filtered.length})
        </button>
      </div>

      {/* Filters Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="archiveDate" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Filter by Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="archiveDate"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="archiveType" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Permit Type
            </label>
            <select
              id="archiveType"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | PermitType)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            >
              <option value="all">All Permit Types</option>
              {PERMIT_TYPE_LIST.map((cfg) => (
                <option key={cfg.type} value={cfg.type}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="archiveArea" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Plant Area
            </label>
            <select
              id="archiveArea"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
            >
              <option value="all">All Areas</option>
              {availableAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="archiveSearch" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Search Records
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="archiveSearch"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Machine ID, issuer, receiver..."
                className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="tabular-nums font-medium">
              Showing {filtered.length} of {permits.length} stored records
            </span>
            {selectedDate && (
              <span className="font-mono text-slate-800">· Date: {selectedDate}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate(getLocalDateKey())}
              className="text-[#0052CC] hover:underline font-semibold cursor-pointer"
            >
              Today&apos;s Log
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Table */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          Loading permit archive...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="text-base font-bold text-slate-900">No archived permits found</h2>
          <p className="text-sm text-slate-600 mt-1">
            Try picking another date or clearing your active search filters.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Date & Shift</th>
                  <th className="py-3 px-4">Permit ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Machine / Area</th>
                  <th className="py-3 px-4">Issuing Dept</th>
                  <th className="py-3 px-4">Issuer / Receiver</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((permit) => {
                  const eff = getEffectiveStatus(permit, nowMs);
                  return (
                    <tr
                      key={permit.id}
                      onClick={() => onViewPermit(permit)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{permit.dateKey}</div>
                        <div className="text-xs text-slate-500">
                          {formatShiftLabel(permit.shift)} · {formatTimestamp(permit.issuedAt, false)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[#0052CC] tabular-nums whitespace-nowrap">
                        {permit.permitNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                        {PERMIT_TYPES[permit.permitType].shortLabel}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono font-semibold text-slate-900">
                          {permit.machineNumber}
                        </div>
                        <div className="text-xs text-slate-600">{permit.locationArea}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {permit.issuingDepartment ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800">
                            {permit.issuingDepartment}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="font-medium text-slate-900">{permit.issuerName}</div>
                        {permit.issuerEmail && (
                          <div className="text-[11px] font-mono text-slate-500 truncate max-w-[190px]">
                            {permit.issuerEmail}
                          </div>
                        )}
                        <div className="text-slate-600">{permit.receiverName}</div>
                        {permit.receiverContractor && (
                          <div className="text-[11px] text-slate-500">{permit.receiverContractor}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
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
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {permit.status === PermitStatus.ACTIVE && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditPermit(permit);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              <PencilLine className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewPermit(permit);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Open
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
