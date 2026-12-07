import React, { useState } from 'react';
import { CalendarClock, CheckCircle2, Plus } from 'lucide-react';
import { Patient, PhysioFollowUp } from '../../types/clinical';
import { EmptyState } from '../shared/EmptyState';

interface FollowUpTrackerProps {
  followUps: PhysioFollowUp[];
  patients?: Patient[];
  selectedPatientName?: string;
  onSelectPatient?: (patientId: string) => void;
  onToggleStatus: (id: string) => void;
  onAddFollowUp: (input: {
    scheduledDate: string;
    mode: 'Video Tele-Rehab' | 'Home Visit' | 'OPD Review';
    romDegrees?: string;
    clinicianNotes: string;
  }) => boolean;
  title?: string;
}

export const FollowUpTracker: React.FC<FollowUpTrackerProps> = ({
  followUps,
  patients,
  selectedPatientName,
  onSelectPatient,
  onToggleStatus,
  onAddFollowUp,
  title = 'Follow-up Queue',
}) => {
  const [datePart, setDatePart] = useState('2026-12-10');
  const [timePart, setTimePart] = useState('11:00');
  const [mode, setMode] = useState<'Video Tele-Rehab' | 'Home Visit' | 'OPD Review'>(
    'Video Tele-Rehab'
  );
  const [romDegrees, setRomDegrees] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = `${datePart} • ${timePart}`;
    const ok = onAddFollowUp({
      scheduledDate: formatted,
      mode,
      romDegrees: romDegrees.trim() || undefined,
      clinicianNotes: notes,
    });
    if (ok) {
      setNotes('');
      setRomDegrees('');
    }
  };

  const pendingCount = followUps.filter((f) => f.status !== 'completed').length;

  return (
    <div className="card-surface min-w-0 p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-teal-600" />
          <h3 className="text-sm font-bold text-navy-900">{title}</h3>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700 tabular-nums">
          {pendingCount} Scheduled
        </span>
      </div>

      <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
        {followUps.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No follow-ups scheduled"
            description="Record a tele-rehab, home visit, or OPD check-in below."
          />
        ) : (
          followUps.map((fu) => {
            const patient = patients?.find((p) => p.id === fu.patientId);
            return (
              <div
                key={fu.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  {patient && (
                    <button
                      type="button"
                      onClick={() => onSelectPatient?.(patient.id)}
                      className="mb-1 inline-flex items-center gap-1.5 font-bold text-teal-800 hover:underline"
                    >
                      <span>{patient.name}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        ({patient.id})
                      </span>
                    </button>
                  )}
                  <p className="font-bold text-navy-900">
                    {fu.scheduledDate} • {fu.mode}
                  </p>
                  <p className="mt-0.5 text-slate-600">{fu.clinicianNotes}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-medium text-slate-500">
                      {fu.physiotherapist}
                    </span>
                    {fu.romDegrees && (
                      <span className="inline-block rounded-md border border-teal-200 bg-mint-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-800">
                        ROM: {fu.romDegrees}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleStatus(fu.id)}
                  className={`min-h-[34px] shrink-0 rounded-lg px-2.5 py-1 font-semibold transition ${
                    fu.status === 'completed'
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-mint-50 hover:text-teal-800'
                  }`}
                >
                  {fu.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : (
                    'Mark Done'
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 space-y-2.5 border-t border-slate-100 pt-4"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {selectedPatientName
            ? `Record Follow-Up for ${selectedPatientName}`
            : 'Record Clinician Follow-Up'}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            aria-label="Follow-up date"
            value={datePart}
            onChange={(e) => setDatePart(e.target.value)}
            className="min-h-[36px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          />
          <input
            type="time"
            aria-label="Follow-up time"
            value={timePart}
            onChange={(e) => setTimePart(e.target.value)}
            className="min-h-[36px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <select
            aria-label="Follow-up mode"
            value={mode}
            onChange={(e) =>
              setMode(
                e.target.value as 'Video Tele-Rehab' | 'Home Visit' | 'OPD Review'
              )
            }
            className="min-h-[36px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="Video Tele-Rehab">Video Tele-Rehab</option>
            <option value="Home Visit">Home Visit</option>
            <option value="OPD Review">OPD Review</option>
          </select>
          <input
            type="text"
            value={romDegrees}
            onChange={(e) => setRomDegrees(e.target.value)}
            placeholder="ROM target (e.g., 95° flexion)"
            className="min-h-[36px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
          />
        </div>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Clinician note (e.g., called caregiver, assess knee flexion)"
          className="min-h-[38px] w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
        />
        <button type="submit" className="btn-navy min-h-[40px] w-full py-2 text-xs">
          <Plus className="h-3.5 w-3.5" />
          Record Follow-Up
        </button>
      </form>
    </div>
  );
};
