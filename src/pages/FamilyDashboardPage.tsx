import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock,
  Footprints,
  HeartPulse,
  QrCode,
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
import {
  AnimatedCounter,
  AnimatedProgressBar,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

export const FamilyDashboardPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const navigate = useNavigate();
  const { patients, getPatientByToken } = useClinicalStore();
  const [loading, setLoading] = useState(false);

  const activePatient = (token ? getPatientByToken(token) : undefined) ?? patients[0];
  const invalidTokenRequested = Boolean(token && !getPatientByToken(token));
  const latestLog = activePatient.logs[activePatient.logs.length - 1];
  const firstLog = activePatient.logs[0];

  const adherence = latestLog ? getAdherencePercent(latestLog) : 0;
  const walkingMins = latestLog ? latestLog.walkingMinutes : 0;
  const painNow = latestLog ? latestLog.painScore : 0;
  const painDelta = firstLog && latestLog ? painNow - firstLog.painScore : 0;
  const progressPct = Math.min(100, Math.round((activePatient.postOpDay / 90) * 100));

  const switchPatient = (tok: string) => {
    setLoading(true);
    navigate(`/f/${tok}`);
    setTimeout(() => setLoading(false), 200);
  };

  return (
    <PortalShell
      portalName="Family Recovery Portal"
      portalBadge="6 PM Digest & Trends"
      activePortal="family"
      activePatientId={activePatient.id}
      onSelectPatient={(_id, tok) => switchPatient(tok)}
      onSimulateRefresh={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 260);
      }}
      headerActions={
        <Link to={`/c/${activePatient.token}`} className="btn-primary py-1.5 px-3 text-xs">
          <QrCode className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Caregiver Check-In</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="card-surface flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Sample Family Views:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {patients.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => switchPatient(p.token)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  p.id === activePatient.id
                    ? 'border-teal-600 bg-teal-600 text-white shadow-saas-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p.name} ({p.ragStatus.toUpperCase()})
              </button>
            ))}
          </div>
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

            <RevealSection>
              <section className="card-surface p-6">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <RagBadge status={activePatient.ragStatus} />
                      <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                        Day {activePatient.postOpDay} of 90-Day Recovery Bundle
                      </span>
                    </div>
                    <h1 className="text-2xl font-extrabold text-navy-900">
                      {activePatient.name}&apos;s Daily Recovery Report
                    </h1>
                    <p className="text-sm text-slate-600">
                      {activePatient.surgeryType} • Caregiver:{' '}
                      <strong className="text-navy-900">{activePatient.caregiverName}</strong>{' '}
                      • PT: <strong className="text-navy-900">{activePatient.physiotherapistName}</strong>
                    </p>
                  </div>

                  <div className="w-full max-w-xs space-y-2 rounded-2xl border border-slate-200/80 bg-mint-50 p-4">
                    <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                      <span>90-Day Recovery Journey</span>
                      <span className="font-mono text-teal-700 tabular-nums">
                        <AnimatedCounter value={progressPct} suffix="%" />
                      </span>
                    </div>
                    <AnimatedProgressBar percent={progressPct} />
                    <p className="text-[11px] leading-snug text-slate-500">
                      Goal: {activePatient.targetMilestone}
                    </p>
                  </div>
                </div>
              </section>
            </RevealSection>

            {/* 3 KPI Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="card-surface card-hover p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Exercise Adherence
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={adherence} suffix="%" />
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {latestLog
                    ? `${latestLog.completedExerciseIds.length} of ${latestLog.totalPrescribed} prescribed exercises today`
                    : 'No logs yet'}
                </p>
              </div>

              <div className="card-surface card-hover p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Walking Progress
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                    <Footprints className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={walkingMins} />{' '}
                  <span className="text-base font-semibold text-slate-400">
                    / {activePatient.walkingTargetMinutes} mins
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Support:{' '}
                  <strong className="text-navy-900">
                    {latestLog?.mobilityAid ?? 'Walker'}
                  </strong>
                </p>
              </div>

              <div className="card-surface card-hover p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pain &amp; Swelling
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    {painDelta <= 0 ? (
                      <TrendingDown className="h-4 w-4" />
                    ) : (
                      <Activity className="h-4 w-4 text-rose-500" />
                    )}
                  </div>
                </div>
                <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={painNow} suffix="/10" />
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Swelling:{' '}
                  <strong className="capitalize text-navy-900">
                    {latestLog?.swellingLevel}
                  </strong>{' '}
                  ({activePatient.logs.length <= 1
                    ? 'Baseline Day 1'
                    : painDelta <= 0
                    ? `${painDelta} pts over ${activePatient.logs.length}d`
                    : `+${painDelta} pts spike`})
                </p>
              </div>
            </div>

            {/* Charts + WhatsApp Digest */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="card-surface p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-navy-900">
                        Walking Mobility &amp; Pain Trend
                      </h2>
                      <p className="text-xs text-slate-500">
                        Hover any point for full daily breakdown
                      </p>
                    </div>
                    <HeartPulse className="h-5 w-5 text-teal-600" />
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
                      <h2 className="text-base font-bold text-navy-900">
                        Daily Exercise Adherence (%)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Amber dashed line marks 60% clinical threshold
                      </p>
                    </div>
                    <Award className="h-5 w-5 text-teal-600" />
                  </div>
                  <RecoveryProgressChart logs={activePatient.logs} mode="adherence" />
                </div>
              </div>

              <div className="lg:col-span-5">
                <WhatsAppDigestPreview patient={activePatient} />
              </div>
            </div>

            {/* Family Recovery Timeline (90-Day Phases & Recent Check-Ins) */}
            <RevealSection>
              <section className="card-surface p-6">
                <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
                      <CalendarDays className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-navy-900">
                        90-Day Recovery Timeline
                      </h2>
                      <p className="text-xs text-slate-500">
                        Phased orthopedic milestones &amp; latest caregiver check-ins
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-teal-700">
                    Current: Day {activePatient.postOpDay} of 90
                  </span>
                </div>

                {/* 3 Recovery Phases */}
                <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[
                    {
                      phase: 'Phase 1 • Days 1–14',
                      title: 'Acute Protection & Circulation',
                      desc: 'Swelling control, ankle pumps, safe bed-to-walker transfers.',
                      active: activePatient.postOpDay <= 14,
                      completed: activePatient.postOpDay > 14,
                    },
                    {
                      phase: 'Phase 2 • Days 15–45',
                      title: 'Guided Mobility & Range',
                      desc: 'Progressive walking minutes, knee/hip flexion milestones, reduced pain.',
                      active:
                        activePatient.postOpDay >= 15 && activePatient.postOpDay <= 45,
                      completed: activePatient.postOpDay > 45,
                    },
                    {
                      phase: 'Phase 3 • Days 46–90',
                      title: 'Independent Home Strength',
                      desc: 'Unassisted gait, stair confidence, transition to Continuity Plan.',
                      active: activePatient.postOpDay >= 46,
                      completed: activePatient.postOpDay >= 90,
                    },
                  ].map((stage) => (
                    <StaggerItem key={stage.phase}>
                      <div
                        className={`h-full rounded-2xl border p-4 transition ${
                          stage.active
                            ? 'border-teal-500 bg-mint-100/70 shadow-saas-xs'
                            : stage.completed
                            ? 'border-emerald-200 bg-emerald-50/40'
                            : 'border-slate-200 bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-teal-800">
                            {stage.phase}
                          </span>
                          {stage.completed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed
                            </span>
                          ) : stage.active ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <Clock className="h-3 w-3" />
                              Current
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              Upcoming
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-sm font-bold text-navy-900">
                          {stage.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {stage.desc}
                        </p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                {/* Recent Check-In Timeline Feed */}
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Recent Check-In Log Timeline
                  </p>
                  <div className="space-y-3">
                    {activePatient.logs
                      .slice(-3)
                      .reverse()
                      .map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 text-xs sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-teal-600" />
                            <div>
                              <p className="font-bold text-navy-900">
                                Day {log.postOpDay} ({log.date}) • Logged by {log.loggedBy}
                              </p>
                              <p className="mt-0.5 text-slate-600">“{log.caregiverNote}”</p>
                            </div>
                          </div>
                          <div className="shrink-0 font-mono text-[11px] font-semibold text-teal-800 tabular-nums">
                            {log.completedExerciseIds.length}/{log.totalPrescribed} Ex •{' '}
                            {log.walkingMinutes}m • Pain {log.painScore}/10
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </section>
            </RevealSection>
          </>
        )}
      </div>
    </PortalShell>
  );
};
