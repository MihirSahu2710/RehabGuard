import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardList,
  QrCode,
  ShieldAlert,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  ClinicalAlert,
  ExerciseItem,
  Patient,
  PhysioFollowUp,
} from '../../types/clinical';
import { getAdherencePercent } from '../../lib/ragEngine';
import { RagBadge } from '../shared/RagBadge';
import { QrCard } from '../shared/QrCard';
import { RecoveryProgressChart } from '../analytics/RecoveryProgressChart';
import { ExercisePrescriptionEditor } from './ExercisePrescriptionEditor';
import { FollowUpTracker } from './FollowUpTracker';

interface PatientDetailPanelProps {
  patient: Patient;
  patientAlerts: ClinicalAlert[];
  patientFollowUps: PhysioFollowUp[];
  onSaveExercises: (exercises: ExerciseItem[]) => void;
  onToggleFollowUp: (id: string) => void;
  onAddFollowUp: (input: {
    scheduledDate: string;
    mode: 'Video Tele-Rehab' | 'Home Visit' | 'OPD Review';
    romDegrees?: string;
    clinicianNotes: string;
  }) => boolean;
}

export const PatientDetailPanel: React.FC<PatientDetailPanelProps> = ({
  patient,
  patientAlerts,
  patientFollowUps,
  onSaveExercises,
  onToggleFollowUp,
  onAddFollowUp,
}) => {
  const [chartTab, setChartTab] = useState<'pain-walking' | 'adherence'>(
    'pain-walking'
  );
  const latest = patient.logs[patient.logs.length - 1];
  const adherence = latest ? getAdherencePercent(latest) : 0;

  return (
    <section
      id="patient-detail-panel"
      aria-label="Selected patient details"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Main Patient Record & Recovery Logs */}
      <div className="card-surface min-w-0 space-y-6 p-5 sm:p-6 lg:col-span-7">
        {/* Patient Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Stethoscope className="h-4 w-4 text-teal-600" />
              <h2 className="font-display text-xl font-extrabold text-navy-900">
                {patient.name}
              </h2>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                {patient.id}
              </span>
              <RagBadge status={patient.ragStatus} size="sm" />
            </div>
            <p className="mt-1.5 text-xs text-slate-600">
              <strong className="text-navy-900">{patient.surgeryType}</strong> • Day{' '}
              {patient.postOpDay} of 90 • {patient.hospitalName} • Surgeon:{' '}
              {patient.surgeonName}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              Caregiver: <strong>{patient.caregiverName}</strong> (
              {patient.caregiverRelation}) • Family: {patient.familyMemberName}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to={`/c/${patient.token}`}
              className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <QrCode className="h-3.5 w-3.5 text-teal-700" />
              Caregiver Portal
            </Link>
            <Link
              to={`/f/${patient.token}`}
              className="btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <Users className="h-3.5 w-3.5 text-teal-700" />
              Family Digest
            </Link>
          </div>
        </div>

        {/* Rule-Based Clinical Triage Summary (Explicitly non-AI diagnosis) */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-navy-900">
              <ShieldAlert className="h-4 w-4 text-teal-700" />
              Rule-Based Triage Summary
            </span>
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              Latest Adherence: {adherence}%
            </span>
          </div>
          <p className="mt-1 text-slate-700">{patient.ragReason}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            Threshold protocol notice: Highlights caregiver-reported values for clinician
            review; does not perform automated AI diagnosis.
          </p>
        </div>

        {/* Patient Alert Response Status History */}
        {patientAlerts.length > 0 && (
          <div className="space-y-2">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              Alert Response Status ({patientAlerts.length})
            </h3>
            <div className="space-y-2">
              {patientAlerts.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-navy-900">{a.id}</span>{' '}
                    <span className="text-slate-600">• {a.triggerReason}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        a.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : a.status === 'acknowledged'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {a.status}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {a.createdAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Recovery Charts */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-navy-900">
              Patient Recovery Progress Chart
            </h3>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setChartTab('pain-walking')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  chartTab === 'pain-walking'
                    ? 'bg-white text-navy-900 shadow-saas-xs'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                Pain &amp; Walking
              </button>
              <button
                type="button"
                onClick={() => setChartTab('adherence')}
                className={`rounded-lg px-2.5 py-1 transition ${
                  chartTab === 'adherence'
                    ? 'bg-white text-navy-900 shadow-saas-xs'
                    : 'text-slate-500 hover:text-navy-900'
                }`}
              >
                Exercise Adherence %
              </button>
            </div>
          </div>

          <RecoveryProgressChart
            logs={patient.logs}
            mode={chartTab}
            walkingTarget={patient.walkingTargetMinutes}
          />
        </div>

        {/* Recovery Updates Feed */}
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
            <ClipboardList className="h-4 w-4 text-teal-600" />
            Recent Recovery Updates
          </h3>
          <div className="space-y-2.5">
            {patient.logs
              .slice(-4)
              .reverse()
              .map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-navy-900">
                    <span>
                      Day {log.postOpDay} ({log.date}) • {log.loggedAt}
                    </span>
                    <span className="font-mono text-teal-700 tabular-nums">
                      Pain {log.painScore}/10 • {log.walkingMinutes}m ({log.mobilityAid}) •{' '}
                      {log.completedExerciseIds.length}/{log.totalPrescribed} Ex • Swelling:{' '}
                      {log.swellingLevel}
                    </span>
                  </div>
                  {log.redFlags.length > 0 && (
                    <p className="mt-1.5 font-semibold text-rose-700">
                      Reported urgent signs: {log.redFlags.join(', ')}
                    </p>
                  )}
                  <p className="mt-1 text-slate-600">“{log.caregiverNote}”</p>
                </div>
              ))}
          </div>
        </div>

        <ExercisePrescriptionEditor
          patientName={patient.name}
          exercises={patient.exercises}
          onSaveExercises={onSaveExercises}
        />
      </div>

      {/* Right Column: Record Clinician Follow-Up + QR Card */}
      <div className="min-w-0 space-y-6 lg:col-span-5">
        <FollowUpTracker
          followUps={patientFollowUps}
          selectedPatientName={patient.name}
          onToggleStatus={onToggleFollowUp}
          onAddFollowUp={onAddFollowUp}
          title={`Follow-ups — ${patient.name}`}
        />

        <QrCard patient={patient} />
      </div>
    </section>
  );
};
