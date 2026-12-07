import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ArrowUpDown,
  ChevronRight,
  Search,
} from 'lucide-react';
import { Patient, RagStatus } from '../../types/clinical';
import { getAdherencePercent } from '../../lib/ragEngine';
import { RagBadge } from '../shared/RagBadge';
import { EmptyState } from '../shared/EmptyState';
import { AnimatedProgressBar } from '../motion/MotionPrimitives';

export type SortKey = 'risk' | 'pain' | 'adherence' | 'pod';

interface PatientTriageTableProps {
  patients: Patient[];
  totalCount: number;
  redCount: number;
  amberCount: number;
  greenCount: number;
  ragFilter: 'all' | RagStatus;
  searchQuery: string;
  sortBy: SortKey;
  selectedPatientId?: string;
  onChangeFilter: (filter: 'all' | RagStatus) => void;
  onChangeSearch: (q: string) => void;
  onChangeSort: (sort: SortKey) => void;
  onSelectPatient: (id: string) => void;
  onResetFilters: () => void;
}

function getPainTrend(patient: Patient) {
  const logs = patient.logs;
  const latest = logs[logs.length - 1];
  const prev = logs.length > 1 ? logs[logs.length - 2] : undefined;
  if (!latest) return { current: null, delta: 0 };
  const delta = prev ? latest.painScore - prev.painScore : 0;
  return { current: latest.painScore, delta };
}

export const PatientTriageTable: React.FC<PatientTriageTableProps> = ({
  patients,
  totalCount,
  redCount,
  amberCount,
  greenCount,
  ragFilter,
  searchQuery,
  sortBy,
  selectedPatientId,
  onChangeFilter,
  onChangeSearch,
  onChangeSort,
  onSelectPatient,
  onResetFilters,
}) => {
  return (
    <div className="card-surface min-w-0 overflow-hidden">
      {/* Header & Filter Bar */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 p-4 xl:flex-row xl:items-center">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/70 p-1">
          {(
            [
              { key: 'all', label: `All (${totalCount})` },
              { key: 'red', label: `Red (${redCount})` },
              { key: 'amber', label: `Amber (${amberCount})` },
              { key: 'green', label: `Green (${greenCount})` },
            ] as const
          ).map((tab) => {
            const active = ragFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChangeFilter(tab.key)}
                className={`relative min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  active ? 'text-navy-900' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="clinician-rag-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-saas-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              aria-label="Search patients"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Search patient, ID, surgery..."
              className="min-h-[38px] w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs focus:border-teal-500 focus:bg-white focus:outline-none sm:w-56"
            />
          </div>

          <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-600">
            <ArrowUpDown className="h-3.5 w-3.5 text-teal-700" />
            <select
              aria-label="Sort patient cohort"
              value={sortBy}
              onChange={(e) => onChangeSort(e.target.value as SortKey)}
              className="bg-transparent text-xs font-semibold text-navy-900 focus:outline-none"
            >
              <option value="risk">Sort: Clinical Priority</option>
              <option value="pain">Sort: Highest Pain</option>
              <option value="adherence">Sort: Lowest Adherence</option>
              <option value="pod">Sort: Recovery Day</option>
            </select>
          </div>
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={Search}
            title="No matching patients found"
            description="Try clearing your search term or switching back to all clinical status groups."
            actionLabel="Reset Filters"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <>
          {/* Mobile / Tablet Card Grid */}
          <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-2 md:gap-3 md:divide-y-0 md:p-4 xl:hidden">
            {patients.map((p) => {
              const latest = p.logs[p.logs.length - 1];
              const adherence = latest ? getAdherencePercent(latest) : 0;
              const { current, delta } = getPainTrend(p);
              const isSelected = selectedPatientId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPatient(p.id)}
                  className={`w-full p-4 text-left transition-colors md:rounded-xl md:border md:border-slate-200/80 ${
                    isSelected ? 'bg-mint-50/70 md:border-teal-400' : 'hover:bg-slate-50/90'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-navy-900">{p.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {p.id} • Day {p.postOpDay} of 90
                      </p>
                    </div>
                    <RagBadge status={p.ragStatus} size="sm" />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-800">
                    {p.surgeryType}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
                    <span className="font-mono font-semibold">
                      Pain:{' '}
                      {current !== null
                        ? `${current}/10 (${delta > 0 ? `+${delta}` : delta})`
                        : '—'}
                    </span>
                    <span className="font-mono font-semibold text-teal-700">
                      Adherence: {adherence}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Updated: {latest ? latest.loggedAt : 'Pending'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-teal-700">
                      Review <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Wide Desktop Data Table */}
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Patient ID</th>
                  <th className="px-4 py-3">Surgery Type</th>
                  <th className="px-4 py-3">Recovery Day</th>
                  <th className="px-4 py-3">Exercise Adherence</th>
                  <th className="px-4 py-3">Pain Trend</th>
                  <th className="px-4 py-3">Clinical Status</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => {
                  const latest = p.logs[p.logs.length - 1];
                  const adherence = latest ? getAdherencePercent(latest) : 0;
                  const { current, delta } = getPainTrend(p);
                  const isSelected = selectedPatientId === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => onSelectPatient(p.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-mint-50/70' : 'hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-bold text-navy-900">
                          {p.id}
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          {p.name}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-semibold text-slate-800">
                          {p.surgeryType}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {p.physiotherapistName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-navy-900 tabular-nums">
                        Day {p.postOpDay} / 90
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16">
                            <AnimatedProgressBar
                              percent={adherence}
                              heightClassName="h-1.5"
                              barClassName={
                                adherence >= 75
                                  ? 'bg-emerald-500'
                                  : adherence >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                            {adherence}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {current !== null ? (
                          <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums">
                            <span className="font-bold text-navy-900">
                              {current}/10
                            </span>
                            {delta > 0 ? (
                              <span className="inline-flex items-center gap-0.5 rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                <ArrowUpRight className="h-3 w-3" />+{delta}
                              </span>
                            ) : delta < 0 ? (
                              <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                <ArrowDownRight className="h-3 w-3" />
                                {delta}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                <ArrowRight className="h-3 w-3" />0
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <RagBadge status={p.ragStatus} size="sm" />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <span className="block font-medium text-slate-800">
                          {latest ? latest.loggedAt : '—'}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {latest ? latest.date : ''}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatient(p.id);
                          }}
                          className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                            isSelected
                              ? 'border-teal-600 bg-teal-600 text-white'
                              : 'border-slate-200 bg-white text-navy-900 hover:bg-slate-50'
                          }`}
                        >
                          Open
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
