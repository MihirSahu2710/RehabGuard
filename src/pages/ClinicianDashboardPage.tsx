import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Menu,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { getAdherencePercent } from '../lib/ragEngine';
import { RagStatus } from '../types/clinical';
import { StatusBanner } from '../components/shared/StatusBanner';
import { DashboardSkeleton } from '../components/shared/Skeleton';
import { RecoveryProgressChart } from '../components/analytics/RecoveryProgressChart';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
} from '../components/motion/MotionPrimitives';
import {
  ClinicianSection,
  ClinicianSidebar,
} from '../components/clinician/ClinicianSidebar';
import {
  PatientTriageTable,
  SortKey,
} from '../components/clinician/PatientTriageTable';
import { AlertQueue } from '../components/clinician/AlertQueue';
import { FollowUpTracker } from '../components/clinician/FollowUpTracker';
import { PatientDetailPanel } from '../components/clinician/PatientDetailPanel';
import { EnrollPatientModal } from '../components/clinician/EnrollPatientModal';

const RAG_RANK: Record<RagStatus, number> = { red: 0, amber: 1, green: 2 };

const SECTION_TITLES: Record<
  ClinicianSection,
  { title: string; subtitle: string }
> = {
  overview: {
    title: 'Physiotherapist Overview',
    subtitle: 'Daily post-op cohort monitoring, rule-based RAG triage & <120m SLA outreach',
  },
  'all-patients': {
    title: 'All Patients Cohort',
    subtitle: 'Search, sort, and inspect all fictional post-operative demo patients',
  },
  'red-alerts': {
    title: 'Red Alerts (<120m SLA)',
    subtitle: 'Urgent red-flag threshold triggers tracked against the under-120-minute outreach SLA',
  },
  'amber-alerts': {
    title: 'Amber Alerts Queue',
    subtitle: 'Moderate pain, swelling, or adherence dips queued for physiotherapist review',
  },
  'green-patients': {
    title: 'Green On-Track Patients',
    subtitle: 'Patients meeting daily walking and exercise adherence targets',
  },
  analytics: {
    title: 'Recovery Analytics',
    subtitle: 'Multi-day pain trends, walking minutes, and exercise adherence curves',
  },
  'follow-ups': {
    title: 'Follow-up Queue',
    subtitle: 'Tele-rehab, home visit, and OPD outreach sessions across the cohort',
  },
  settings: {
    title: 'Clinical Protocol & Demo Settings',
    subtitle: 'Threshold rules, under-120-minute SLA configuration & fictional demo controls',
  },
};

