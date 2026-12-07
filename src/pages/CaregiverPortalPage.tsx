import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Footprints,
  Loader2,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { MobilityAid, RedFlagSymptom, SwellingLevel } from '../types/clinical';
import { PortalShell } from '../components/layout/PortalShell';
import { QrCard } from '../components/shared/QrCard';
import { RagBadge } from '../components/shared/RagBadge';
import { StatusBanner } from '../components/shared/StatusBanner';
import { DashboardSkeleton } from '../components/shared/Skeleton';
import { AnimatedProgressBar, EASE_PREMIUM } from '../components/motion/MotionPrimitives';

const RED_FLAG_OPTIONS: Array<{ id: RedFlagSymptom; label: string }> = [
  { id: 'fever', label: 'Fever (>100.4°F / 38°C)' },
  { id: 'wound_drainage', label: 'Incision redness or discharge' },
  { id: 'calf_pain', label: 'New calf pain or tightness' },
  { id: 'sudden_numbness', label: 'Tingling or sudden numbness' },
];

const SWELLING_OPTIONS: Array<{ value: SwellingLevel; label: string; hint: string }> = [
  { value: 'none', label: 'None', hint: 'Normal contour' },
  { value: 'mild', label: 'Mild', hint: 'Expected puffiness' },
  { value: 'moderate', label: 'Moderate', hint: 'Visible tightness' },
  { value: 'severe', label: 'Severe', hint: 'Tense or warm' },
];

const MOBILITY_AIDS: MobilityAid[] = ['Walker', 'Cane', 'Crutches', 'Unassisted'];

