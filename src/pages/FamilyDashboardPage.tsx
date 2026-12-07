import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  Award,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplets,
  Footprints,
  HeartHandshake,
  HeartPulse,
  MessageSquareQuote,
  QrCode,
  ShieldCheck,
  Stethoscope,
  TrendingDown,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { getAdherencePercent } from '../lib/ragEngine';
import { PortalShell } from '../components/layout/PortalShell';
import { RagBadge } from '../components/shared/RagBadge';
import { StatusBanner } from '../components/shared/StatusBanner';
import { DashboardSkeleton } from '../components/shared/Skeleton';
import { RecoveryProgressChart } from '../components/analytics/RecoveryProgressChart';
import { WhatsAppDigestPreview } from '../components/family/WhatsAppDigestPreview';
import { ProgressRing } from '../components/family/ProgressRing';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
} from '../components/motion/MotionPrimitives';

const RECOVERY_PHASES = [
  {
    id: 'p1',
    phase: 'Phase 1 • Days 1–14',
    title: 'Gentle Protection & Comfort',
    desc: 'Reducing post-op swelling, simple circulation exercises, and safe walker transfers at home.',
    focusList: [
      'Hourly ankle pumps & quad sets',
      'Icing & elevation after short walks',
      'Incision comfort & swelling watch',
    ],
  },
  {
    id: 'p2',
    phase: 'Phase 2 • Days 15–45',
    title: 'Guided Mobility & Steady Routine',
    desc: 'Building daily walking minutes, bending/straightening range, and lower pain scores.',
    focusList: [
      '15–25 mins guided indoor walking',
      'Consistent morning & evening exercises',
      'Scheduled physiotherapist review check-ins',
    ],
  },
  {
    id: 'p3',
    phase: 'Phase 3 • Days 46–90',
    title: 'Confident Home Independence',
    desc: 'Transitioning toward unassisted walking, stair comfort, and long-term joint confidence.',
    focusList: [
      'Gradual progression off walking aids',
      'Controlled step-ups & balance',
      'Preparing for ongoing wellness routine',
    ],
  },
];

const SWELLING_FAMILY_GUIDE: Record<
  'none' | 'mild' | 'moderate' | 'severe',
  { label: string; tone: string; note: string; level: number }
> = {
  none: {
    label: 'None Observed',
    tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-800',
    note: 'Surgical area looks calm with normal contour.',
    level: 0,
  },
  mild: {
    label: 'Mild (Expected)',
    tone: 'border-teal-200 bg-mint-50 text-teal-900',
    note: 'Light post-activity puffiness is common during recovery; rest and elevation help.',
    level: 1,
  },
  moderate: {
    label: 'Moderate (Watched)',
    tone: 'border-amber-200 bg-amber-50/80 text-amber-900',
    note: 'Visible tightness noted by the caregiver and flagged for physiotherapist review.',
    level: 2,
  },
  severe: {
    label: 'Severe (Priority Review)',
    tone: 'border-rose-200 bg-rose-50/80 text-rose-900',
    note: 'Marked tightness or warmth reported; physiotherapist under-120m outreach is active.',
    level: 3,
  },
};

