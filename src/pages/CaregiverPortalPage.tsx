import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Footprints,
  HeartHandshake,
  Languages,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { evaluateRagStatus } from '../lib/ragEngine';
import {
  MobilityAid,
  RagStatus,
  RedFlagSymptom,
  SwellingLevel,
} from '../types/clinical';
import { PortalShell } from '../components/layout/PortalShell';
import { QrCard } from '../components/shared/QrCard';
import { RagBadge } from '../components/shared/RagBadge';
import { StatusBanner } from '../components/shared/StatusBanner';
import { DashboardSkeleton } from '../components/shared/Skeleton';
import {
  AnimatedProgressBar,
  EASE_PREMIUM,
} from '../components/motion/MotionPrimitives';
import { ExerciseChecklist } from '../components/caregiver/ExerciseChecklist';
import { WalkingStepper } from '../components/caregiver/WalkingStepper';
import { PainSwellingPanel } from '../components/caregiver/PainSwellingPanel';

interface SubmittedSummary {
  patientName: string;
  completedCount: number;
  totalExercises: number;
  walkingMinutes: number;
  mobilityAid: MobilityAid;
  painScore: number;
  swellingLevel: SwellingLevel;
  ragStatus: RagStatus;
  savedAt: string;
  message: string;
}

export const CaregiverPortalPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { patients, getPatientByToken, submitDailyLog, resetCounter } =
    useClinicalStore();

  const activePatient =
    (token ? getPatientByToken(token) : undefined) ?? patients[0];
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

  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [submitting, setSubmitting] = useState(false);
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [submittedSummary, setSubmittedSummary] =
    useState<SubmittedSummary | null>(null);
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
    setSubmittedSummary(null);
  }, [activePatient.id, resetCounter]);

  const parsedWalking =
    walkingMinutesInput.trim() === '' ? NaN : Number(walkingMinutesInput);
  const validWalking =
    Number.isFinite(parsedWalking) && parsedWalking >= 0 && parsedWalking <= 240;

  const draftPreview = useMemo(() => {
    const res = evaluateRagStatus({
      id: 'preview',
      patientId: activePatient.id,
      date: '2026-12-08',
      postOpDay: activePatient.postOpDay,
      completedExerciseIds: completedIds,
      totalPrescribed: activePatient.exercises.length,
      walkingMinutes: Number.isFinite(parsedWalking) ? parsedWalking : 0,
      walkingTargetMinutes: activePatient.walkingTargetMinutes,
      mobilityAid,
      painScore,
      swellingLevel,
      redFlags,
      caregiverNote,
      loggedBy: activePatient.caregiverName,
      loggedAt: 'Now',
    });
    return res.status;
  }, [
    activePatient.id,
    activePatient.postOpDay,
    activePatient.exercises.length,
    activePatient.walkingTargetMinutes,
    activePatient.caregiverName,
    completedIds,
    parsedWalking,
    mobilityAid,
    painScore,
    swellingLevel,
    redFlags,
    caregiverNote,
  ]);

  // Simple 3-step readiness indicator for caregiver guidance
  const stepExercisesReady = completedIds.length > 0;
  const stepWalkingReady = validWalking;
  const stepPainReady = swellingLevel !== undefined && Number.isFinite(painScore);
  const overallProgress = submittedSummary
    ? 100
    : Math.round(
        ((Number(stepExercisesReady) +
          Number(stepWalkingReady) +
          Number(stepPainReady)) /
          3) *
          100
      );

  const toggleExercise = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkAll = () => {
    if (completedIds.length === activePatient.exercises.length) {
      setCompletedIds([]);
    } else {
      setCompletedIds(activePatient.exercises.map((e) => e.id));
    }
  };

  const toggleRedFlag = (flag: RedFlagSymptom) => {
    setRedFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validWalking) {
      setFeedback({
        type: 'error',
        message:
          lang === 'hi'
            ? 'पैदल चलने का समय 0 से 240 मिनट के बीच होना चाहिए।'
            : 'Walking minutes must be a valid number between 0 and 240 minutes.',
      });
      return;
    }

    const roundedWalk = Math.round(parsedWalking);
    setSubmitting(true);
    setTimeout(() => {
      const res = submitDailyLog({
        patientId: activePatient.id,
        completedExerciseIds: completedIds,
        walkingMinutes: roundedWalk,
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
      if (res.ok) {
        setSubmittedSummary({
          patientName: activePatient.name,
          completedCount: completedIds.length,
          totalExercises: activePatient.exercises.length,
          walkingMinutes: roundedWalk,
          mobilityAid,
          painScore,
          swellingLevel,
          ragStatus: res.ragStatus ?? draftPreview,
          savedAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          message: res.message,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 220);
  };

  return (
    <PortalShell
      portalName="Caregiver Check-In"
      portalBadge="Simple Daily Mode"
      activePortal="caregiver"
      activePatientId={activePatient.id}
      onSelectPatient={(_id, tok) => navigate(`/c/${tok}`)}
      onSimulateRefresh={() => {
        setIsLoadingView(true);
        setTimeout(() => setIsLoadingView(false), 240);
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-navy-900 transition hover:bg-mint-50"
            title="Switch Caregiver Language"
          >
            <Languages className="h-4 w-4 text-teal-700" />
            <span>{lang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowQrDrawer((v) => !v)}
            aria-label={showQrDrawer ? 'Hide demo QR cards' : 'Show demo QR cards'}
            className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
          >
            <QrCode className="h-4 w-4 text-teal-700" />
            <span className="hidden sm:inline">
              {showQrDrawer ? 'Hide QR' : 'QR Cards'}
            </span>
          </button>
        </div>
      }
    >
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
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

            {/* Collapsible Demo QR Simulator Drawer */}
            <AnimatePresence>
              {showQrDrawer && (
                <motion.section
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-saas-sm"
                >
                  <div className="p-5">
                    <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <h2 className="text-base font-bold text-navy-900">
                          {lang === 'hi'
                            ? 'डेमो QR कार्ड चुनें'
                            : 'Select a Patient QR Card (Demo)'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {lang === 'hi'
                            ? 'बिना पासवर्ड लॉगिन के किसी भी मरीज का फॉर्म खोलें।'
                            : 'Tap any sample QR card to open their zero-login caregiver view.'}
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
                          More Patients:
                        </span>
                        {patients.slice(3).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => navigate(`/c/${p.token}`)}
                            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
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

            {/* 1. Patient Information Card */}
            <section
              aria-label="Patient information"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-saas-sm"
            >
              <div className="bg-gradient-to-r from-navy-900 via-navy-900 to-teal-900 p-5 text-white sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-100">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {lang === 'hi' ? 'बिना लॉगिन एक्सेस' : 'No Login Needed'}
                      </span>
                      <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-slate-100 tabular-nums">
                        {lang === 'hi'
                          ? `दिन ${activePatient.postOpDay} / 90`
                          : `Day ${activePatient.postOpDay} of 90`}
                      </span>
                      <RagBadge status={activePatient.ragStatus} size="sm" />
                    </div>

                    <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {activePatient.name}{' '}
                      <span className="text-base font-medium text-slate-300">
                        ({activePatient.age}y, {activePatient.gender})
                      </span>
                    </h1>

                    <p className="text-sm text-slate-200">
                      <strong className="text-white">
                        {activePatient.surgeryType}
                      </strong>{' '}
                      • {activePatient.hospitalName}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/clinician"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      <Stethoscope className="h-4 w-4 text-teal-300" />
                      Clinician View
                    </Link>
                    <Link
                      to={`/f/${activePatient.token}`}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-400"
                    >
                      <Users className="h-4 w-4" />
                      Family Digest
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-mint-50/60 px-5 py-3 text-xs sm:px-6">
                <div className="flex items-center gap-2 font-semibold text-navy-900">
                  <HeartHandshake className="h-4 w-4 text-teal-700" />
                  <span>
                    {lang === 'hi' ? 'देखभालकर्ता:' : 'Caregiver:'}{' '}
                    <strong>
                      {activePatient.caregiverName} (
                      {activePatient.caregiverRelation})
                    </strong>
                  </span>
                </div>
                <span className="font-medium text-slate-600">
                  {lang === 'hi'
                    ? 'नीचे दिए 3 आसान चरण दिन में एक बार भरें।'
                    : 'Complete the 3 simple steps below once per day.'}
                </span>
              </div>
            </section>

            {/* 2. Today's Recovery Checklist & Overall Progress Indicator */}
            <section
              aria-label="Today's recovery checklist progress"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-saas-sm sm:p-6"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-extrabold text-navy-900">
                    {lang === 'hi'
                      ? 'आज की रिकवरी चेकलिस्ट'
                      : "Today's Recovery Checklist"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'hi'
                      ? 'किसी भी चरण पर जाने के लिए टैप करें।'
                      : 'Tap any step below to jump straight to it.'}
                  </p>
                </div>
                <span className="rounded-full border border-teal-200 bg-mint-50 px-3 py-1 font-mono text-xs font-bold text-teal-800 tabular-nums">
                  {overallProgress}%{' '}
                  {lang === 'hi' ? 'तैयार' : 'Ready'}
                </span>
              </div>

              <AnimatedProgressBar
                percent={overallProgress}
                trackClassName="h-2.5 bg-slate-100"
                barClassName={
                  submittedSummary ? 'bg-emerald-500' : 'bg-teal-600'
                }
              />

              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                <a
                  href="#step-exercises"
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition hover:border-teal-300 sm:flex-row sm:justify-start sm:gap-2.5 sm:p-3 sm:text-left ${
                    stepExercisesReady
                      ? 'border-teal-200 bg-mint-50/70'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <ClipboardCheck
                    className={`h-5 w-5 shrink-0 ${
                      stepExercisesReady ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold text-navy-900 sm:text-xs">
                      {lang === 'hi' ? '1. व्यायाम' : 'Exercises'}
                    </span>
                    <span className="block font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                      {completedIds.length}/{activePatient.exercises.length}
                    </span>
                  </div>
                </a>

                <a
                  href="#step-walking"
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition hover:border-teal-300 sm:flex-row sm:justify-start sm:gap-2.5 sm:p-3 sm:text-left ${
                    stepWalkingReady
                      ? 'border-teal-200 bg-mint-50/70'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <Footprints
                    className={`h-5 w-5 shrink-0 ${
                      stepWalkingReady ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold text-navy-900 sm:text-xs">
                      {lang === 'hi' ? '2. चलना' : 'Walking'}
                    </span>
                    <span className="block font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                      {validWalking ? `${Math.round(parsedWalking)} min` : 'Check'}
                    </span>
                  </div>
                </a>

                <a
                  href="#caregiver-submit-panel"
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition hover:border-teal-300 sm:flex-row sm:justify-start sm:gap-2.5 sm:p-3 sm:text-left ${
                    stepPainReady
                      ? 'border-teal-200 bg-mint-50/70'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <Activity
                    className={`h-5 w-5 shrink-0 ${
                      painScore >= 7 ? 'text-rose-600' : 'text-teal-700'
                    }`}
                  />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold text-navy-900 sm:text-xs">
                      {lang === 'hi' ? '3. दर्द/सूजन' : 'Pain & Swell'}
                    </span>
                    <span className="block font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                      {painScore}/10 • {swellingLevel}
                    </span>
                  </div>
                </a>
              </div>
            </section>

            {/* 8. Submission Confirmation View vs. Daily Check-In Form */}
            {submittedSummary ? (
              <motion.section
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_PREMIUM }}
                aria-label="Submission confirmation"
                className="space-y-5 rounded-2xl border-2 border-emerald-300 bg-white p-6 shadow-saas-md sm:p-8"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-navy-900">
                    {lang === 'hi'
                      ? 'धन्यवाद! आज का अपडेट सेव हो गया।'
                      : "Thank You! Today's Update Is Saved."}
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm text-slate-600">
                    {lang === 'hi'
                      ? `${submittedSummary.patientName} का आज का रिकॉर्ड (${submittedSummary.savedAt}) क्लिनिशियन और परिवार डैशबोर्ड पर भेज दिया गया है।`
                      : `Daily recovery update for ${submittedSummary.patientName} (${submittedSummary.savedAt}) is now visible to the physiotherapist and family.`}
                  </p>
                </div>

                <StatusBanner
                  type="success"
                  title={
                    lang === 'hi'
                      ? 'डेमो सिंक पूरा हुआ'
                      : 'Update Synced Across Portals'
                  }
                  message={submittedSummary.message}
                />

                {/* Saved Summary Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                    <span className="block text-xs font-semibold text-slate-500">
                      {lang === 'hi' ? 'व्यायाम' : 'Exercises'}
                    </span>
                    <strong className="mt-1 block font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                      {submittedSummary.completedCount} /{' '}
                      {submittedSummary.totalExercises}
                    </strong>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                    <span className="block text-xs font-semibold text-slate-500">
                      {lang === 'hi' ? 'चलना' : 'Walking'}
                    </span>
                    <strong className="mt-1 block font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                      {submittedSummary.walkingMinutes} min
                    </strong>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                    <span className="block text-xs font-semibold text-slate-500">
                      {lang === 'hi' ? 'दर्द स्तर' : 'Pain Level'}
                    </span>
                    <strong className="mt-1 block font-mono text-xl font-extrabold text-navy-900 tabular-nums">
                      {submittedSummary.painScore} / 10
                    </strong>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                    <span className="block text-xs font-semibold text-slate-500">
                      {lang === 'hi' ? 'सूजन' : 'Swelling'}
                    </span>
                    <strong className="mt-1 block text-lg font-extrabold capitalize text-navy-900">
                      {submittedSummary.swellingLevel}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <span className="font-semibold text-slate-600">
                    {lang === 'hi'
                      ? 'डेमो केयर टीम स्थिति:'
                      : 'Care Team Visibility Status:'}
                  </span>
                  <RagBadge status={submittedSummary.ragStatus} size="sm" />
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedSummary(null);
                      setFeedback(null);
                    }}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-navy-900 transition hover:bg-slate-50"
                  >
                    <Edit3 className="h-4 w-4" />
                    {lang === 'hi'
                      ? 'आज का अपडेट बदलें'
                      : "Edit Today's Update"}
                  </button>

                  <Link
                    to={`/f/${activePatient.token}`}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow-saas-xs transition hover:bg-teal-700"
                  >
                    <Users className="h-4 w-4" />
                    {lang === 'hi' ? 'परिवार डैशबोर्ड देखें' : 'View Family Digest'}
                  </Link>

                  <Link
                    to="/clinician"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white shadow-saas-xs transition hover:bg-navy-800"
                  >
                    <Stethoscope className="h-4 w-4" />
                    {lang === 'hi' ? 'डॉक्टर डैशबोर्ड' : 'Clinician View'}
                  </Link>
                </div>
              </motion.section>
            ) : (
              <>
                {/* Mobile-First Sticky Live Summary Strip */}
                <div className="sticky top-14 z-20 rounded-2xl border border-teal-200/90 bg-white/95 px-4 py-2.5 shadow-saas-sm backdrop-blur-md md:hidden">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="text-navy-900">
                        Ex:{' '}
                        <span className="font-mono text-teal-700">
                          {completedIds.length}/{activePatient.exercises.length}
                        </span>
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-navy-900">
                        Walk:{' '}
                        <span className="font-mono text-teal-700">
                          {Number.isFinite(parsedWalking)
                            ? Math.max(0, Math.round(parsedWalking))
                            : 0}
                          m
                        </span>
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-navy-900">
                        Pain:{' '}
                        <span
                          className={`font-mono ${
                            painScore >= 7
                              ? 'text-rose-600'
                              : painScore >= 4
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {painScore}/10
                        </span>
                      </span>
                    </div>
                    <a
                      href="#caregiver-submit-panel"
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-[11px] font-extrabold text-white"
                    >
                      Submit ↓
                    </a>
                  </div>
                </div>

                {/* Single-Column Mobile-First Check-In Flow */}
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <ExerciseChecklist
                    patientName={activePatient.name}
                    exercises={activePatient.exercises}
                    completedIds={completedIds}
                    lang={lang}
                    onToggle={toggleExercise}
                    onMarkAll={handleMarkAll}
                  />

                  <WalkingStepper
                    walkingMinutesInput={walkingMinutesInput}
                    walkingTargetMinutes={activePatient.walkingTargetMinutes}
                    mobilityAid={mobilityAid}
                    lang={lang}
                    onChangeWalking={setWalkingMinutesInput}
                    onChangeAid={setMobilityAid}
                  />

                  <PainSwellingPanel
                    painScore={painScore}
                    swellingLevel={swellingLevel}
                    redFlags={redFlags}
                    caregiverNote={caregiverNote}
                    previewStatus={draftPreview}
                    submitting={submitting}
                    lang={lang}
                    feedback={feedback}
                    onChangePain={setPainScore}
                    onChangeSwelling={setSwellingLevel}
                    onToggleRedFlag={toggleRedFlag}
                    onChangeNote={setCaregiverNote}
                    onDismissFeedback={() => setFeedback(null)}
                  />
                </form>
              </>
            )}
          </>
        )}
      </div>
    </PortalShell>
  );
};
