import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { getAdherencePercent } from '../lib/ragEngine';
import { RagStatus, SurgeryType } from '../types/clinical';
import { PortalShell } from '../components/layout/PortalShell';
import { RagBadge } from '../components/shared/RagBadge';
import { QrCard } from '../components/shared/QrCard';
import { StatusBanner } from '../components/shared/StatusBanner';
import { EmptyState } from '../components/shared/EmptyState';
import { ChartSkeleton, DashboardSkeleton } from '../components/shared/Skeleton';
import { RecoveryProgressChart } from '../components/analytics/RecoveryProgressChart';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
} from '../components/motion/MotionPrimitives';

const SURGERY_OPTIONS: SurgeryType[] = [
  'Total Knee Replacement (TKR)',
  'Total Hip Replacement (THR)',
  'ACL Reconstruction',
  'Lumbar Spine ORIF',
  'Proximal Femur Fixation',
];

export const ClinicianDashboardPage: React.FC = () => {
  const {
    patients,
    alerts,
    followUps,
    updateAlertStatus,
    addFollowUp,
    toggleFollowUpStatus,
    enrollDemoPatient,
  } = useClinicalStore();

  const [ragFilter, setRagFilter] = useState<'all' | RagStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patients[1]?.id ?? patients[0]?.id ?? ''
  );
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [loadingChart, setLoadingChart] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [followUpDate, setFollowUpDate] = useState('2026-12-09 • 11:30 AM');
  const [followUpMode, setFollowUpMode] = useState<
    'Video Tele-Rehab' | 'Home Visit' | 'OPD Review'
  >('Video Tele-Rehab');
  const [followUpNote, setFollowUpNote] = useState('');

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState(65);
  const [newSurgery, setNewSurgery] = useState<SurgeryType>(
    'Total Knee Replacement (TKR)'
  );
  const [newCaregiver, setNewCaregiver] = useState('');
  const [newFamily, setNewFamily] = useState('');

  const filteredPatients = patients.filter((p) => {
    const matchesRag = ragFilter === 'all' || p.ragStatus === ragFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.surgeryType.toLowerCase().includes(q) ||
      p.hospitalName.toLowerCase().includes(q);
    return matchesRag && matchesSearch;
  });

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ??
    filteredPatients[0] ??
    patients[0];

  const redCount = patients.filter((p) => p.ragStatus === 'red').length;
  const amberCount = patients.filter((p) => p.ragStatus === 'amber').length;
  const greenCount = patients.filter((p) => p.ragStatus === 'green').length;
  const openAlerts = alerts.filter((a) => a.status !== 'resolved');

  const avgAdherence = Math.round(
    patients.reduce((acc, p) => {
      const latest = p.logs[p.logs.length - 1];
      return acc + (latest ? getAdherencePercent(latest) : 0);
    }, 0) / Math.max(1, patients.length)
  );

  const patientFollowUps = followUps.filter(
    (f) => f.patientId === selectedPatient?.id
  );

  const selectPatientWithTransition = (id: string) => {
    setSelectedPatientId(id);
    setLoadingChart(true);
    setTimeout(() => setLoadingChart(false), 180);
  };

  const simulateRefresh = () => {
    setLoadingDashboard(true);
    setTimeout(() => setLoadingDashboard(false), 300);
  };

  const handleScheduleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    if (!followUpDate.trim() || !followUpNote.trim()) {
      setBanner({
        type: 'error',
        message: 'Please provide both a follow-up date/time and clinical focus note.',
      });
      return;
    }
    addFollowUp({
      patientId: selectedPatient.id,
      scheduledDate: followUpDate.trim(),
      mode: followUpMode,
      status: 'scheduled',
      physiotherapist: selectedPatient.physiotherapistName,
      clinicianNotes: followUpNote.trim(),
    });
    setFollowUpNote('');
    setBanner({
      type: 'success',
      message: `Physiotherapist follow-up scheduled for ${selectedPatient.name}.`,
    });
  };

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCaregiver.trim()) {
      setEnrollError(
        'Patient name and primary caregiver name are required to generate a discharge QR.'
      );
      return;
    }
    if (!Number.isFinite(newAge) || newAge < 1 || newAge > 115) {
      setEnrollError('Please enter a valid patient age between 1 and 115.');
      return;
    }
    setEnrollError(null);
    setEnrolling(true);
    setTimeout(() => {
      const created = enrollDemoPatient({
        name: newName.trim(),
        age: Number(newAge) || 65,
        gender: 'Male',
        city: 'Pune',
        surgeryType: newSurgery,
        hospitalName: 'Sahyadri Ortho Care (Demo)',
        surgeonName: 'Dr. Arvind Deshpande',
        physiotherapistName: 'Dr. Sneha Kulkarni, PT',
        caregiverName: newCaregiver.trim(),
        caregiverRelation: 'Family Caregiver',
        familyMemberName: newFamily.trim() || 'Family Contact',
        familyRelation: 'Son/Daughter',
        walkingTargetMinutes: 15,
      });
      setEnrolling(false);
      setSelectedPatientId(created.id);
      setShowEnrollModal(false);
      setNewName('');
      setNewCaregiver('');
      setNewFamily('');
      setBanner({
        type: 'success',
        message: `Enrolled fictional patient ${created.name} (${created.id}) and generated their QR Caregiver packet.`,
      });
    }, 260);
  };

  return (
    <PortalShell
      portalName="Clinician Triage Console"
      portalBadge="Red / Amber / Green Engine"
      activePortal="clinician"
      activePatientId={selectedPatient?.id}
      onSelectPatient={(id) => selectPatientWithTransition(id)}
      onSimulateRefresh={simulateRefresh}
      headerActions={
        <button
          type="button"
          onClick={() => {
            setEnrollError(null);
            setShowEnrollModal(true);
          }}
          className="btn-primary py-1.5 px-3 text-xs"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Enroll Demo + QR</span>
        </button>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {banner && (
          <StatusBanner
            type={banner.type}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        )}

        {loadingDashboard ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <div className="card-surface card-hover p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Active Cohort
                  </p>
                  <Users className="h-4 w-4 text-slate-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={patients.length} />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Days 1–90 post-op</p>
              </div>

              <div className="card-surface card-hover border-rose-200/80 bg-rose-50/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    Red • Urgent
                  </p>
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold text-rose-700 tabular-nums">
                  <AnimatedCounter value={redCount} />
                </p>
                <p className="mt-0.5 text-[11px] text-rose-600">Immediate call needed</p>
              </div>

              <div className="card-surface card-hover border-amber-200/80 bg-amber-50/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Amber • Monitor
                  </p>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold text-amber-700 tabular-nums">
                  <AnimatedCounter value={amberCount} />
                </p>
                <p className="mt-0.5 text-[11px] text-amber-700">Physio review queued</p>
              </div>

              <div className="card-surface card-hover border-emerald-200/80 bg-emerald-50/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    Green • On Track
                  </p>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                  <AnimatedCounter value={greenCount} />
                </p>
                <p className="mt-0.5 text-[11px] text-emerald-600">Milestones met</p>
              </div>

              <div className="card-surface card-hover col-span-2 p-4 lg:col-span-1">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Avg Adherence
                  </p>
                  <Activity className="h-4 w-4 text-teal-600" />
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold text-teal-700 tabular-nums">
                  <AnimatedCounter value={avgAdherence} suffix="%" />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Prescribed routines</p>
              </div>
            </div>

            {/* Cohort Status Distribution Bar */}
            <div className="card-surface p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-navy-900">
                  Cohort Risk Distribution
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {redCount} Red • {amberCount} Amber • {greenCount} Green
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(redCount / Math.max(1, patients.length)) * 100}%`,
                  }}
                  transition={{ duration: 0.5, ease: EASE_PREMIUM }}
                  className="bg-rose-500"
                  title={`Red: ${redCount}`}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(amberCount / Math.max(1, patients.length)) * 100}%`,
                  }}
                  transition={{ duration: 0.5, delay: 0.05, ease: EASE_PREMIUM }}
                  className="bg-amber-400"
                  title={`Amber: ${amberCount}`}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(greenCount / Math.max(1, patients.length)) * 100}%`,
                  }}
                  transition={{ duration: 0.5, delay: 0.1, ease: EASE_PREMIUM }}
                  className="bg-emerald-500"
                  title={`Green: ${greenCount}`}
                />
              </div>
            </div>

            {/* Cohort Table + Alerts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="card-surface overflow-hidden lg:col-span-8">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center">
                  <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/70 p-1">
                    {(
                      [
                        { key: 'all', label: `All (${patients.length})` },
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
                          onClick={() => setRagFilter(tab.key)}
                          className={`relative rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? 'text-navy-900'
                              : 'text-slate-600 hover:text-navy-900'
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

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search patient, ID, surgery..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs focus:border-teal-500 focus:bg-white focus:outline-none sm:w-56"
                    />
                  </div>
                </div>

                {filteredPatients.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={Search}
                      title="No matching patients found"
                      description="Try clearing your search term or switching back to all Red/Amber/Green cohorts."
                      actionLabel="Reset Filters"
                      onAction={() => {
                        setRagFilter('all');
                        setSearchQuery('');
                      }}
                    />
                  </div>
                ) : (
                  <>
                    {/* Mobile Card List (avoids clipped horizontal table badges) */}
                    <div className="divide-y divide-slate-100 md:hidden">
                      {filteredPatients.map((p) => {
                        const latest = p.logs[p.logs.length - 1];
                        const adherence = latest ? getAdherencePercent(latest) : 0;
                        const isSelected = selectedPatient?.id === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectPatientWithTransition(p.id)}
                            className={`w-full p-4 text-left transition-colors ${
                              isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50/90'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="font-bold text-navy-900">{p.name}</p>
                                <p className="font-mono text-[11px] text-slate-500">
                                  {p.id} • POD-{p.postOpDay}
                                </p>
                              </div>
                              <RagBadge status={p.ragStatus} size="sm" />
                            </div>
                            <p className="mt-2 text-xs font-semibold text-slate-800">
                              {p.surgeryType}
                            </p>
                            <div className="mt-2 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                              <span className="font-mono">
                                {latest
                                  ? `Pain ${latest.painScore}/10 • ${latest.walkingMinutes}m`
                                  : '—'}
                              </span>
                              <span className="font-mono font-semibold text-teal-700">
                                {adherence}% Adh.
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Tablet / Desktop Table */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-3">Patient &amp; POD</th>
                            <th className="px-4 py-3">Procedure</th>
                            <th className="px-4 py-3">RAG Status</th>
                            <th className="px-4 py-3">Pain / Walk</th>
                            <th className="px-4 py-3">Adherence</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredPatients.map((p) => {
                            const latest = p.logs[p.logs.length - 1];
                            const adherence = latest ? getAdherencePercent(latest) : 0;
                            const isSelected = selectedPatient?.id === p.id;
                            return (
                              <tr
                                key={p.id}
                                onClick={() => selectPatientWithTransition(p.id)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-teal-50/70'
                                    : 'hover:bg-slate-50/90'
                                }`}
                              >
                                <td className="px-5 py-3.5">
                                  <p className="font-bold text-navy-900">{p.name}</p>
                                  <p className="font-mono text-[11px] text-slate-500">
                                    {p.id} • POD-{p.postOpDay}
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
                                <td className="px-4 py-3.5">
                                  <RagBadge status={p.ragStatus} size="sm" />
                                </td>
                                <td className="px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                                  {latest
                                    ? `${latest.painScore}/10 • ${latest.walkingMinutes}m`
                                    : '—'}
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-16">
                                      <AnimatedProgressBar
                                        percent={adherence}
                                        heightClassName="h-1.5"
                                        barClassName="bg-teal-600"
                                      />
                                    </div>
                                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                                      {adherence}%
                                    </span>
                                  </div>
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

              {/* Clinical Alert Queue */}
              <div className="card-surface flex flex-col p-5 lg:col-span-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                    <h2 className="text-sm font-bold text-navy-900">
                      Clinical Alert Queue
                    </h2>
                  </div>
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 tabular-nums">
                    {openAlerts.length} Open
                  </span>
                </div>

                {alerts.length === 0 ? (
                  <EmptyState
                    icon={ShieldCheck}
                    tone="success"
                    title="All caught up"
                    description="Zero clinical alerts waiting in the triage queue."
                  />
                ) : (
                  <div className="max-h-[410px] space-y-2.5 overflow-y-auto pr-1">
                    {alerts.map((alert) => {
                      const patient = patients.find((p) => p.id === alert.patientId);
                      return (
                        <div
                          key={alert.id}
                          className={`rounded-xl border p-3.5 text-xs transition ${
                            alert.status === 'resolved'
                              ? 'border-slate-200 bg-slate-50/70 opacity-70'
                              : alert.severity === 'red'
                              ? 'border-rose-200 bg-rose-50/60'
                              : 'border-amber-200 bg-amber-50/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                patient && selectPatientWithTransition(patient.id)
                              }
                              className="font-bold text-navy-900 hover:text-teal-700 hover:underline"
                            >
                              {patient?.name ?? alert.patientId}
                            </button>
                            <span className="font-mono text-[10px] text-slate-500">
                              {alert.createdAt}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-slate-700">
                            {alert.triggerReason}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                              {alert.status}
                            </span>
                            {alert.status !== 'resolved' && (
                              <div className="flex gap-1.5">
                                {alert.status === 'open' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateAlertStatus(alert.id, 'acknowledged');
                                      setBanner({
                                        type: 'info',
                                        message: `Alert ${alert.id} acknowledged.`,
                                      });
                                    }}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                                  >
                                    Acknowledge
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateAlertStatus(
                                      alert.id,
                                      'resolved',
                                      'Tele-rehab call completed in demo'
                                    );
                                    setBanner({
                                      type: 'success',
                                      message: `Alert ${alert.id} marked resolved.`,
                                    });
                                  }}
                                  className="rounded-lg bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
                                >
                                  Resolve
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Patient Clinical Record */}
            {selectedPatient && (
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="card-surface space-y-6 p-6 lg:col-span-7">
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-teal-600" />
                        <h2 className="text-lg font-bold text-navy-900">
                          {selectedPatient.name}
                        </h2>
                        <RagBadge status={selectedPatient.ragStatus} size="sm" />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {selectedPatient.ragReason} • Surgeon:{' '}
                        {selectedPatient.surgeonName}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/c/${selectedPatient.token}`}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Caregiver
                      </Link>
                      <Link
                        to={`/f/${selectedPatient.token}`}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        Family Digest
                      </Link>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-bold text-navy-900">
                      Pain (0–10) vs. Walking Minutes Trend
                    </h3>
                    {loadingChart ? (
                      <ChartSkeleton />
                    ) : (
                      <RecoveryProgressChart
                        logs={selectedPatient.logs}
                        mode="pain-walking"
                        walkingTarget={selectedPatient.walkingTargetMinutes}
                      />
                    )}
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
                      <ClipboardList className="h-4 w-4 text-teal-600" />
                      Recent Caregiver Check-Ins
                    </h3>
                    <div className="space-y-2">
                      {selectedPatient.logs
                        .slice(-3)
                        .reverse()
                        .map((log) => (
                          <div
                            key={log.id}
                            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-navy-900">
                              <span>
                                POD-{log.postOpDay} ({log.date}) • {log.loggedAt}
                              </span>
                              <span className="font-mono text-teal-700 tabular-nums">
                                Pain {log.painScore}/10 • {log.walkingMinutes}m (
                                {log.mobilityAid}) • {log.completedExerciseIds.length}/
                                {log.totalPrescribed} Ex
                              </span>
                            </div>
                            <p className="mt-1 text-slate-600">“{log.caregiverNote}”</p>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Right: Physio Follow-Up + QR Card */}
                <div className="space-y-6 lg:col-span-5">
                  <div className="card-surface p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-teal-600" />
                      <h3 className="text-sm font-bold text-navy-900">
                        Physiotherapist Follow-Up Tracking
                      </h3>
                    </div>

                    <div className="space-y-2.5">
                      {patientFollowUps.length === 0 ? (
                        <EmptyState
                          icon={CalendarClock}
                          title="No follow-ups scheduled"
                          description="Add a tele-rehab, home visit, or OPD check-in below."
                        />
                      ) : (
                        patientFollowUps.map((fu) => (
                          <div
                            key={fu.id}
                            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 p-3 text-xs"
                          >
                            <div>
                              <p className="font-bold text-navy-900">
                                {fu.scheduledDate} • {fu.mode}
                              </p>
                              <p className="mt-0.5 text-slate-600">{fu.clinicianNotes}</p>
                              {fu.romDegrees && (
                                <span className="mt-1.5 inline-block rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-800">
                                  ROM: {fu.romDegrees}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleFollowUpStatus(fu.id)}
                              className={`shrink-0 rounded-lg px-2.5 py-1 font-semibold transition ${
                                fu.status === 'completed'
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800'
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
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handleScheduleFollowUp}
                      noValidate
                      className="mt-4 space-y-2.5 border-t border-slate-100 pt-4"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Schedule Follow-Up
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={followUpDate}
                          onChange={(e) => setFollowUpDate(e.target.value)}
                          placeholder="Date & time"
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
                        />
                        <select
                          value={followUpMode}
                          onChange={(e) =>
                            setFollowUpMode(
                              e.target.value as
                                | 'Video Tele-Rehab'
                                | 'Home Visit'
                                | 'OPD Review'
                            )
                          }
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
                        >
                          <option value="Video Tele-Rehab">Video Tele-Rehab</option>
                          <option value="Home Visit">Home Visit</option>
                          <option value="OPD Review">OPD Review</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={followUpNote}
                        onChange={(e) => setFollowUpNote(e.target.value)}
                        placeholder="Clinical focus (e.g., assess knee flexion & swelling)"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-500 focus:outline-none"
                      />
                      <button type="submit" className="btn-navy w-full py-2 text-xs">
                        <Plus className="h-3.5 w-3.5" />
                        Add Follow-Up Visit
                      </button>
                    </form>
                  </div>

                  <QrCard patient={selectedPatient} />
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Enroll Modal */}
      <AnimatePresence>
        {showEnrollModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-saas-lg"
            >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-navy-900">
                  Enroll Fictional Discharge Patient
                </h3>
                <p className="text-xs text-slate-500">
                  Generates a live demo Caregiver QR card immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEnrollModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} noValidate className="space-y-3.5">
              {enrollError && (
                <StatusBanner
                  type="error"
                  title="Check Required Fields"
                  message={enrollError}
                  onDismiss={() => setEnrollError(null)}
                />
              )}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Mohan Verma"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Age
                  </label>
                  <input
                    type="number"
                    value={newAge}
                    onChange={(e) => setNewAge(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Orthopedic Surgery
                </label>
                <select
                  value={newSurgery}
                  onChange={(e) => setNewSurgery(e.target.value as SurgeryType)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                >
                  {SURGERY_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Primary Caregiver Name *
                  </label>
                  <input
                    type="text"
                    value={newCaregiver}
                    onChange={(e) => setNewCaregiver(e.target.value)}
                    placeholder="e.g., Asha Verma"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Family Digest Recipient
                  </label>
                  <input
                    type="text"
                    value={newFamily}
                    onChange={(e) => setNewFamily(e.target.value)}
                    placeholder="e.g., Siddharth Verma"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={enrolling} className="btn-primary">
                  {enrolling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating QR...
                    </>
                  ) : (
                    'Create Patient & QR'
                  )}
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PortalShell>
  );
};
