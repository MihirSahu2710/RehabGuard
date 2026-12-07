import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Building2,
  Clock,
  MessageCircle,
  QrCode,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { getAdherencePercent } from '../lib/ragEngine';
import { RagBadge } from '../components/shared/RagBadge';
import { QrCard } from '../components/shared/QrCard';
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

export const HomePage: React.FC = () => {
  const { patients } = useClinicalStore();
  const samplePatient = patients[0];
  const latestSampleLog = samplePatient?.logs[samplePatient.logs.length - 1];
  const sampleAdherence = latestSampleLog ? getAdherencePercent(latestSampleLog) : 100;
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
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const cardParallaxY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const floatBadgeParallaxY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  return (
    <div>
      {/* Award-Winning SaaS Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white"
      >
        {/* Subtle Animated Mesh Gradients */}
        <motion.div
          aria-hidden="true"
          style={{ y: bgParallaxY }}
          animate={{
            opacity: [0.45, 0.78, 0.45],
            scale: [1, 1.07, 1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-28 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(23,139,131,0.34),transparent_65%)] blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: [0.22, 0.4, 0.22],
            x: [0, 20, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 bottom-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(230,244,241,0.16),transparent_70%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_100%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Editorial Left Column */}
            <div className="space-y-6 lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                Hospital-Anchored Post-Op Coordination • Days 30–90
              </motion.div>

              <TextReveal delay={0.05}>
                <h1 className="text-4xl font-extrabold tracking-[-0.035em] text-white sm:text-5xl lg:text-[60px] lg:leading-[1.04]">
                  Your Recovery.
                  <span className="mt-1 block bg-gradient-to-r from-teal-300 via-mint-100 to-emerald-300 bg-clip-text text-transparent">
                    Our Responsibility.
                  </span>
                </h1>
              </TextReveal>

              <TextReveal delay={0.12}>
                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  RehabGuard bridges the critical{' '}
                  <strong className="font-semibold text-white">30–90 day gap</strong>{' '}
                  between orthopedic hospital discharge and independent home
                  mobility—uniting caregivers, clinicians, and families in one calm
                  workspace.
                </p>
              </TextReveal>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: EASE_PREMIUM }}
                className="space-y-3.5 pt-1"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/caregiver"
                    className="btn-primary group relative overflow-hidden px-6 py-3.5 text-sm shadow-saas-md"
                  >
                    <QrCode className="h-4 w-4 transition-transform duration-150 group-hover:scale-110" />
                    Try Caregiver QR Portal
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/clinician"
                    className="group inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-teal-300/40 hover:bg-white/15 active:scale-[0.98]"
                  >
                    <Stethoscope className="h-4 w-4 text-teal-300 transition-transform duration-150 group-hover:scale-110" />
                    Open Clinician Console
                  </Link>
                </div>

                <div>
                  <Link
                    to="/family"
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-teal-200 transition hover:text-white"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Preview 6:00 PM Family Digest
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.28 }}
                className="grid grid-cols-3 gap-6 border-t border-white/10 pt-6 sm:max-w-lg tabular-nums"
              >
                <div>
                  <p className="font-mono text-2xl font-extrabold text-teal-300">
                    30–<AnimatedCounter value={90} suffix="d" />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Post-op gap bridged</p>
                </div>
                <div className="border-l border-white/10 pl-4">
                  <p className="font-mono text-2xl font-extrabold text-white">0 Login</p>
                  <p className="mt-0.5 text-xs text-slate-400">QR caregiver check-in</p>
                </div>
                <div className="border-l border-white/10 pl-4">
                  <p className="font-mono text-2xl font-extrabold text-emerald-300">
                    <AnimatedCounter value={4000} prefix="₹" formatIndian />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">90-day bundle avg.</p>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Floating Patient Recovery Dashboard + Clinical Status Cards */}
            <div className="relative lg:col-span-6 lg:pl-4">
              {/* Floating Clinical Status Card 1 (Top-Right) */}
              <motion.div
                style={{ y: floatBadgeParallaxY }}
                initial={{ opacity: 0, x: 18, y: -12 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EASE_PREMIUM }}
                className="relative z-20 mb-3 ml-auto hidden w-fit items-center gap-3 rounded-2xl border border-teal-400/30 bg-navy-950/90 px-4 py-2.5 text-xs text-white shadow-saas-lg backdrop-blur-xl sm:flex lg:-mb-5 lg:mr-3"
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
                style={{ y: cardParallaxY }}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.14, ease: EASE_PREMIUM }}
                className="relative z-10"
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-3xl border border-white/20 bg-white/[0.97] p-5 text-slate-900 shadow-saas-lg backdrop-blur-xl sm:p-6"
                >
                  {/* Window Top Bar */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        Patient Recovery Dashboard • Demo
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-700 tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                      {redCount} Red Alert{redCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Active Patient Spotlight with Animated Progress Indicators */}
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
                          <p className="text-xs text-slate-600">
                            {samplePatient.surgeryType}
                          </p>
                        </div>
                        <RagBadge status={samplePatient.ragStatus} size="sm" />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                        {/* Circular SVG Adherence Progress Ring */}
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
                            <p className="text-[11px] text-slate-500">
                              {latestSampleLog?.completedExerciseIds.length ?? 4}/
                              {latestSampleLog?.totalPrescribed ?? 4} completed
                            </p>
                          </div>
                        </div>

                        {/* Animated Walking Goal Bar + Trend Sparkline */}
                        <div className="space-y-1.5 sm:col-span-7">
                          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                            <span className="text-slate-600">Walking Goal</span>
                            <span className="font-mono font-bold text-teal-700">
                              {sampleWalkMins} / {sampleWalkTarget}m
                            </span>
                          </div>
                          <AnimatedProgressBar
                            percent={sampleWalkPct}
                            heightClassName="h-2"
                          />
                          <div className="flex items-center justify-between pt-0.5 text-[10px] text-slate-500">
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

                  {/* Compact Live Cohort Preview */}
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
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {p.surgeryType} • Day {p.postOpDay}
                          </p>
                        </div>
                        <RagBadge status={p.ragStatus} size="sm" />
                      </Link>
                    ))}
                  </div>
                </motion.div>
              </motion.div>

              {/* Floating Clinical Status Card 2 (Bottom-Left) */}
              <motion.div
                initial={{ opacity: 0, x: -16, y: 12 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.6, delay: 0.36, ease: EASE_PREMIUM }}
                className="relative z-20 mt-3 hidden w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-navy-900 shadow-saas-md sm:flex lg:-mt-5 lg:-ml-4"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-bold">6:00 PM Family Digest Ready</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    Simulated WhatsApp • Bedside QR Synced
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* The 30-90 Day Recovery Gap (Staggered Scroll Reveal) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealSection className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
            The Clinical Problem
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Why Days 30–90 Decide Orthopedic Outcomes
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            After joint replacement or fracture surgery, hospitals discharge patients by
            Day 4—leaving elderly patients and families navigating 12 weeks of home
            rehab without structured clinical visibility.
          </p>
        </RevealSection>

        <StaggerGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Clock,
              title: 'Unmonitored Home Window',
              desc: 'Missed exercises, hidden swelling, or calf tightness between OPD visits often escalate into joint stiffness or avoidable readmissions.',
            },
            {
              icon: QrCode,
              title: 'Caregiver Friction',
              desc: 'Home attendants and elderly spouses rarely adopt password-heavy patient apps. One bedside QR scan removes the barrier completely.',
            },
            {
              icon: Users,
              title: 'Anxious Remote Families',
              desc: 'Working children in other cities rely on fragmented phone calls instead of clear daily recovery metrics from the care team.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <div className="card-surface card-hover group h-full p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-100 text-teal-700 ring-1 ring-inset ring-teal-200/70 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Three Portals Connected Flow Section */}
      <section className="border-y border-slate-200/80 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Three Connected Portals
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-navy-900">
                Built for Every Person Around the Patient
              </h2>
            </div>
            <Link to="/how-it-works" className="btn-secondary group">
              Explore Clinical Workflow
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </RevealSection>

          <PortalFlowSection />
        </div>
      </section>

      {/* Bento Feature Grid (Apple / Linear Style) */}
      <section className="mx-auto max-w-7xl px-4 pt-20 pb-8 sm:px-6 lg:px-8">
        <RevealSection className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Sparkles className="h-3.5 w-3.5" />
              Platform Architecture
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-900">
              Engineered for Clinical Trust &amp; Everyday Simplicity
            </h2>
          </div>
        </RevealSection>

        <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* Bento Card 1 (2 cols) */}
          <StaggerItem className="md:col-span-2">
            <div className="card-surface card-hover flex h-full flex-col justify-between bg-gradient-to-br from-mint-100/80 via-white to-white p-6">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-saas-xs">
                  <QrCode className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy-900">
                  Zero-Login Discharge QR
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  No app install or password recovery. Caregivers scan once to log
                  exercises, walking minutes, and pain in under 60 seconds.
                </p>
              </div>
              <Link
                to="/caregiver"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                Simulate QR Scan <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </StaggerItem>

          {/* Bento Card 2 (4 cols wide) */}
          <StaggerItem className="md:col-span-4">
            <div className="card-surface card-hover flex h-full flex-col justify-between p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="max-w-md">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-900">
                    <Activity className="h-3.5 w-3.5 text-teal-600" />
                    Deterministic RAG Engine
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-navy-900">
                    Automatic Red / Amber / Green Clinical Triage
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Transparent thresholds surface high pain (≥7/10), severe swelling,
                    or DVT warning signs immediately so orthopedic teams intervene early.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <RagBadge status="red" size="sm" />
                  <RagBadge status="amber" size="sm" />
                  <RagBadge status="green" size="sm" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-[11px] text-slate-600">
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
            </div>
          </StaggerItem>

          {/* Bento Card 3 (3 cols) */}
          <StaggerItem className="md:col-span-3">
            <div className="card-surface card-hover flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy-900">
                  6:00 PM Family Digest Preview
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Keeps working sons, daughters, and remote family members updated with
                  a calm, structured daily summary—simulated cleanly in our Family Portal.
                </p>
              </div>
              <Link
                to="/family"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
              >
                Preview 6 PM Digest <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </StaggerItem>

          {/* Bento Card 4 (3 cols, Dark Navy accent) */}
          <StaggerItem className="md:col-span-3">
            <div className="card-surface card-hover flex h-full flex-col justify-between bg-navy-900 p-6 text-white">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  Zero-EMR Hospital B2B2C Rollout
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Launch a 30-day orthopedic ward pilot in 48 hours with co-branded
                  discharge QR cards—no hospital IT integration required.
                </p>
              </div>
              <Link
                to="/partnerships"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 hover:text-teal-200"
              >
                Explore Hospital Pilot <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </section>

      {/* Demo QR & Business Model Snapshot */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <RevealSection className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Building2 className="h-4 w-4" />
              Hospital B2B2C Business Model
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900">
              Priced for Indian Hospitals &amp; Families
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Hospitals distribute RehabGuard at orthopedic discharge as a turn-key
              recovery bundle—improving surgical outcomes while unlocking recurring
              post-op continuity revenue.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="card-surface card-hover border-teal-200/80 bg-mint-100/70 p-5">
                <p className="text-xs font-bold uppercase text-teal-800">
                  90-Day Recovery Bundle
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={4000} prefix="₹" formatIndian />{' '}
                  <span className="text-xs font-normal text-slate-500">avg.</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Covers full 90-day coordination, QR kit, clinician triage &amp; family
                  digests.
                </p>
              </div>
              <div className="card-surface card-hover p-5">
                <p className="text-xs font-bold uppercase text-navy-700">
                  Continuity Subscription
                </p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold text-navy-900 tabular-nums">
                  ₹<AnimatedCounter value={499} />–<AnimatedCounter value={999} />
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Optional post-Day 90 strength tracking &amp; monthly physio check-ins.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/pricing" className="btn-primary group">
                See Full Pricing
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
              <Link to="/partnerships" className="btn-secondary">
                Hospital Partnerships
              </Link>
            </div>
          </RevealSection>

          <RevealSection delay={0.1} className="lg:col-span-6">
            {samplePatient && <QrCard patient={samplePatient} />}
          </RevealSection>
        </div>
      </section>
    </div>
  );
};
