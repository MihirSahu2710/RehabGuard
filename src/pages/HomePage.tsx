import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Building2,
  CheckCircle2,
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
const CareNetworkSection3D = lazy(() =>
  import('../components/3d/Rehab3DSections').then((m) => ({
    default: m.CareNetworkSection3D,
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
  label = 'Loading 3D scene…',
}) => (
  <div
    className={`flex h-72 w-full items-center justify-center text-xs font-medium ${
      dark ? 'bg-[#081B33] text-teal-200' : 'bg-[#F8FAFC] text-slate-500'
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
  const sampleAdherence = latestSampleLog ? getAdherencePercent(latestSampleLog) : 100;
  const sampleWalkMins = latestSampleLog ? latestSampleLog.walkingMinutes : 18;
  const sampleWalkTarget = samplePatient?.walkingTargetMinutes ?? 20;
  const redCount = patients.filter((p) => p.ragStatus === 'red').length;

  const heroRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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

      {/* ====================================================================
       * IMMERSIVE FULL-SCREEN WEBGL HERO
       * ==================================================================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[92vh] items-center overflow-hidden bg-gradient-to-br from-[#061529] via-[#0B2545] to-[#0d2e4d] text-white"
      >
        {/* Subtle Clinical Grid & Radial Depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_44%,rgba(15,118,110,0.28),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_95%)]"
        />

        {/* Desktop Full-Viewport WebGL Stage positioned behind/right of typography */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Editorial Oversized Copy + CTAs */}
            <div className="relative z-20 space-y-6 lg:col-span-6">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-[#0F766E]/20 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide text-teal-200 backdrop-blur-md"
              >
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                RehabGuard 2.0 • Hospital-Anchored Orthopedic Recovery
              </motion.div>

              <TextReveal delay={0.05}>
                <h1 className="type-hero-2 text-white">
                  Recovery doesn&apos;t end at{' '}
                  <span className="bg-gradient-to-r from-teal-300 via-[#F0FDFA] to-emerald-300 bg-clip-text text-transparent">
                    discharge.
                  </span>
                </h1>
              </TextReveal>

              <TextReveal delay={0.14}>
                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Connecting hospitals, clinicians and families throughout the journey
                  from surgery to independent mobility.
                </p>
              </TextReveal>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <a
                  href="#story-start"
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white shadow-saas-md transition hover:bg-teal-700 active:scale-[0.98]"
                >
                  Explore the Journey
                  <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </a>
                <Link
                  to="/how-it-works"
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-teal-300/40 hover:bg-white/15"
                >
                  Discover RehabGuard
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>

              {/* Direct Portal Quick-Access Bar (preserves immediate portal launch) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
                <Link
                  to="/caregiver"
                  className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition hover:text-white"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Caregiver QR Portal
                </Link>
                <Link
                  to="/clinician"
                  className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition hover:text-white"
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  Clinician Console ({redCount} Red)
                </Link>
                <Link
                  to="/family"
                  className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  6 PM Family Digest
                </Link>
              </div>
            </div>

            {/* Central Floating 3D Anatomical Knee Stage */}
            <div className="relative lg:col-span-6">
              <div className="glass-panel-dark relative h-[360px] w-full overflow-hidden rounded-3xl sm:h-[480px] lg:h-[560px]">
                <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-[#061529]/80 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  Interactive 3D Anatomy • Move Cursor &amp; Scroll
                </div>
                <Suspense fallback={<Section3DSkeleton dark label="Loading 3D knee anatomy…" />}>
                  <HeroKneeCanvas containerRef={heroRef} />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * CONTINUOUS 3D SCROLL STORY (SCENES 01 -> 06)
       * ==================================================================== */}
      <Suspense fallback={<Section3DSkeleton dark label="Loading Scene 01…" />}>
        <ProblemSection3D />
      </Suspense>

      <Suspense fallback={<Section3DSkeleton dark label="Loading Scene 02…" />}>
        <SurgeryToRecoverySection />
      </Suspense>

      <Suspense fallback={<Section3DSkeleton label="Loading Scene 03…" />}>
        <PhysiotherapySection3D />
      </Suspense>

      <Suspense fallback={<Section3DSkeleton dark label="Loading Scene 04…" />}>
        <CareNetworkSection3D />
      </Suspense>

      <Suspense fallback={<Section3DSkeleton dark label="Loading Scene 05…" />}>
        <ClinicalMonitoring3DSection
          adherencePct={sampleAdherence}
          walkMinutes={sampleWalkMins}
          walkTarget={sampleWalkTarget}
          redAlerts={redCount}
          patientName={samplePatient?.name ?? 'Ramesh Kulkarni'}
          postOpDay={samplePatient?.postOpDay ?? 18}
        />
      </Suspense>

      <Suspense fallback={<Section3DSkeleton label="Loading Scene 06…" />}>
        <HomeRecoverySection3D />
      </Suspense>

      {/* ====================================================================
       * ELEVATED PLATFORM ARCHITECTURE, PORTALS, PREVIEW & PRICING
       * ==================================================================== */}

      {/* Editorial Trust Metrics Strip (no repetitive card grids) */}
      <section
        id="platform-architecture"
        className="border-y border-[#E2E8F0] bg-white py-12"
      >
        <Container>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0B2545]">
              Platform Architecture Targets
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-900">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-700" />
              Design Targets Only • MVP Prototype (Not Yet Clinically Validated)
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] md:grid-cols-3 md:divide-x md:divide-y-0">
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
              <div key={item.title} className="py-6 md:px-8 first:md:pl-0 last:md:pr-0">
                <span className="font-mono text-3xl font-extrabold tracking-tight text-[#0F766E]">
                  {item.metric}
                </span>
                <h2 className="mt-2 text-base font-bold text-[#0B2545]">{item.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.note}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Hospital-Anchored Three-Portal Architecture + Interactive QR Card */}
      <section className="bg-[#F8FAFC] py-16 sm:py-24">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <RevealSection className="space-y-6 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 type-eyebrow">
                <Layers className="h-4 w-4" />
                Hospital-Anchored Architecture
              </span>
              <h2 className="type-editorial text-[#0B2545]">
                One Discharge QR. Three Purpose-Built Portals.
              </h2>
              <p className="type-body text-slate-600">
                RehabGuard anchors coordination at hospital discharge using a single
                QR packet—giving each person around the patient an interface built
                exclusively for their role.
              </p>
              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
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
                  <div key={layer.title} className="flex items-start gap-3 py-4">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                    <div>
                      <p className="text-sm font-bold text-[#0B2545]">{layer.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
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

      {/* Caregiver -> Clinician -> Family Animated Flow */}
      <section className="border-t border-[#E2E8F0] bg-white py-16 sm:py-24">
        <Container>
          <RevealSection className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="type-eyebrow">Closed-Loop Workflow</span>
              <h2 className="type-editorial mt-1 text-[#0B2545]">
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

      {/* Engineered Platform Features */}
      <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24">
        <Container>
          <RevealSection className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 type-eyebrow">
                <Sparkles className="h-3.5 w-3.5" />
                Platform Capabilities
              </span>
              <h2 className="type-editorial mt-1 text-[#0B2545]">
                Engineered for Clinical Precision &amp; Home Simplicity
              </h2>
            </div>
          </RevealSection>

          <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-6">
            <StaggerItem className="md:col-span-2">
              <Card variant="mint" interactive padding="md" className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-saas-xs">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0B2545]">
                    Bilingual Caregiver QR
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Switch seamlessly between English and हिंदी labels with one-tap
                    exercise completion and instant pre-submit RAG previews.
                  </p>
                </div>
                <Link
                  to="/caregiver"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:text-teal-800"
                >
                  Open Caregiver Portal <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            </StaggerItem>

            <StaggerItem className="md:col-span-4">
              <Card interactive padding="md" className="flex h-full flex-col justify-between">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="max-w-md">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-[#0B2545]">
                      <Activity className="h-3.5 w-3.5 text-[#0F766E]" />
                      Deterministic RAG Engine
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-[#0B2545]">
                      Automatic Red / Amber / Green Clinical Triage
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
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
                <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11px] text-slate-600">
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
                  <h3 className="mt-4 text-lg font-bold text-[#0B2545]">
                    6:00 PM Family Digest &amp; Timeline
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Interactive 90-day phased milestones, Recharts mobility trends,
                    and a simulated 6:00 PM WhatsApp summary for remote families.
                  </p>
                </div>
                <Link
                  to="/family"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:text-teal-800"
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

      {/* Interactive Product Preview */}
      <ProductPreviewSection />

      {/* Pricing & Distribution */}
      <section className="bg-[#F8FAFC] py-16 sm:py-24">
        <Container>
          <RevealSection className="mx-auto max-w-3xl text-center">
            <span className="type-eyebrow">Pricing &amp; Distribution</span>
            <h2 className="type-editorial mt-2 text-[#0B2545]">
              Simple B2B2C Pricing for Hospitals &amp; Families
            </h2>
            <p className="type-body mt-3 text-slate-600">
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
                className="flex w-full flex-col justify-between border-2 border-[#0F766E]"
              >
                <div>
                  <span className="inline-flex rounded-full bg-[#0F766E] px-3 py-1 text-xs font-bold text-white">
                    Core Discharge Package
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#0B2545]">
                    90-Day Recovery Bundle
                  </h3>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    <AnimatedCounter value={4000} prefix="₹" formatIndian />{' '}
                    <span className="text-xs font-normal text-slate-600">avg. / 90 days</span>
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                    {[
                      'Bedside QR Caregiver Portal (no login)',
                      'Clinician Red/Amber/Green Triage Console',
                      'Physiotherapist follow-up & exercise updates',
                      'Daily Family Portal & 6 PM Digest Preview',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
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
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#0B2545]">
                    Post-Day 90 Retention
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#0B2545]">
                    Continuity Plan
                  </h3>
                  <p className="mt-2 font-mono text-3xl font-extrabold text-[#0B2545] tabular-nums">
                    ₹<AnimatedCounter value={499} />–<AnimatedCounter value={999} />
                    <span className="text-xs font-normal text-slate-600">/ month</span>
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#1E293B]">
                    {[
                      'Phase 3+ joint strength & balance routines',
                      'Monthly physiotherapist tele-rehab check-ins',
                      'Longitudinal walking & pain trend reports',
                      'Ongoing family digest visibility',
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />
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

      {/* ====================================================================
       * SCENE 07 — FINAL EXPERIENCE ("Every step forward matters.")
       * ==================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061529] via-[#0B2545] to-[#0F766E] py-24 text-center text-white sm:py-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70">
          <Suspense fallback={null}>
            <FinalCtaCanvas />
          </Suspense>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.16),transparent_60%)]"
        />
        <Container className="relative z-10">
          <RevealSection className="mx-auto max-w-3xl space-y-6">
            <span className="inline-flex items-center rounded-full border border-teal-400/30 bg-teal-500/15 px-4 py-1.5 font-mono text-xs font-semibold text-teal-200 backdrop-blur-md">
              Scene 07 • Your Recovery. Our Responsibility.
            </span>
            <h2 className="type-hero-2 text-white">Every step forward matters.</h2>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              RehabGuard helps make post-operative recovery more connected, coordinated
              and reassuring.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <ButtonLink to="/caregiver" variant="primary" size="lg">
                Launch Caregiver QR Portal
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <Link
                to="/clinician"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                Open Clinician Console
              </Link>
              <Link
                to="/partnerships"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-teal-300/30 bg-[#0F766E]/30 px-6 py-3 text-sm font-semibold text-teal-100 backdrop-blur-md transition hover:bg-[#0F766E]/50"
              >
                Hospital Pilot
              </Link>
            </div>
          </RevealSection>
        </Container>
      </section>
    </div>
  );
};
