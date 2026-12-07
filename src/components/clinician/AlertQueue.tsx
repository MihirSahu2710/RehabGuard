import React, { useState } from 'react';
import { AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import { ClinicalAlert, Patient } from '../../types/clinical';
import { EmptyState } from '../shared/EmptyState';

interface AlertQueueProps {
  alerts: ClinicalAlert[];
  patients: Patient[];
  onSelectPatient: (patientId: string) => void;
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string, resolutionNote: string) => void;
  title?: string;
}

export const AlertQueue: React.FC<AlertQueueProps> = ({
  alerts,
  patients,
  onSelectPatient,
  onAcknowledge,
  onResolve,
  title = 'Recent Alerts & SLA Queue',
}) => {
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const openAlerts = alerts.filter((a) => a.status !== 'resolved');
  const redOpenCount = openAlerts.filter((a) => a.severity === 'red').length;

  return (
    <div className="card-surface flex min-w-0 flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-500" />
          <h2 className="text-sm font-bold text-navy-900">{title}</h2>
        </div>
        <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 tabular-nums">
          {openAlerts.length} Active
        </span>
      </div>

      {/* Red-Flag Under-120-Min SLA Banner */}
      <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-[11px]">
        <span className="flex items-center gap-1.5 font-semibold text-navy-900">
          <Clock className="h-3.5 w-3.5 text-teal-700" />
          Red-Flag Outreach SLA: &lt; 120 min
        </span>
        <span className="font-mono font-bold text-rose-700 tabular-nums">
          {redOpenCount > 0 ? `${redOpenCount} pending` : 'SLA Clear'}
        </span>
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          tone="success"
          title="All alerts handled"
          description="No threshold alerts are waiting for clinician review."
        />
      ) : (
        <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
          {alerts.map((alert) => {
            const patient = patients.find((p) => p.id === alert.patientId);
            const isResolving = resolvingId === alert.id;
            const isRed = alert.severity === 'red';
            const slaLabel =
              alert.status === 'resolved'
                ? 'Outreach Logged (< 120m SLA Met)'
                : alert.status === 'acknowledged'
                ? isRed
                  ? 'Acknowledged • Outreach In Progress (< 120m SLA)'
                  : 'Acknowledged • Review Queued'
                : isRed
                ? 'Needs Call (< 120m SLA Target)'
                : 'Monitor Threshold Triggered';

            return (
              <div
                key={alert.id}
                className={`rounded-xl border p-3.5 text-xs transition ${
                  alert.status === 'resolved'
                    ? 'border-slate-200 bg-slate-50/70 opacity-80'
                    : isRed
                    ? 'border-rose-200 bg-rose-50/60'
                    : 'border-amber-200 bg-amber-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => patient && onSelectPatient(patient.id)}
                    className="text-left font-bold text-navy-900 hover:text-teal-700 hover:underline"
                  >
                    {patient?.name ?? alert.patientId}{' '}
                    <span className="font-mono text-[10px] font-semibold text-slate-500">
                      ({alert.patientId})
                    </span>
                  </button>
                  <span className="font-mono text-[10px] text-slate-500">
                    {alert.createdAt}
                  </span>
                </div>

                <p className="mt-1.5 leading-relaxed text-slate-700">
                  {alert.triggerReason}
                </p>

                {/* Alert Response & SLA Status */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      alert.status === 'resolved'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : alert.status === 'acknowledged'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-rose-200 bg-white text-rose-700'
                    }`}
                  >
                    {alert.status}
                  </span>
                  <span className="text-[11px] font-medium text-slate-600">
                    {slaLabel}
                  </span>
                </div>

                {alert.resolutionNote && alert.status === 'resolved' && (
                  <p className="mt-2 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] text-emerald-800">
                    <strong>Follow-up logged:</strong> {alert.resolutionNote}
                  </p>
                )}

                {alert.status !== 'resolved' && !isResolving && (
                  <div className="mt-3 flex flex-wrap justify-end gap-1.5">
                    {alert.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onAcknowledge(alert.id)}
                        className="min-h-[32px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setResolvingId(alert.id);
                        setNoteInput('');
                      }}
                      className="min-h-[32px] rounded-lg bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
                    >
                      Log Outreach &amp; Resolve
                    </button>
                  </div>
                )}

                {isResolving && (
                  <div className="mt-3 space-y-2 border-t border-black/10 pt-2.5">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Outreach action (e.g., Called caregiver within SLA, icing advised)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setResolvingId(null)}
                        className="min-h-[30px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResolve(
                            alert.id,
                            noteInput.trim() || 'Clinician outreach logged (<120m SLA)'
                          );
                          setResolvingId(null);
                          setNoteInput('');
                        }}
                        className="min-h-[30px] rounded-lg bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
                      >
                        Confirm Resolve
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