export const FamilyDashboardPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { patients, alerts, followUps, getPatientByToken } = useClinicalStore();
  const [loading, setLoading] = useState(false);

  const activePatient =
    (token ? getPatientByToken(token) : undefined) ?? patients[0];
  const invalidTokenRequested = Boolean(token && !getPatientByToken(token));
  const latestLog = activePatient.logs[activePatient.logs.length - 1];
  const firstLog = activePatient.logs[0];

  const defaultPhaseId =
    activePatient.postOpDay <= 14
      ? 'p1'
      : activePatient.postOpDay <= 45
      ? 'p2'
      : 'p3';
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(defaultPhaseId);

  const adherence = latestLog ? getAdherencePercent(latestLog) : 0;
  const completedCount = latestLog ? latestLog.completedExerciseIds.length : 0;
  const totalExercises = latestLog
    ? latestLog.totalPrescribed
    : activePatient.exercises.length;
  const walkingMins = latestLog ? latestLog.walkingMinutes : 0;
  const walkingPct = Math.min(
    100,
    Math.round((walkingMins / Math.max(1, activePatient.walkingTargetMinutes)) * 100)
  );
  const painNow = latestLog ? latestLog.painScore : 0;
  const painDelta = firstLog && latestLog ? painNow - firstLog.painScore : 0;
  const progressPct = Math.min(
    100,
    Math.round((activePatient.postOpDay / 90) * 100)
  );

  const swellingKey = latestLog?.swellingLevel ?? 'mild';
  const swellingInfo = SWELLING_FAMILY_GUIDE[swellingKey];

  const patientFollowUps = followUps.filter(
    (f) => f.patientId === activePatient.id
  );
  const nextFollowUp = patientFollowUps.find((f) => f.status === 'scheduled');
  const latestCompletedFollowUp = [...patientFollowUps]
    .reverse()
    .find((f) => f.status === 'completed');

  const patientAlerts = alerts.filter((a) => a.patientId === activePatient.id);
  const latestAlert = patientAlerts[0];

  const latestClinicianReview = latestAlert?.resolutionNote
    ? `${latestAlert.resolutionNote} (Reviewed by ${activePatient.physiotherapistName})`
    : latestAlert?.status === 'acknowledged'
    ? `Alert acknowledged by ${activePatient.physiotherapistName} — outreach in progress`
    : latestAlert?.status === 'open'
    ? `Pending ${activePatient.physiotherapistName} review (${
        latestAlert.severity === 'red' ? '<120m priority SLA' : 'today queue'
      })`
    : latestCompletedFollowUp
    ? `${latestCompletedFollowUp.clinicianNotes} (${latestCompletedFollowUp.scheduledDate})`
    : `Active oversight by ${activePatient.physiotherapistName} — on track`;

  const reassuranceSummary =
    activePatient.ragStatus === 'green'
      ? `Everything looks steady today. ${activePatient.name} is following home exercises well with comfortable pain levels.`
      : activePatient.ragStatus === 'amber'
      ? `${activePatient.name} had a gentle check-in that is flagged for routine review by ${activePatient.physiotherapistName}.`
      : `${activePatient.physiotherapistName}'s team has been alerted for priority follow-up (<120 min outreach target) based on today's update.`;

  const painStatusText =
    painNow <= 3
      ? 'Low & comfortable'
      : painNow <= 6
      ? 'Moderate — being monitored'
      : 'Elevated — clinician notified';

  const switchPatient = (tok: string) => {
    navigate(`/f/${tok}`);
  };

  const activePhase =
    RECOVERY_PHASES.find((p) => p.id === selectedPhaseId) ?? RECOVERY_PHASES[1];

  return (
    <PortalShell
      portalName="Family Recovery Digest"
      portalBadge="Peace-of-Mind View"
      activePortal="family"
      activePatientId={activePatient.id}
      onSelectPatient={(_id, tok) => switchPatient(tok)}
      onSimulateRefresh={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 240);
      }}
      headerActions={
        <Link
          to={`/c/${activePatient.token}`}
          aria-label="Open Caregiver Check-In"
          className="btn-primary min-h-[36px] px-3 py-1.5 text-xs"
        >
          <QrCode className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Caregiver Check-In</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Compact Mobile/Tablet Patient Switcher */}
        <div className="card-surface flex items-center justify-between gap-3 p-3.5 lg:hidden">
          <label
            htmlFor="family-patient-select"
            className="text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            Parent:
          </label>
          <select
            id="family-patient-select"
            value={activePatient.token}
            onChange={(e) => switchPatient(e.target.value)}
            className="min-h-[38px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-teal-500 focus:outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.token}>
                {p.name} — {p.ragStatus.toUpperCase()} (Day {p.postOpDay})
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            {invalidTokenRequested && (
              <StatusBanner
                type="error"
                title="Family Link Token Not Found"
                message={`The demo family token "${token}" was not recognized. Showing sample patient "${activePatient.name}" instead.`}
              />
            )}

            {/* 1. Parent Recovery Overview */}
            <motion.section
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_PREMIUM }}
              aria-label="Parent recovery overview"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-saas-sm"
            >
              <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-teal-900 p-6 text-white">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-100">
                        <HeartHandshake className="h-3.5 w-3.5" />
                        For {activePatient.familyMemberName} (
                        {activePatient.familyRelation})
                      </span>
                      <RagBadge status={activePatient.ragStatus} />
                      <span className="font-mono text-xs text-slate-200 tabular-nums">
                        Day {activePatient.postOpDay} of 90
                      </span>
                    </div>

                    <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {activePatient.name}&apos;s Recovery Overview
                    </h1>
                    <p className="text-sm text-slate-200">
                      {activePatient.surgeryType} • {activePatient.hospitalName} •
                      Caregiver: <strong className="text-white">{activePatient.caregiverName}</strong>
                    </p>
                  </div>

                  {/* 90-Day Recovery Ring Snapshot */}
                  <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                    <ProgressRing
                      percent={progressPct}
                      size={84}
                      strokeWidth={8}
                      colorClass="text-teal-300"
                      trackClass="text-white/15"
                      centerLabel={`Day ${activePatient.postOpDay}`}
                      centerSublabel="of 90"
                      labelClassName="text-white text-sm"
                      sublabelClassName="text-teal-100"
                    />
                    <div className="max-w-[190px] text-xs">
                      <p className="font-bold text-white">90-Day Milestone</p>
                      <p className="mt-1 leading-snug text-slate-200">
                        {activePatient.targetMilestone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-mint-50/70 px-6 py-3.5 text-sm">
                <p className="flex items-center gap-2 font-medium text-navy-900">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>{reassuranceSummary}</span>
                </p>
                <span className="text-xs font-semibold text-slate-500">
                  Fictional sample recovery data
                </span>
              </div>
            </motion.section>

            {/* ADDED FEATURE: Today's Recovery Summary */}
            <section
              aria-labelledby="heading-todays-summary"
              className="card-surface p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    id="heading-todays-summary"
                    className="font-display text-lg font-extrabold text-navy-900"
                  >
                    Today&apos;s Recovery Summary
                  </h2>
                  <p className="text-xs text-slate-500">
                    Quick peace-of-mind check for {activePatient.familyMemberName} •
                    Last check-in: {latestLog?.loggedAt ?? 'Today'}
                  </p>
                </div>
                <RagBadge status={activePatient.ragStatus} size="sm" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Exercises Completed
                  </span>
                  <p className="mt-1.5 font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                    {completedCount} of {totalExercises}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-teal-700">
                    {adherence}% daily adherence
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Walking Minutes
                  </span>
                  <p className="mt-1.5 font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                    {walkingMins} mins
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Goal {activePatient.walkingTargetMinutes}m •{' '}
                    {latestLog?.mobilityAid ?? 'Walker'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pain Status
                  </span>
                  <p className="mt-1.5 font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                    {painNow} / 10
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">
                    {painStatusText}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Latest Clinician Review
                  </span>
                  <p className="mt-1.5 text-xs font-bold leading-snug text-navy-900">
                    {latestClinicianReview}
                  </p>
                </div>

                <div className="rounded-xl border border-teal-200/70 bg-mint-50/60 p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800">
                    Next Follow-Up
                  </span>
                  {nextFollowUp ? (
                    <>
                      <p className="mt-1.5 text-xs font-extrabold text-navy-900">
                        {nextFollowUp.scheduledDate}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-700">
                        {nextFollowUp.mode} • {nextFollowUp.physiotherapist}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1.5 text-xs font-medium text-slate-700">
                      Routine oversight by {activePatient.physiotherapistName}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 2, 3, 5, 6: Progress Rings & Status Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {/* 2. Today's Exercise Completion */}
              <div className="card-surface card-hover flex min-w-0 flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Today&apos;s Exercises
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                </div>
                <div className="my-4 flex items-center gap-4">
                  <ProgressRing
                    percent={adherence}
                    size={88}
                    strokeWidth={8}
                    colorClass={adherence >= 75 ? 'text-teal-600' : 'text-amber-500'}
                  />
                  <div>
                    <p className="font-mono text-2xl font-extrabold text-navy-900 tabular-nums">
                      <AnimatedCounter value={completedCount} />/{totalExercises}
                    </p>
                    <p className="text-xs text-slate-600">
                      routines finished with {activePatient.caregiverName}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activePatient.exercises.slice(0, 3).map((ex) => {
                    const done = latestLog?.completedExerciseIds.includes(ex.id);
                    return (
                      <span
                        key={ex.id}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          done
                            ? 'bg-mint-50 text-teal-800 border border-teal-200'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {done ? '✓ ' : ''}
                        {ex.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* 3. Walking Activity */}
              <div className="card-surface card-hover flex min-w-0 flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Walking Activity
                  </span>
                  <Footprints className="h-4 w-4 text-navy-700" />
                </div>
                <div className="my-4 flex items-center gap-4">
                  <ProgressRing
                    percent={walkingPct}
                    size={88}
                    strokeWidth={8}
                    colorClass="text-navy-800"
                    centerLabel={`${walkingMins}m`}
                    centerSublabel={`of ${activePatient.walkingTargetMinutes}m`}
                  />
                  <div>
                    <p className="text-sm font-extrabold text-navy-900">
                      {walkingPct >= 100
                        ? 'Daily goal reached!'
                        : `${walkingPct}% of daily walk goal`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Mobility support:{' '}
                      <strong className="text-navy-900">
                        {latestLog?.mobilityAid ?? 'Walker'}
                      </strong>
                    </p>
                  </div>
                </div>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  Caregiver note: “{latestLog?.caregiverNote ?? 'Walked indoors cleanly.'}”
                </p>
              </div>

              {/* 5. Swelling Update */}
              <div className="card-surface card-hover flex min-w-0 flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Swelling Update
                  </span>
                  <Droplets className="h-4 w-4 text-teal-600" />
                </div>
                <div className={`my-3 rounded-xl border p-3.5 ${swellingInfo.tone}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold">
                      {swellingInfo.label}
                    </span>
                    <div className="flex items-end gap-1" aria-hidden="true">
                      {[1, 2, 3].map((bar) => (
                        <span
                          key={bar}
                          className={`w-1.5 rounded-full ${
                            bar === 1 ? 'h-2.5' : bar === 2 ? 'h-3.5' : 'h-4.5'
                          } ${
                            bar <= swellingInfo.level ? 'bg-current' : 'bg-black/10'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                    {swellingInfo.note}
                  </p>
                </div>
                <p className="text-[11px] text-slate-500">
                  Checked daily during {activePatient.caregiverName}&apos;s QR update
                </p>
              </div>

              {/* 6. Physiotherapist Review Status */}
              <div className="card-surface card-hover flex min-w-0 flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Physiotherapist Review
                  </span>
                  <Stethoscope className="h-4 w-4 text-teal-600" />
                </div>
                <div className="my-3 space-y-2">
                  <p className="text-sm font-extrabold text-navy-900">
                    {activePatient.physiotherapistName}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {latestClinicianReview}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  <span className="font-bold text-navy-900">Next Check-In: </span>
                  {nextFollowUp
                    ? `${nextFollowUp.scheduledDate} (${nextFollowUp.mode})`
                    : 'Scheduled per weekly protocol'}
                </div>
              </div>
            </div>

            {/* 4. Pain Trend Chart + 8. WhatsApp Digest Preview */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-6 lg:col-span-7">
                <div className="card-surface p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-extrabold text-navy-900">
                        Pain Trend &amp; Walking Mobility Chart
                      </h2>
                      <p className="text-xs text-slate-500">
                        {activePatient.logs.length <= 1
                          ? 'Baseline check-in recorded'
                          : painDelta <= 0
                          ? `Pain improved by ${Math.abs(painDelta)} pts over ${activePatient.logs.length} days`
                          : `Pain increased by +${painDelta} pts recently`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                        {painDelta <= 0 ? (
                          <TrendingDown className="h-3.5 w-3.5" />
                        ) : (
                          <Activity className="h-3.5 w-3.5 text-rose-500" />
                        )}
                        Pain: {painNow}/10
                      </span>
                      <HeartPulse className="h-5 w-5 text-teal-600" />
                    </div>
                  </div>
                  <RecoveryProgressChart
                    logs={activePatient.logs}
                    mode="pain-walking"
                    walkingTarget={activePatient.walkingTargetMinutes}
                  />
                </div>

                <div className="card-surface p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-extrabold text-navy-900">
                        Exercise Adherence Trend (%)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Shows how consistently daily prescribed exercises are completed
                      </p>
                    </div>
                    <Award className="h-5 w-5 text-teal-600" />
                  </div>
                  <RecoveryProgressChart logs={activePatient.logs} mode="adherence" />
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <WhatsAppDigestPreview patient={activePatient} />
              </div>
            </div>

            {/* 9. 90-Day Recovery Progress & 7. Daily Recovery Timeline */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* 90-Day Recovery Progress */}
              <section className="card-surface min-w-0 p-6 lg:col-span-7">
                <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-extrabold text-navy-900">
                        90-Day Recovery Progress
                      </h2>
                      <p className="text-xs text-slate-500">
                        Tap a phase to see what matters most right now
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-teal-700 tabular-nums">
                    Day {activePatient.postOpDay} of 90 ({progressPct}%)
                  </span>
                </div>

                <div className="mb-5">
                  <AnimatedProgressBar percent={progressPct} heightClassName="h-2.5" />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {RECOVERY_PHASES.map((stage, idx) => {
                    const active =
                      (idx === 0 && activePatient.postOpDay <= 14) ||
                      (idx === 1 &&
                        activePatient.postOpDay >= 15 &&
                        activePatient.postOpDay <= 45) ||
                      (idx === 2 && activePatient.postOpDay >= 46);
                    const completed =
                      (idx === 0 && activePatient.postOpDay > 14) ||
                      (idx === 1 && activePatient.postOpDay > 45) ||
                      (idx === 2 && activePatient.postOpDay >= 90);
                    const selected = selectedPhaseId === stage.id;

                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setSelectedPhaseId(stage.id)}
                        className={`flex h-full flex-col justify-between rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-teal-600 bg-mint-100/80 ring-2 ring-teal-500/20'
                            : active
                            ? 'border-teal-400 bg-mint-50'
                            : completed
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-teal-800">
                              {stage.phase}
                            </span>
                            {completed ? (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                Done
                              </span>
                            ) : active ? (
                              <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                Now
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                Next
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-sm font-bold text-navy-900">
                            {stage.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {stage.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-xl border border-teal-200/70 bg-mint-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
                    {activePhase.phase} — Key Home Goals
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {activePhase.focusList.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-navy-900"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 7. Daily Recovery Timeline */}
              <section className="card-surface min-w-0 p-6 lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-teal-600" />
                    <h2 className="font-display text-base font-extrabold text-navy-900">
                      Daily Recovery Timeline
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Recent updates
                  </span>
                </div>

                <div className="relative space-y-4 pl-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-0.5 before:bg-slate-200">
                  {activePatient.logs
                    .slice(-5)
                    .reverse()
                    .map((log, i) => (
                      <div key={log.id} className="relative">
                        <span
                          className={`absolute -left-5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
                            i === 0 ? 'bg-teal-600 ring-2 ring-teal-200' : 'bg-slate-400'
                          }`}
                        />
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-navy-900">
                            <span>
                              Day {log.postOpDay} • {log.date}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-teal-700 tabular-nums">
                              {log.completedExerciseIds.length}/{log.totalPrescribed} Ex •{' '}
                              {log.walkingMinutes}m • Pain {log.painScore}/10
                            </span>
                          </div>
                          <p className="mt-1 flex items-start gap-1.5 text-slate-600">
                            <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                            <span>“{log.caregiverNote}”</span>
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                            <span>Logged by {log.loggedBy}</span>
                            <span className="capitalize">Swelling: {log.swellingLevel}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>

                {nextFollowUp && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-navy-200/70 bg-navy-50/60 p-3.5 text-xs">
                    <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-navy-800" />
                    <div>
                      <p className="font-bold text-navy-900">
                        Upcoming PT Review: {nextFollowUp.scheduledDate}
                      </p>
                      <p className="text-slate-600">
                        {nextFollowUp.mode} with {nextFollowUp.physiotherapist}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </PortalShell>
  );
};
