import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Layers,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { getAdherencePercent } from '../lib/ragEngine';
import { RagBadge } from '../components/shared/RagBadge';
import { QrCard } from '../components/shared/QrCard';
import { ProductPreviewSection } from '../components/home/ProductPreviewSection';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  EASE_PREMIUM,
  PortalFlowSection,
  RevealSection,
  StaggerGrid,
  StaggerItem,
  TextReveal,
} from '../components/motion/MotionPrimitives';
import { ButtonLink, Card, Container } from '../components/ui';

const HeroKneeCanvas = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({ default: m.HeroKneeCanvas }))
);
const ProblemSection3D = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({ default: m.ProblemSection3D }))
);
const SurgeryToRecoverySection = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({
    default: m.SurgeryToRecoverySection,
  }))
);
const PhysiotherapySection3D = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({
    default: m.PhysiotherapySection3D,
  }))
);
const ClinicalMonitoring3DSection = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({
    default: m.ClinicalMonitoring3DSection,
  }))
);
const HomeRecoverySection3D = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({
    default: m.HomeRecoverySection3D,
  }))
);
const FinalCtaCanvas = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({ default: m.FinalCtaCanvas }))
);

const Section3DSkeleton: React.FC<{ dark?: boolean; label?: string }> = ({
  dark = false,
  label = 'Loading 3D visualization…',
}) => (
  <div
    className={`flex h-64 w-full items-center justify-center rounded-3xl border text-xs font-medium ${
      dark
        ? 'border-white/10 bg-[#0B2545] text-teal-200'
        : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-500'
    }`}
  >
    {label}
  </div>
);