export const CaregiverPortalPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const navigate = useNavigate();
  const { patients, getPatientByToken, submitDailyLog, resetCounter } =
    useClinicalStore();

  const activePatient = (token ? getPatientByToken(token) : undefined) ?? patients[0];
  const invalidTokenRequested = Boolean(token && !getPatientByToken(token));

  const latestLog = activePatient.logs[activePatient.logs.length - 1];

  const [completedIds, setCompletedIds] = useState<string[]>(
    latestLog ? latestLog.completedExerciseIds : []
  );
  const [walkingMinutesInput, setWalkingMinutesInput] = useState<string>(
    String(latestLog ? latestLog.walkingMinutes : 10)
  );
  const [mobilityAid, setMobilityAid] = useState<MobilityAid>(
    latestLog ? latestLog.mobilityAid : 'Walker'
  );
  const [painScore, setPainScore] = useState<number>(
    latestLog ? latestLog.painScore : 3
  );
  const [swellingLevel, setSwellingLevel] = useState<SwellingLevel>(
    latestLog ? latestLog.swellingLevel : 'mild'
  );
  const [redFlags, setRedFlags] = useState<RedFlagSymptom[]>(
    latestLog ? latestLog.redFlags : []
  );
  const [caregiverNote, setCaregiverNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [showQrDrawer, setShowQrDrawer] = useState<boolean>(!token);

  useEffect(() => {
    const latest = activePatient.logs[activePatient.logs.length - 1];
    setCompletedIds(latest ? latest.completedExerciseIds : []);
    setWalkingMinutesInput(String(latest ? latest.walkingMinutes : 10));
    setMobilityAid(latest ? latest.mobilityAid : 'Walker');
    setPainScore(latest ? latest.painScore : 3);
    setSwellingLevel(latest ? latest.swellingLevel : 'mild');
    setRedFlags(latest ? latest.redFlags : []);
    setCaregiverNote('');
    setFeedback(null);
  }, [activePatient.id, resetCounter]);

  const triggerSimulatedLoad = () => {
    setIsLoadingView(true);
    setTimeout(() => setIsLoadingView(false), 260);
  };

  const toggleExercise = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRedFlag = (flag: RedFlagSymptom) => {
    setRedFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const parsedWalking =
    walkingMinutesInput.trim() === '' ? NaN : Number(walkingMinutesInput);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedWalking) || parsedWalking < 0 || parsedWalking > 240) {
      setFeedback({
        type: 'error',
        message: 'Walking minutes must be a valid number between 0 and 240 minutes.',
      });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const res = submitDailyLog({
        patientId: activePatient.id,
        completedExerciseIds: completedIds,
        walkingMinutes: Math.round(parsedWalking),
        mobilityAid,
        painScore,
        swellingLevel,
        redFlags,
        caregiverNote,
      });
      setSubmitting(false);
      setFeedback({
        type: res.ok ? 'success' : 'error',
        message: res.message,
      });
    }, 280);
  };

  const painTone =
    painScore >= 7
      ? 'text-rose-700 bg-rose-50 border-rose-200'
      : painScore >= 4
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-emerald-700 bg-emerald-50 border-emerald-200';

  const safeWalkingForGoal = Number.isFinite(parsedWalking)
    ? Math.max(0, parsedWalking)
    : 0;
  const walkProgressPct = Math.min(
    100,
    Math.round(
      (safeWalkingForGoal / Math.max(1, activePatient.walkingTargetMinutes)) * 100
    )
  );

  return (
    <PortalShell
      portalName="Caregiver QR Check-In"
      portalBadge="No-Login Access"
      activePortal="caregiver"
      activePatientId={activePatient.id}
      onSelectPatient={(_id, tok) => {
        triggerSimulatedLoad();
        navigate(`/c/${tok}`);
      }}
      onSimulateRefresh={triggerSimulatedLoad}
      headerActions={
        <button
          type="button"
          onClick={() => setShowQrDrawer((v) => !v)}
          className="btn-secondary py-1.5 px-3 text-xs"
        >
          <QrCode className="h-3.5 w-3.5 text-teal-700" />
          <span className="hidden sm:inline">
            {showQrDrawer ? 'Hide QR Cards' : 'Demo QR Cards'}
          </span>
        </button>
      }
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {isLoadingView ? (
          <DashboardSkeleton />
        ) : (
          <>
            {invalidTokenRequested && (
              <StatusBanner
                type="error"
                title="QR Token Not Recognized"
                message={`The demo token "${token}" was not found. Loaded default sample patient "${activePatient.name}" instead.`}
              />
            )}

            {/* Demo QR Simulator */}
            <AnimatePresence>
              {showQrDrawer && (
                <motion.section
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                  className="card-surface overflow-hidden"
                >
                  <div className="p-5">
                <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-base font-bold text-navy-900">
                      Discharge QR Packet Simulator
                    </h2>
                    <p className="text-xs text-slate-500">
                      Scan or simulate any patient&apos;s discharge QR card to open their
                      zero-login daily log.
                    </p>
                  </div>
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-600">
                    /c/{activePatient.token}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {patients.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className={`rounded-2xl transition ${
                        p.id === activePatient.id ? 'ring-2 ring-teal-500' : ''
                      }`}
                    >
                      <QrCard patient={p} compact />
                    </div>
                  ))}
                </div>
                {patients.length > 3 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Additional QR Patients:
                    </span>
                    {patients.slice(3).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => navigate(`/c/${p.token}`)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          p.id === activePatient.id
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {p.name} ({p.id})
                      </button>
                    ))}
                  </div>
                )}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Patient Context Hero */}
            <section className="card-surface overflow-hidden">
              <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-teal-900 px-6 py-5 text-white">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 border border-teal-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        QR Verified • Zero Login
                      </span>
                      <span className="font-mono text-xs text-slate-300 tabular-nums">
                        {activePatient.id} • Day {activePatient.postOpDay} of 90
                      </span>
                      <RagBadge status={activePatient.ragStatus} size="sm" />
                    </div>
                    <h1 className="text-2xl font-extrabold tracking-tight">
                      {activePatient.name}{' '}
                      <span className="text-base font-medium text-slate-300">
                        ({activePatient.age}y, {activePatient.gender})
                      </span>
                    </h1>
                    <p className="text-xs text-slate-300">
                      <strong className="text-white">{activePatient.surgeryType}</strong>{' '}
                      • {activePatient.hospitalName} • Caregiver:{' '}
                      <strong className="text-white">
                        {activePatient.caregiverName} ({activePatient.caregiverRelation})
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/clinician"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                    >
                      <Stethoscope className="h-3.5 w-3.5 text-teal-300" />
                      Clinician View
                    </Link>
                    <Link
                      to={`/f/${activePatient.token}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-400"
                    >
                      <Users className="h-3.5 w-3.5" />
                      Family Digest
                    </Link>
                  </div>
                </div>
              </div>
            </section>

            {/* Mobile-First Sticky Live Summary Strip */}
            <div className="sticky top-14 z-20 rounded-2xl border border-teal-200/80 bg-white/95 px-4 py-2.5 shadow-saas-sm backdrop-blur-md lg:hidden">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums">
                <span className="text-navy-900">
                  Ex:{' '}
                  <strong className="font-mono text-teal-700">
                    {completedIds.length}/{activePatient.exercises.length}
                  </strong>
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-navy-900">
                  Walk:{' '}
                  <strong className="font-mono text-teal-700">
                    {Number.isFinite(parsedWalking) ? Math.max(0, parsedWalking) : 0}m
                  </strong>
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-navy-900">
                  Pain:{' '}
                  <strong
                    className={`font-mono ${
                      painScore >= 7
                        ? 'text-rose-600'
                        : painScore >= 4
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {painScore}/10
                  </strong>
                </span>
              </div>
            </div>

            {/* Daily Check-In Form */}
            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                {/* 1. Prescribed Exercises */}
                <div className="card-surface p-6">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
                        <ClipboardCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-navy-900">
                          1. Today&apos;s Prescribed Exercises
                        </h2>
                        <p className="text-xs text-slate-500">
                          Tap each exercise completed with {activePatient.name}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 font-mono text-xs font-bold text-teal-800 tabular-nums">
                      {completedIds.length} / {activePatient.exercises.length} Done
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {activePatient.exercises.map((ex) => {
                      const checked = completedIds.includes(ex.id);
                      return (
                        <motion.button
                          key={ex.id}
                          type="button"
                          whileTap={{ scale: 0.99 }}
                          onClick={() => toggleExercise(ex.id)}
                          className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all duration-150 ${
                            checked
                              ? 'border-teal-500/80 bg-mint-50 shadow-saas-xs'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                              checked
                                ? 'border-teal-600 bg-teal-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <CheckCircle2 className="h-4 w-4" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-navy-900">
                                {ex.name}
                              </span>
                              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                                {ex.targetSets} sets × {ex.targetReps}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {ex.instructions}
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Walking Minutes & Support */}
                <div className="card-surface p-6">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-200/70">
                        <Footprints className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-navy-900">
                          2. Walking Minutes &amp; Support Aid
                        </h2>
                        <p className="text-xs text-slate-500">
                          Target today: {activePatient.walkingTargetMinutes} minutes
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-teal-700 tabular-nums">
                      {walkProgressPct}% of goal
                    </span>
                  </div>

                  <div className="mb-5">
                    <AnimatedProgressBar
                      percent={walkProgressPct}
                      trackClassName="bg-slate-100"
                    />
                  </div>

                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setWalkingMinutesInput(
                            String(Math.max(0, safeWalkingForGoal - 5))
                          )
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-navy-900 transition hover:bg-slate-100 active:scale-95"
                        aria-label="Decrease walking minutes"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="w-28 text-center">
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label="Walking minutes today"
                          value={walkingMinutesInput}
                          onChange={(e) => setWalkingMinutesInput(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 py-2.5 text-center font-mono text-xl font-bold text-navy-900 tabular-nums focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        />
                        <span className="mt-1 block text-[11px] text-slate-500">
                          minutes today
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setWalkingMinutesInput(
                            String(Math.min(240, safeWalkingForGoal + 5))
                          )
                        }
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-800 transition hover:bg-teal-100 active:scale-95"
                        aria-label="Increase walking minutes"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {MOBILITY_AIDS.map((aid) => (
                        <button
                          key={aid}
                          type="button"
                          onClick={() => setMobilityAid(aid)}
                          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition active:scale-95 ${
                            mobilityAid === aid
                              ? 'border-navy-900 bg-navy-900 text-white shadow-saas-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {aid}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Pain, Swelling, Red Flags & Submit */}
              <div className="lg:col-span-5">
                <div className="card-surface p-6 space-y-6 sticky top-20">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70">
                      <Activity className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-navy-900">
                        3. Pain &amp; Swelling Check
                      </h2>
                      <p className="text-xs text-slate-500">
                        Updates Clinician RAG triage in real time
                      </p>
                    </div>
                  </div>

                  {/* Pain Slider */}
                  <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="pain-slider"
                        className="text-sm font-semibold text-slate-700"
                      >
                        Pain Level (0–10)
                      </label>
                      <span
                        className={`rounded-lg border px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${painTone}`}
                      >
                        {painScore} / 10
                      </span>
                    </div>
                    <input
                      id="pain-slider"
                      type="range"
                      min={0}
                      max={10}
                      value={painScore}
                      onChange={(e) => setPainScore(Number(e.target.value))}
                      className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-600"
                    />
                    <div className="flex justify-between text-[11px] font-medium text-slate-500">
                      <span>0–3 Mild</span>
                      <span>4–6 Moderate</span>
                      <span>7–10 Severe</span>
                    </div>
                  </div>

                  {/* Swelling */}
                  <div className="space-y-2.5">
                    <p className="text-sm font-semibold text-slate-700">
                      Surgical-Site Swelling
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {SWELLING_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSwellingLevel(opt.value)}
                          className={`rounded-xl border p-3 text-left transition active:scale-[0.98] ${
                            swellingLevel === opt.value
                              ? opt.value === 'severe'
                                ? 'border-rose-500 bg-rose-50 text-rose-900 shadow-saas-xs'
                                : opt.value === 'moderate'
                                ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-saas-xs'
                                : 'border-teal-600 bg-teal-50 text-teal-900 shadow-saas-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="block text-sm font-bold">{opt.label}</span>
                          <span className="block text-[11px] opacity-80">{opt.hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Red Flags */}
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                      <AlertTriangle className="h-4 w-4 text-rose-500" />
                      Warning Signs
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {RED_FLAG_OPTIONS.map((flag) => {
                        const active = redFlags.includes(flag.id);
                        return (
                          <button
                            key={flag.id}
                            type="button"
                            onClick={() => toggleRedFlag(flag.id)}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                              active
                                ? 'border-rose-500 bg-rose-50 text-rose-900'
                                : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span>{flag.label}</span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                active
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-white text-slate-500 border border-slate-200'
                              }`}
                            >
                              {active ? 'YES' : 'NO'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="caregiver-note"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Caregiver Note (Optional)
                    </label>
                    <textarea
                      id="caregiver-note"
                      rows={2}
                      value={caregiverNote}
                      onChange={(e) => setCaregiverNote(e.target.value)}
                      placeholder="e.g., Slept well, slight stiffness before morning walk..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                    />
                  </div>

                  {feedback && (
                    <StatusBanner
                      type={feedback.type}
                      title={
                        feedback.type === 'success'
                          ? 'Update Synced Across Demo Portals'
                          : 'Check Input'
                      }
                      message={feedback.message}
                      onDismiss={() => setFeedback(null)}
                    />
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-3 text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving &amp; Evaluating RAG...
                      </>
                    ) : (
                      <>
                        Submit Daily Recovery Update
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </PortalShell>
  );
};