export const ClinicianDashboardPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const {
    patients,
    alerts,
    followUps,
    updateAlertStatus,
    addFollowUp,
    toggleFollowUpStatus,
    enrollDemoPatient,
    updatePatientExercises,
    resetDemoData,
  } = useClinicalStore();

  const [activeSection, setActiveSection] = useState<ClinicianSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ragFilter, setRagFilter] = useState<'all' | RagStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('risk');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patients[1]?.id ?? patients[0]?.id ?? ''
  );
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const handleSidebarSelect = (section: ClinicianSection) => {
    setActiveSection(section);
    if (section === 'all-patients' || section === 'overview') {
      setRagFilter('all');
    } else if (section === 'red-alerts') {
      setRagFilter('red');
    } else if (section === 'amber-alerts') {
      setRagFilter('amber');
    } else if (section === 'green-patients') {
      setRagFilter('green');
    }
  };

  const handleOpenPatientDetails = (patientId: string) => {
    setSelectedPatientId(patientId);
    const detailEl = document.getElementById('patient-detail-panel');
    if (detailEl) {
      detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const redCount = patients.filter((p) => p.ragStatus === 'red').length;
  const amberCount = patients.filter((p) => p.ragStatus === 'amber').length;
  const greenCount = patients.filter((p) => p.ragStatus === 'green').length;
  const openAlertsCount = alerts.filter((a) => a.status !== 'resolved').length;
  const pendingFollowUpsCount = followUps.filter(
    (f) => f.status !== 'completed'
  ).length;

  const avgAdherence = Math.round(
    patients.reduce((acc, p) => {
      const latest = p.logs[p.logs.length - 1];
      return acc + (latest ? getAdherencePercent(latest) : 0);
    }, 0) / Math.max(1, patients.length)
  );

  const filteredAndSortedPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = patients.filter((p) => {
      const matchesRag = ragFilter === 'all' || p.ragStatus === ragFilter;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.surgeryType.toLowerCase().includes(q) ||
        p.hospitalName.toLowerCase().includes(q);
      return matchesRag && matchesSearch;
    });

    return [...list].sort((a, b) => {
      const la = a.logs[a.logs.length - 1];
      const lb = b.logs[b.logs.length - 1];
      if (sortBy === 'pain') {
        return (lb?.painScore ?? 0) - (la?.painScore ?? 0);
      }
      if (sortBy === 'adherence') {
        return (
          (la ? getAdherencePercent(la) : 0) - (lb ? getAdherencePercent(lb) : 0)
        );
      }
      if (sortBy === 'pod') {
        return a.postOpDay - b.postOpDay;
      }
      return RAG_RANK[a.ragStatus] - RAG_RANK[b.ragStatus];
    });
  }, [patients, ragFilter, searchQuery, sortBy]);

  const displayedAlerts = useMemo(() => {
    if (activeSection === 'red-alerts') {
      return alerts.filter((a) => a.severity === 'red');
    }
    if (activeSection === 'amber-alerts') {
      return alerts.filter((a) => a.severity === 'amber');
    }
    return alerts;
  }, [alerts, activeSection]);

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ??
    filteredAndSortedPatients[0] ??
    patients[0];

  const selectedPatientAlerts = alerts.filter(
    (a) => a.patientId === selectedPatient?.id
  );
  const selectedPatientFollowUps = followUps.filter(
    (f) => f.patientId === selectedPatient?.id
  );

  const handleAddFollowUpForSelected = (input: {
    scheduledDate: string;
    mode: 'Video Tele-Rehab' | 'Home Visit' | 'OPD Review';
    romDegrees?: string;
    clinicianNotes: string;
  }) => {
    if (!selectedPatient) return false;
    if (!input.clinicianNotes.trim()) {
      setBanner({
        type: 'error',
        message: 'Please enter a clinician note before recording a follow-up.',
      });
      return false;
    }
    addFollowUp({
      patientId: selectedPatient.id,
      scheduledDate: input.scheduledDate,
      mode: input.mode,
      status: 'scheduled',
      physiotherapist: selectedPatient.physiotherapistName,
      romDegrees: input.romDegrees,
      clinicianNotes: input.clinicianNotes.trim(),
    });
    setBanner({
      type: 'success',
      message: `Recorded clinician follow-up for ${selectedPatient.name} (${selectedPatient.id}).`,
    });
    return true;
  };

  const handleResetDemo = () => {
    resetDemoData();
    setResetDone(true);
    setBanner({
      type: 'info',
      message: 'Restored fictional demo patient cohort, alerts, and follow-up queue.',
    });
    setTimeout(() => setResetDone(false), 1800);
  };

  const sectionMeta = SECTION_TITLES[activeSection];

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-slate-900">
      <ClinicianSidebar
        activeSection={activeSection}
        onSelectSection={handleSidebarSelect}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        counts={{
          total: patients.length,
          red: redCount,
          amber: amberCount,
          green: greenCount,
          openAlerts: openAlertsCount,
          pendingFollowUps: pendingFollowUpsCount,
        }}
        onResetDemo={handleResetDemo}
        resetDone={resetDone}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Clinical Header */}
        <header className="sticky top-0 z-30 glass-header">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open clinician navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-display text-sm font-extrabold text-navy-900">
                    {sectionMeta.title}
                  </span>
                  <span className="hidden rounded-full border border-teal-200 bg-mint-50 px-2.5 py-0.5 text-[10px] font-bold text-teal-800 sm:inline-flex">
                    Demo Patients Only
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 xl:inline-flex">
                <Clock className="h-3.5 w-3.5 text-teal-700" />
                Red-Flag SLA &lt; 120m • Rule-Based Triage
              </span>
              <button
                type="button"
                onClick={() => {
                  setLoadingDashboard(true);
                  setTimeout(() => setLoadingDashboard(false), 240);
                }}
                aria-label="Refresh dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy-900"
                title="Refresh view"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEnrollModal(true)}
                aria-label="Enroll demo patient"
                className="btn-primary min-h-[36px] px-3 py-1.5 text-xs"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Enroll Demo Patient</span>
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1">
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
            {/* Page Context Banner */}
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-900">
                  {sectionMeta.title}
                </h1>
                <p className="mt-1 text-sm text-slate-600">{sectionMeta.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 sm:self-auto">
                <Activity className="h-3.5 w-3.5 text-teal-600" />
                Threshold rules only — no automated AI diagnosis
              </span>
            </div>

            {banner && (
              <StatusBanner
                type={banner.type}
                message={banner.message}
                onDismiss={() => setBanner(null)}
              />
            )}

            {loadingDashboard ? (
              <DashboardSkeleton />
            ) : activeSection === 'settings' ? (
              /* SETTINGS SECTION */
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="card-surface space-y-4 p-6">
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-5 w-5 text-teal-600" />
                    <h2 className="font-display text-lg font-extrabold text-navy-900">
                      Outreach SLA &amp; Triage Thresholds
                    </h2>
                  </div>
                  <div className="space-y-3 text-xs text-slate-700">
                    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                      <p className="font-bold text-rose-900">
                        Red Alert — Under-120-Minute Clinical Outreach SLA
                      </p>
                      <p className="mt-1">
                        Triggered when a caregiver reports any warning sign (fever,
                        wound drainage, calf pain, sudden numbness), pain ≥ 7/10, or
                        severe swelling. Physiotherapist calls patient/caregiver within
                        120 minutes.
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                      <p className="font-bold text-amber-900">
                        Amber Alert — Same-Day Physio Queue
                      </p>
                      <p className="mt-1">
                        Triggered when pain is 5–6/10, swelling is moderate, exercise
                        adherence falls below 60%, or walking duration drops under 50%
                        of daily target.
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <p className="font-bold text-navy-900">
                        Clinical Boundary Notice
                      </p>
                      <p className="mt-1">
                        All alerts are generated by deterministic threshold rules from
                        caregiver-entered values. RehabGuard never performs automated AI
                        diagnosis.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card-surface space-y-4 p-6">
                  <div className="flex items-center gap-2.5">
                    <RotateCcw className="h-5 w-5 text-teal-600" />
                    <h2 className="font-display text-lg font-extrabold text-navy-900">
                      Fictional Demo Cohort Controls
                    </h2>
                  </div>
                  <p className="text-sm text-slate-600">
                    All patient records, surgical histories, and daily logs shown in
                    this workspace are fictional demo fixtures stored locally in your
                    browser.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="btn-navy min-h-[42px] px-4 py-2 text-xs"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset Fictional Demo Cohort
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEnrollModal(true)}
                      className="btn-secondary min-h-[42px] px-4 py-2 text-xs"
                    >
                      <UserPlus className="h-4 w-4 text-teal-700" />
                      Enroll Fictional Patient
                    </button>
                    <Link
                      to="/caregiver"
                      className="btn-secondary min-h-[42px] px-4 py-2 text-xs"
                    >
                      <QrCode className="h-4 w-4 text-teal-700" />
                      Open Caregiver QR Portal
                    </Link>
                  </div>
                </div>
              </section>
            ) : activeSection === 'analytics' ? (
              /* RECOVERY ANALYTICS SECTION */
              <div className="space-y-6">
                <div className="card-surface p-5 sm:p-6">
                  <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-display text-base font-extrabold text-navy-900">
                        Select Patient for Detailed Recovery Curves
                      </h2>
                      <p className="text-xs text-slate-500">
                        Inspect multi-day walking, pain, and exercise adherence trends
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {patients.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPatientId(p.id)}
                          className={`min-h-[34px] rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                            selectedPatient?.id === p.id
                              ? 'border-navy-900 bg-navy-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {p.name} ({p.id})
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedPatient && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                      <div className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                        <h3 className="mb-3 text-sm font-bold text-navy-900">
                          Pain (0–10) vs. Walking Minutes — {selectedPatient.name}
                        </h3>
                        <RecoveryProgressChart
                          logs={selectedPatient.logs}
                          mode="pain-walking"
                          walkingTarget={selectedPatient.walkingTargetMinutes}
                        />
                      </div>
                      <div className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                        <h3 className="mb-3 text-sm font-bold text-navy-900">
                          Exercise Adherence % — {selectedPatient.name}
                        </h3>
                        <RecoveryProgressChart
                          logs={selectedPatient.logs}
                          mode="adherence"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Cohort Adherence Comparison */}
                <div className="card-surface p-5 sm:p-6">
                  <h2 className="mb-4 font-display text-base font-extrabold text-navy-900">
                    Cohort Exercise Adherence Breakdown
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {patients.map((p) => {
                      const latest = p.logs[p.logs.length - 1];
                      const adh = latest ? getAdherencePercent(latest) : 0;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPatientId(p.id);
                            setActiveSection('overview');
                          }}
                          className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-left transition hover:border-teal-300 hover:bg-white"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-navy-900">{p.name}</span>
                            <span className="font-mono text-xs font-bold text-teal-700 tabular-nums">
                              {adh}%
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {p.surgeryType} • Day {p.postOpDay}
                          </p>
                          <div className="mt-2.5">
                            <AnimatedProgressBar
                              percent={adh}
                              heightClassName="h-2"
                              barClassName={
                                adh >= 75
                                  ? 'bg-emerald-500'
                                  : adh >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeSection === 'follow-ups' ? (
              /* FOLLOW-UPS SECTION */
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <FollowUpTracker
                    followUps={followUps}
                    patients={patients}
                    selectedPatientName={selectedPatient?.name}
                    onSelectPatient={(id) => {
                      setSelectedPatientId(id);
                      setActiveSection('overview');
                    }}
                    onToggleStatus={toggleFollowUpStatus}
                    onAddFollowUp={handleAddFollowUpForSelected}
                    title="Clinic-Wide Follow-Up Queue"
                  />
                </div>
                <div className="min-w-0 lg:col-span-5">
                  <AlertQueue
                    alerts={alerts}
                    patients={patients}
                    onSelectPatient={handleOpenPatientDetails}
                    onAcknowledge={(id) => {
                      updateAlertStatus(id, 'acknowledged');
                      setBanner({
                        type: 'info',
                        message: `Alert ${id} acknowledged.`,
                      });
                    }}
                    onResolve={(id, note) => {
                      updateAlertStatus(id, 'resolved', note);
                      setBanner({
                        type: 'success',
                        message: `Alert ${id} marked resolved.`,
                      });
                    }}
                  />
                </div>
              </div>
            ) : (
              /* OVERVIEW + STATUS COHORT VIEWS */
              <>
                {/* 1-5: Primary KPI Strip */}
                <section
                  aria-label="Clinical cohort KPI summary"
                  className="grid grid-cols-2 gap-4 lg:grid-cols-5"
                >
                  <button
                    type="button"
                    onClick={() => handleSidebarSelect('all-patients')}
                    className="card-surface card-hover p-4 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Total Patients
                      </p>
                      <Users className="h-4 w-4 text-navy-700" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-extrabold text-navy-900 tabular-nums">
                      <AnimatedCounter value={patients.length} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Active Days 1–90 demo
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarSelect('red-alerts')}
                    className="card-surface card-hover border-rose-200/90 bg-rose-50/40 p-4 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                        Red Alerts
                      </p>
                      <AlertOctagon className="h-4 w-4 text-rose-600" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-extrabold text-rose-700 tabular-nums">
                      <AnimatedCounter value={redCount} />
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-rose-700">
                      Outreach SLA &lt; 120m
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarSelect('amber-alerts')}
                    className="card-surface card-hover border-amber-200/90 bg-amber-50/40 p-4 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                        Amber Alerts
                      </p>
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-extrabold text-amber-700 tabular-nums">
                      <AnimatedCounter value={amberCount} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-700">
                      Physio review queued
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSidebarSelect('green-patients')}
                    className="card-surface card-hover border-emerald-200/90 bg-emerald-50/40 p-4 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        Green Patients
                      </p>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                      <AnimatedCounter value={greenCount} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-700">
                      Milestones on track
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('analytics')}
                    className="card-surface card-hover col-span-2 p-4 text-left lg:col-span-1"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Exercise Adherence
                      </p>
                      <TrendingUp className="h-4 w-4 text-teal-600" />
                    </div>
                    <p className="mt-2 font-mono text-2xl font-extrabold text-teal-700 tabular-nums">
                      <AnimatedCounter value={avgAdherence} suffix="%" />
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Cohort daily mean
                    </p>
                  </button>
                </section>

                {/* Cohort Risk Distribution Bar */}
                <div className="card-surface p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-navy-900">
                      Cohort Status Distribution
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {redCount} Red • {amberCount} Amber • {greenCount} Green
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={prefersReduced ? false : { width: 0 }}
                      animate={{
                        width: `${(redCount / Math.max(1, patients.length)) * 100}%`,
                      }}
                      transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                      className="bg-rose-500"
                    />
                    <motion.div
                      initial={prefersReduced ? false : { width: 0 }}
                      animate={{
                        width: `${(amberCount / Math.max(1, patients.length)) * 100}%`,
                      }}
                      transition={{ duration: 0.45, delay: 0.05, ease: EASE_PREMIUM }}
                      className="bg-amber-400"
                    />
                    <motion.div
                      initial={prefersReduced ? false : { width: 0 }}
                      animate={{
                        width: `${(greenCount / Math.max(1, patients.length)) * 100}%`,
                      }}
                      transition={{ duration: 0.45, delay: 0.1, ease: EASE_PREMIUM }}
                      className="bg-emerald-500"
                    />
                  </div>
                </div>

                {/* 7. Patient Activity Table */}
                <section aria-label="Patient activity table">
                  <PatientTriageTable
                    patients={filteredAndSortedPatients}
                    totalCount={patients.length}
                    redCount={redCount}
                    amberCount={amberCount}
                    greenCount={greenCount}
                    ragFilter={ragFilter}
                    searchQuery={searchQuery}
                    sortBy={sortBy}
                    selectedPatientId={selectedPatient?.id}
                    onChangeFilter={setRagFilter}
                    onChangeSearch={setSearchQuery}
                    onChangeSort={setSortBy}
                    onSelectPatient={handleOpenPatientDetails}
                    onResetFilters={() => {
                      setRagFilter('all');
                      setSearchQuery('');
                      setActiveSection('overview');
                    }}
                  />
                </section>

                {/* 6, 8, 9: Recovery Chart Preview + Recent Alerts + Follow-Up Queue */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-6">
                    <AlertQueue
                      alerts={displayedAlerts}
                      patients={patients}
                      onSelectPatient={handleOpenPatientDetails}
                      onAcknowledge={(id) => {
                        updateAlertStatus(id, 'acknowledged');
                        setBanner({
                          type: 'info',
                          message: `Alert ${id} acknowledged.`,
                        });
                      }}
                      onResolve={(id, resolutionNote) => {
                        updateAlertStatus(id, 'resolved', resolutionNote);
                        setBanner({
                          type: 'success',
                          message: `Alert ${id} marked resolved (<120m SLA logged).`,
                        });
                      }}
                    />
                  </div>

                  <div className="min-w-0 lg:col-span-6">
                    <FollowUpTracker
                      followUps={followUps}
                      patients={patients}
                      selectedPatientName={selectedPatient?.name}
                      onSelectPatient={handleOpenPatientDetails}
                      onToggleStatus={toggleFollowUpStatus}
                      onAddFollowUp={handleAddFollowUpForSelected}
                      title="Clinic Follow-Up Queue"
                    />
                  </div>
                </div>

                {/* Selected Patient Details, Charts, Recovery Updates & Outreach */}
                {selectedPatient && (
                  <PatientDetailPanel
                    patient={selectedPatient}
                    patientAlerts={selectedPatientAlerts}
                    patientFollowUps={selectedPatientFollowUps}
                    onSaveExercises={(updated) => {
                      updatePatientExercises(selectedPatient.id, updated);
                      setBanner({
                        type: 'success',
                        message: `Updated prescribed exercises for ${selectedPatient.name}. Caregiver QR checklist synced live.`,
                      });
                    }}
                    onToggleFollowUp={toggleFollowUpStatus}
                    onAddFollowUp={handleAddFollowUpForSelected}
                  />
                )}
              </>
            )}

            {/* Consistent Clinical Footer */}
            <footer className="border-t border-slate-200/80 pt-5 text-xs text-slate-500">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-600" />
                  <span className="font-bold text-navy-900">RehabGuard</span>
                  <span>•</span>
                  <span>Fictional Demo Cohort • Rule-Based Thresholds (No AI Diagnosis)</span>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Link to="/" className="hover:text-teal-700">
                    Home
                  </Link>
                  <Link to="/caregiver" className="hover:text-teal-700">
                    Caregiver Portal
                  </Link>
                  <Link to="/family" className="hover:text-teal-700">
                    Family Digest
                  </Link>
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>

      <EnrollPatientModal
        open={showEnrollModal}
        onClose={() => setShowEnrollModal(false)}
        onEnroll={(input) => {
          const created = enrollDemoPatient(input);
          setSelectedPatientId(created.id);
          setShowEnrollModal(false);
          setBanner({
            type: 'success',
            message: `Enrolled fictional patient ${created.name} (${created.id}) and generated their QR Caregiver packet.`,
          });
        }}
      />
    </div>
  );
};