export const HomePage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { patients } = useClinicalStore();
  const samplePatient = patients[0];
  const latestSampleLog = samplePatient?.logs[samplePatient.logs.length - 1];
  const sampleAdherence = latestSampleLog
    ? getAdherencePercent(latestSampleLog)
    : 100;
  const sampleWalkMins = latestSampleLog ? latestSampleLog.walkingMinutes : 18;
  const sampleWalkTarget = samplePatient?.walkingTargetMinutes ?? 20;
  const sampleWalkPct = Math.min(
    100,
    Math.round((sampleWalkMins / Math.max(1, sampleWalkTarget)) * 100)
  );
  const redCount = patients.filter((p) => p.ragStatus === 'red').length;

  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (sampleAdherence / 100) * ringCircumference;

  const heroRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const cardParallaxY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const floatBadgeParallaxY = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  useEffect(() => {
    const onScroll = () => {
      if (!progressBarRef.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBarRef.current.style.transform = `scaleX(${p})`;
      document.documentElement.style.setProperty('--sc-p', p.toFixed(4));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div>
      {/* Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#0F766E] via-[#2DD4BF] to-[#0B2545]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* SECTION 1: IMMERSIVE 3D HERO */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-[#081B33] via-[#0B2545] to-[#0f2f54] text-white"
      >
        <motion.div
          aria-hidden="true"
          style={prefersReduced ? undefined : { y: bgParallaxY }}
          animate={
            prefersReduced
              ? undefined
              : { scale: [1, 1.07, 1], x: [0, 14, 0], opacity: [0.85, 1, 0.85] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-28 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(23,139,131,0.32),transparent_68%)]"
        />
        <motion.div
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : { scale: [1, 1.09, 1], y: [0, -10, 0], opacity: [0.8, 1, 0.8] }
          }
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 bottom-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(230,244,241,0.14),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_100%)]"
        />

        <Container className="relative py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Editorial Copy + 2 CTAs */}
            <div className="space-y-6 lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                Hospital-Anchored Post-Op Recovery • Your Recovery. Our Responsibility.
              </motion.div>

              <TextReveal delay={0.05}>
                <h1 className="type-display text-white">
                  Recovery doesn&apos;t end at hospital discharge.
                  <span className="mt-2 block bg-gradient-to-r from-teal-300 via-mint-100 to-emerald-300 bg-clip-text text-transparent">
                    Neither should your care.
                  </span>
                </h1>
              </TextReveal>

              <TextReveal delay={0.12}>
                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  RehabGuard connects caregivers, physiotherapists and families through a
                  simple recovery platform.
                </p>
              </TextReveal>

              {/* Two Primary CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <ButtonLink
                  to="/caregiver"
                  variant="primary"
                  size="lg"
                  className="group shadow-saas-md"
                >
                  <QrCode className="h-4 w-4 transition-transform duration-150 group-hover:scale-110" />
                  Try Caregiver QR Portal
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </ButtonLink>
                <Link
                  to="/clinician"
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-teal-300/40 hover:bg-white/15 active:scale-[0.98]"
                >
                  <Stethoscope className="h-4 w-4 text-teal-300 transition-transform duration-150 group-hover:scale-110" />
                  Open Clinician Console
                </Link>
              </motion.div>

              <p className="text-xs text-slate-400">
                IEB Minor Project 2026–27 Demonstration MVP •{' '}
                <Link
                  to="/family"
                  className="font-semibold text-teal-200 underline-offset-4 hover:text-white hover:underline"
                >
                  Preview 6 PM Family Digest
                </Link>
              </p>
            </div>

            {/* 3D Floating Anatomical Knee Joint + Floating Clinical Status Card */}
            <div className="relative lg:col-span-6 lg:pl-4">
              {/* Interactive 3D Knee Stage */}
              <div className="relative mb-4 h-[290px] w-full overflow-hidden rounded-3xl border border-teal-400/20 bg-[#07182e]/70 shadow-saas-lg backdrop-blur-sm sm:h-[360px]">
                <div className="pointer-events-none absolute left-4 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-[#0B2545]/85 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  3D Knee Anatomy • Scroll to Zoom
                </div>
                <Suspense fallback={<Section3DSkeleton dark label="Loading 3D knee joint…" />}>
                  <HeroKneeCanvas containerRef={heroRef} />
                </Suspense>
              </div>

              {/* Top-Right Floating Clinical Status Card */}
              <motion.div
                style={prefersReduced ? undefined : { y: floatBadgeParallaxY }}
                initial={prefersReduced ? false : { opacity: 0, x: 18, y: -12 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EASE_PREMIUM }}
                className="relative z-20 mb-3 ml-auto hidden w-fit items-center gap-3 rounded-2xl border border-teal-400/30 bg-navy-950/90 px-4 py-2.5 text-xs text-white shadow-saas-lg backdrop-blur-xl sm:flex lg:-mt-12 lg:mb-2 lg:mr-3"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                      samplePatient?.ragStatus === 'red'
                        ? 'bg-rose-400'
                        : samplePatient?.ragStatus === 'amber'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                      samplePatient?.ragStatus === 'red'
                        ? 'bg-rose-400'
                        : samplePatient?.ragStatus === 'amber'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                </span>
                <div>
                  <p className="font-bold text-white">
                    Clinical Triage •{' '}
                    {samplePatient?.ragStatus === 'red'
                      ? 'Urgent Review'
                      : samplePatient?.ragStatus === 'amber'
                      ? 'Monitor'
                      : 'On Track'}
                  </p>
                  <p className="font-mono text-[11px] text-teal-200 tabular-nums">
                    Pain {latestSampleLog?.painScore ?? 2}/10 •{' '}
                    {latestSampleLog?.swellingLevel ?? 'mild'} swelling
                  </p>
                </div>
              </motion.div>

              {/* Main Floating Patient Recovery Dashboard */}
              <motion.div
                style={prefersReduced ? undefined : { y: cardParallaxY }}
                initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.14, ease: EASE_PREMIUM }}
                className="relative z-10"
              >
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-3xl border border-white/20 bg-white/[0.97] p-5 text-[#1E293B] shadow-saas-lg backdrop-blur-xl sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-[#64748B]">
                        Patient Recovery Dashboard • Demo
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                      {redCount} Red Alert{redCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  {samplePatient && (
                    <div className="mt-4 rounded-2xl border border-teal-200/70 bg-gradient-to-br from-mint-100/75 via-white to-slate-50 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-700">
                            {samplePatient.id} • Day {samplePatient.postOpDay} of 90
                          </p>
                          <p className="mt-0.5 text-base font-extrabold text-navy-900">
                            {samplePatient.name}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {samplePatient.surgeryType}
                          </p>
                        </div>
                        <RagBadge status={samplePatient.ragStatus} size="sm" />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                        <div className="flex items-center gap-3 sm:col-span-5">
                          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                            <svg
                              className="h-14 w-14 -rotate-90"
                              viewBox="0 0 60 60"
                              aria-hidden="true"
                            >
                              <circle
                                cx="30"
                                cy="30"
                                r={ringRadius}
                                fill="none"
                                stroke="#CBD5E1"
                                strokeWidth="5"
                                strokeOpacity="0.45"
                              />
                              <motion.circle
                                cx="30"
                                cy="30"
                                r={ringRadius}
                                fill="none"
                                stroke="#178B83"
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeDasharray={ringCircumference}
                                initial={{ strokeDashoffset: ringCircumference }}
                                animate={{ strokeDashoffset: ringDashOffset }}
                                transition={{ duration: 0.9, delay: 0.25, ease: EASE_PREMIUM }}
                              />
                            </svg>
                            <span className="absolute font-mono text-xs font-extrabold text-navy-900 tabular-nums">
                              <AnimatedCounter value={sampleAdherence} suffix="%" />
                            </span>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-navy-900">Exercises</p>
                            <p className="text-[11px] text-[#64748B]">
                              {latestSampleLog?.completedExerciseIds.length ?? 4}/
                              {latestSampleLog?.totalPrescribed ?? 4} completed
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5 sm:col-span-7">
                          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                            <span className="text-[#64748B]">Walking Goal</span>
                            <span className="font-mono font-bold text-teal-700">
                              {sampleWalkMins} / {sampleWalkTarget}m
                            </span>
                          </div>
                          <AnimatedProgressBar
                            percent={sampleWalkPct}
                            heightClassName="h-2"
                          />
                          <div className="flex items-center justify-between pt-0.5 text-[10px] text-[#64748B]">
                            <span>10-day mobility trend</span>
                            <svg
                              viewBox="0 0 80 18"
                              className="h-4 w-16"
                              aria-hidden="true"
                            >
                              <motion.path
                                d="M2 15 Q 18 13, 30 10 T 55 6 T 78 3"
                                fill="none"
                                stroke="#178B83"
                                strokeWidth="2"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1, delay: 0.3, ease: EASE_PREMIUM }}
                              />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-3.5 space-y-2">
                    {patients.slice(1, 3).map((p) => (
                      <Link
                        key={p.id}
                        to={`/f/${p.token}`}
                        className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-mint-50 hover:shadow-saas-xs"
                      >
                        <div>
                          <p className="text-xs font-bold text-navy-900 group-hover:text-teal-800">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-[#64748B] tabular-nums">
                            {p.surgeryType} • Day {p.postOpDay}
                          </p>
                        </div>
                        <RagBadge status={p.ragStatus} size="sm" />
                      </Link>
                    ))}
                  </div>
                </motion.div>
              </motion.div>

              {/* Bottom-Left Floating Digest Card */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: -16, y: 12 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.6, delay: 0.36, ease: EASE_PREMIUM }}
                className="relative z-20 mt-3 hidden w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-navy-900 shadow-saas-md sm:flex lg:-mt-5 lg:-ml-4"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold">6:00 PM Family Digest Ready</p>
                  <p className="font-mono text-[11px] text-[#64748B]">
                    Simulated WhatsApp • Bedside QR Synced
                  </p>
                </div>
              </motion.div>

              {/* Mobile Compact Status Pills */}
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:hidden">
                <div className="rounded-xl border border-white/15 bg-navy-950/80 px-3 py-2 text-[11px] text-white">
                  <p className="font-bold text-teal-200">
                    Triage:{' '}
                    {samplePatient?.ragStatus === 'red'
                      ? 'Urgent'
                      : samplePatient?.ragStatus === 'amber'
                      ? 'Monitor'
                      : 'On Track'}
                  </p>
                  <p className="font-mono text-[10px] text-slate-300">
                    Pain {latestSampleLog?.painScore ?? 2}/10
                  </p>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/95 px-3 py-2 text-[11px] text-navy-900">
                  <p className="font-bold">6 PM Digest</p>
                  <p className="font-mono text-[10px] text-[#64748B]">
                    Simulated Preview
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Scroll Indicator */}
          <div className="mt-10 flex items-center justify-center">
            <a
              href="#recovery-story"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-teal-100 transition hover:border-teal-300/40 hover:bg-white/10"
            >
              <span>Scroll to explore 3D recovery journey</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-teal-300 ${
                  prefersReduced ? '' : 'animate-bounce'
                }`}
              />
            </a>
          </div>
        </Container>
      </section>

      {/* SECTION 3: TRUST METRICS (Platform Design Targets — Clearly Identified) */}
      <section className="border-b border-slate-200/80 bg-white py-10">
        <Container>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-navy-900">
              Platform Architecture Targets
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-900">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
              Design Targets Only • MVP Prototype (Not Yet Clinically Validated)
            </span>
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                metric: '90-Day',
                title: 'Recovery Coordination Window',
                note: 'Target coordination span from orthopedic discharge through independent mobility (design target).',
              },
              {
                metric: '3 Portals',
                title: 'Connected Stakeholder Views',
                note: 'Caregiver QR, Clinician RAG Console, and Family Digest sharing one state loop (MVP scope).',
              },
              {
                metric: '0 App',
                title: 'Downloads Required for Caregivers',
                note: 'Target zero-login QR browser access designed for Indian elderly spouses & attendants.',
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <div className="flex h-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5">
                  <span className="shrink-0 rounded-xl bg-mint-100 px-3 py-2 font-mono text-lg font-extrabold text-teal-700">
                    {item.metric}
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-navy-900">{item.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {item.note}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </Container>
      </section>

      {/* SECTION 2: THE PROBLEM — 30-Day Visibility Gap + 3D Anatomical Model */}
      <div id="recovery-story">
        <Suspense fallback={<Section3DSkeleton label="Loading 3D anatomical problem showcase…" />}>
          <ProblemSection3D />
        </Suspense>
      </div>

      {/* SECTION 3: SURGERY TO RECOVERY — Pinned 3D Knee Replacement Sequence */}
      <Suspense fallback={<Section3DSkeleton dark label="Loading 3D surgical reconstruction…" />}>
        <SurgeryToRecoverySection />
      </Suspense>

      {/* SECTION 4: PHYSIOTHERAPY — Rigged 3D Lower Limb & ROM Indicator */}
      <Suspense fallback={<Section3DSkeleton label="Loading 3D physiotherapy leg model…" />}>
        <PhysiotherapySection3D />
      </Suspense>

      {/* SECTION 5: CLINICAL MONITORING — Floating 3D Clinical Dashboard */}
      <Suspense fallback={<Section3DSkeleton dark label="Loading 3D clinical dashboard…" />}>
        <ClinicalMonitoring3DSection
          adherencePct={sampleAdherence}
          walkMinutes={sampleWalkMins}
          walkTarget={sampleWalkTarget}
          redAlerts={redCount}
          patientName={samplePatient?.name ?? 'Ramesh Kulkarni'}
          postOpDay={samplePatient?.postOpDay ?? 18}
        />
      </Suspense>

      {/* SECTION 5: SOLUTION — Three-Portal Architecture */}
      <section className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <RevealSection className="space-y-5 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 type-eyebrow">
                <Layers className="h-4 w-4" />
                Section 5 • The RehabGuard Solution
              </span>
              <h2 className="type-h1 text-navy-900">
                Hospital-Anchored Three-Portal Architecture
              </h2>
              <p className="type-body text-[#64748B]">
                RehabGuard anchors coordination at hospital discharge using a single
                QR packet—giving each person around the patient an interface built
                exclusively for their role.
              </p>
              <div className="space-y-3 pt-1">
                {[
                  {
                    title: '1. Bedside Caregiver Layer',
                    desc: 'Zero-login QR form tailored for quick daily exercises, walking minutes, pain, and swelling checks.',
                  },
                  {
                    title: '2. Clinical Triage Layer',
                    desc: 'Red/Amber/Green rule engine flags complications early and coordinates physiotherapist follow-ups.',
                  },
                  {
                    title: '3. Family Reassurance Layer',
                    desc: 'Translates daily logs into recovery charts, phased milestones, and a simulated 6:00 PM WhatsApp summary.',
                  },
                ].map((layer) => (
                  <div
                    key={layer.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <div>
                      <p className="text-sm font-bold text-navy-900">{layer.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                        {layer.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </RevealSection>

            <RevealSection delay={0.1} className="lg:col-span-6">
              {samplePatient && <QrCard patient={samplePatient} />}
            </RevealSection>
          </div>
        </Container>
      </section>

      {/* SECTION 6: HOW IT WORKS — Caregiver -> Clinician -> Family Animated Flow */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-16 sm:py-20">
        <Container>
          <RevealSection className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="type-eyebrow">Section 6 • How It Works</span>
              <h2 className="type-h1 mt-1 text-navy-900">
                Caregiver → Clinician → Family Flow
              </h2>
            </div>
            <ButtonLink to="/how-it-works" variant="secondary" className="group">
              Try Interactive RAG Simulator
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </ButtonLink>
          </RevealSection>

          <PortalFlowSection />
        </Container>
      </section>

      {/* SECTION 7: FEATURES — Premium Bento Grid */}
      <section className="py-16 sm:py-20">
        <Container>
          <RevealSection className="mb-10">
            <span className="inline-flex items-center gap-1.5 type-eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              Section 7 • Platform Features
            </span>
            <h2 className="type-h1 mt-1 text-navy-900">
              Engineered for Clinical Precision &amp; Home Simplicity
            </h2>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-6">
            <StaggerItem className="md:col-span-2">
              <Card variant="mint" interactive padding="md" className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-saas-xs">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy-900">
                    Bilingual Caregiver QR
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                    Switch seamlessly between English and हिंदी labels with one-tap
                    exercise completion and instant pre-submit RAG previews.
                  </p>
                </div>
                <Link
                  to="/caregiver"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
                >
                  Open Caregiver Portal <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            </StaggerItem>

            <StaggerItem className="md:col-span-4">
              <Card interactive padding="md" className="flex h-full flex-col justify-between">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="max-w-md">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-900">
                      <Activity className="h-3.5 w-3.5 text-teal-600" />
                      Deterministic RAG Engine
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-navy-900">
                      Automatic Red / Amber / Green Clinical Triage
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                      Clinicians sort cohorts by risk, resolve alerts with clinical
                      notes, schedule PT follow-ups, and edit exercise prescriptions
                      live.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <RagBadge status="red" size="sm" />
                    <RagBadge status="amber" size="sm" />
                    <RagBadge status="green" size="sm" />
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-[11px] text-[#64748B]">
                  <div>
                    <strong className="block text-rose-700">Red Trigger</strong>
                    Pain ≥ 7 or red flag
                  </div>
                  <div>
                    <strong className="block text-amber-700">Amber Trigger</strong>
                    Pain 4–6 or adh &lt; 60%
                  </div>
                  <div>
                    <strong className="block text-emerald-700">Green Status</strong>
                    On track for milestone
                  </div>
                </div>
              </Card>
            </StaggerItem>

            <StaggerItem className="md:col-span-3">
              <Card interactive padding="md" className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy-900">
                    6:00 PM Family Digest &amp; Timeline
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                    Interactive 90-day phased milestones, Recharts mobility trends,
                    and a simulated 6:00 PM WhatsApp summary for remote families.
                  </p>
                </div>
                <Link
                  to="/family"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
                >
                  Preview 6 PM Digest <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            </StaggerItem>

            <StaggerItem className="md:col-span-3">
              <Card variant="navy" interactive padding="md" className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Zero-EMR Hospital B2B2C Rollout
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Launch a 30-day orthopedic ward pilot using standalone discharge QR
                    packets—no hospital IT integration required to start.
                  </p>
                </div>
                <Link
                  to="/partnerships"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 hover:text-teal-200"
                >
                  Explore Hospital Pilot <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            </StaggerItem>
          </StaggerGrid>
        </Container>
      </section>

      {/* SECTION 8: PRODUCT PREVIEW — Sample Screens of All 3 Portals */}
      <ProductPreviewSection />

      {/* SECTION 9: PRICING — Recovery Bundle & Continuity Plan */}
      <section className="py-16 sm:py-20">
        <Container>
          <RevealSection className="mx-auto max-w-3xl text-center">
            <span className="type-eyebrow">Section 9 • Pricing &amp; Distribution</span>
            <h2 className="type-h1 mt-2 text-navy-900">
              Simple B2B2C Pricing for Hospitals &amp; Families
            </h2>
            <p className="type-body mt-3 text-[#64748B]">
              Distributed at hospital discharge with a single 90-day bundle and an
              optional monthly continuity subscription beyond Day 90.
            </p>
          </RevealSection>

          <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mx-auto lg:max-w-4xl">
            <StaggerItem className="flex">
              <Card
                variant="mint"
                interactive
                padding="lg"
                className="flex w-full flex-col justify-between border-2 border-teal-500"
              >
                <div>
                  <span className="inline-flex rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                    Core Discharge Package
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-navy-900">
                    90-Day Recovery Bundle
                  </h3>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                    <AnimatedCounter value={4000} prefix="₹" formatIndian />{' '}
                    <span className="text-xs font-normal text-[#64748B]">
                      avg. / 90 days
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                    {[
                      'Bedside QR Caregiver Portal (no login)',
                      'Clinician Red/Amber/Green Triage Console',
                      'Physiotherapist follow-up & exercise updates',
                      'Daily Family Portal & 6 PM Digest Preview',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ButtonLink to="/pricing" variant="primary" fullWidth className="mt-7">
                  View Bundle Details &amp; ROI Calculator
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </Card>
            </StaggerItem>

            <StaggerItem className="flex">
              <Card interactive padding="lg" className="flex w-full flex-col justify-between">
                <div>
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-900">
                    Post-Day 90 Retention
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-navy-900">
                    Continuity Plan
                  </h3>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                    ₹<AnimatedCounter value={499} />–<AnimatedCounter value={999} />
                    <span className="text-xs font-normal text-[#64748B]">
                      / month
                    </span>
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                    {[
                      'Phase 3+ joint strength & balance routines',
                      'Monthly physiotherapist tele-rehab check-ins',
                      'Longitudinal walking & pain trend reports',
                      'Ongoing family digest visibility',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ButtonLink to="/partnerships" variant="secondary" fullWidth className="mt-7">
                  Explore Hospital B2B2C Distribution
                </ButtonLink>
              </Card>
            </StaggerItem>
          </StaggerGrid>
        </Container>
      </section>

      {/* SECTION 6: HOME RECOVERY — 3D Recovering Patient Walk */}
      <Suspense fallback={<Section3DSkeleton label="Loading 3D home recovery scene…" />}>
        <HomeRecoverySection3D />
      </Suspense>

      {/* SECTION 10: FINAL CTA */}
      <section className="pb-16 pt-10 sm:pb-20">
        <Container>
          <RevealSection>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081B33] via-[#0B2545] to-[#0F766E] px-6 py-14 text-center text-white shadow-saas-lg sm:px-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-65"
              >
                <Suspense fallback={null}>
                  <FinalCtaCanvas />
                </Suspense>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.22),transparent_55%)]"
              />
              <div className="relative mx-auto max-w-2xl space-y-5">
                <span className="inline-flex items-center rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold text-teal-200">
                  Your Recovery. Our Responsibility.
                </span>
                <h2 className="type-h1 text-white">
                  Make every recovery day count.
                </h2>
                <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                  Test the connected Caregiver QR check-in, Clinician RAG triage, and
                  Family 6:00 PM digest in this interactive IEB Minor Project MVP.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <ButtonLink to="/caregiver" variant="primary" size="lg">
                    Get Started — Caregiver QR
                    <ArrowRight className="h-4 w-4" />
                  </ButtonLink>
                  <Link
                    to="/partnerships"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Request Hospital Pilot
                  </Link>
                </div>
              </div>
            </div>
          </RevealSection>
        </Container>
      </section>
    </div>
  );
};
