import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  CheckCircle2,
  Clock,
  Footprints,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { SceneViewport, useDeviceProfile } from './SceneShell';
import { KneeJointScene } from './KneeJointModel';
import { PhysiotherapyLegScene } from './PhysiotherapyLegScene';
import { ClinicalDashboard3D } from './ClinicalDashboard3D';
import { PatientRecoveryScene } from './PatientRecoveryScene';
import { FinalCtaBackdrop } from './FinalCtaBackdrop';

gsap.registerPlugin(ScrollTrigger);

/** Attach GSAP ScrollTrigger entrance reveals and subtle depth parallax within a section */
function attachSectionMotion(el: HTMLElement) {
  const reveals = el.querySelectorAll('[data-rg-reveal]');
  if (reveals.length > 0) {
    gsap.fromTo(
      reveals,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 84%', once: true },
      }
    );
  }
  const parallax = el.querySelectorAll('[data-rg-parallax]');
  if (parallax.length > 0) {
    gsap.fromTo(
      parallax,
      { y: 14 },
      {
        y: -14,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      }
    );
  }
}

/* --------------------------------------------------------------------------
 * Static Accessible Fallbacks (for reduced-motion, no-WebGL, or lazy pre-mount)
 * -------------------------------------------------------------------------- */
const StaticMedicalFallback: React.FC<{
  title: string;
  subtitle: string;
  dark?: boolean;
}> = ({ title, subtitle, dark = false }) => (
  <div
    className={`flex h-full w-full flex-col items-center justify-center rounded-2xl border p-6 text-center ${
      dark
        ? 'border-teal-400/20 bg-[#0B2545]/80 text-white'
        : 'border-[#E2E8F0] bg-[#F0FDFA]/70 text-[#0B2545]'
    }`}
  >
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
        dark ? 'bg-teal-500/20 text-teal-300' : 'bg-[#0F766E]/10 text-[#0F766E]'
      }`}
    >
      <Activity className="h-6 w-6" />
    </div>
    <p className="mt-3 text-sm font-bold">{title}</p>
    <p className={`mt-1 max-w-xs text-xs ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
      {subtitle}
    </p>
  </div>
);

/* --------------------------------------------------------------------------
 * SECTION 1: HERO 3D KNEE STAGE (Camera zooms smoothly on scroll)
 * -------------------------------------------------------------------------- */
export const HeroKneeCanvas: React.FC<{
  containerRef: React.RefObject<HTMLElement>;
}> = ({ containerRef }) => {
  const { isMobile, reducedMotion } = useDeviceProfile();
  const progressRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [containerRef, reducedMotion]);

  return (
    <SceneViewport
      eager
      ariaLabel="Interactive 3D anatomical human knee joint visualization"
      cameraPosition={[0, 0.18, 4.25]}
      fov={isMobile ? 42 : 36}
      fallback={
        <StaticMedicalFallback
          dark
          title="3D Anatomical Knee Joint"
          subtitle="Interactive clinical knee model with femur, tibia, patella, cartilage, and ligaments."
        />
      }
    >
      <KneeJointScene
        mode="hero"
        progressRef={progressRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </SceneViewport>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 2: THE PROBLEM (Post-Op 30-Day Gap + Anatomical Knee)
 * -------------------------------------------------------------------------- */
export const ProblemSection3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      attachSectionMotion(el);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(2, Math.floor(self.progress * 3));
          setPhaseIdx((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  const milestones = [
    {
      day: 'Day 3–4',
      label: 'Hospital Discharge',
      detail: 'Structured surgical team handoff ends; patient transitions home.',
    },
    {
      day: 'Days 5–21',
      label: 'Silent Inflammation Window',
      detail: 'Swelling, stiffness, or missed PT exercises escalate without daily check-ins.',
    },
    {
      day: 'Days 22–30+',
      label: 'Coordinated Recovery Bridge',
      detail: 'RehabGuard turns daily bedside logs into early clinician triage.',
    },
  ];

  const cards = [
    {
      icon: Clock,
      title: 'Unmonitored First 30 Days',
      desc: 'Rising pain, calf tightness, or wound redness between follow-ups often escalate silently before the surgeon sees the patient.',
    },
    {
      icon: QrCode,
      title: 'Caregiver App Fatigue',
      desc: 'Elderly spouses and home attendants rarely adopt login-heavy apps, leaving daily exercise adherence unrecorded.',
    },
    {
      icon: Users,
      title: 'Anxious Remote Families',
      desc: 'Adult children in other cities rely on fragmented phone calls instead of clear, structured daily recovery progress.',
    },
  ];

  return (
    <section ref={sectionRef} className="bg-[#F8FAFC] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* 3D Anatomical Knee Visualization */}
          <div className="order-2 lg:order-1 lg:col-span-5" data-rg-parallax>
            <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-gradient-to-b from-[#F0FDFA] via-white to-[#F8FAFC] shadow-saas-md sm:h-[420px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-[#E2E8F0] bg-white/90 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B2545] backdrop-blur-sm">
                Anatomy Focus • Post-Op Days 1–30
              </div>
              <SceneViewport
                ariaLabel="3D knee joint model highlighting post-operative recovery visibility"
                cameraPosition={[0, 0.05, 3.8]}
                fov={36}
                fallback={
                  <StaticMedicalFallback
                    title="Post-Op Knee Joint"
                    subtitle="Day 3 discharge through Day 30 home recovery coordination."
                  />
                }
              >
                <KneeJointScene
                  mode="problem"
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                />
              </SceneViewport>
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 rounded-2xl border border-[#E2E8F0] bg-white/90 p-3 backdrop-blur-md">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                  {milestones[phaseIdx].day} • {milestones[phaseIdx].label}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">{milestones[phaseIdx].detail}</p>
              </div>
            </div>
          </div>

          {/* Copy + Problem Cards */}
          <div className="order-1 space-y-6 lg:order-2 lg:col-span-7">
            <div data-rg-reveal>
              <span className="type-eyebrow">The Problem • Post-Discharge Visibility Gap</span>
              <h2 className="type-h1 mt-2 text-[#0B2545]">
                The 30-Day Clinical Visibility Gap After Discharge
              </h2>
              <p className="type-body mt-3 text-slate-600">
                Orthopedic patients leave the hospital on Day 3 or 4—yet the first 30 days
                at home determine whether joint mobility succeeds or complications go
                unnoticed until the next OPD visit.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {cards.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-saas-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0F766E]/40"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E] ring-1 ring-[#0F766E]/15">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-[#0B2545]">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 3: SURGERY TO RECOVERY (Pinned 3D Knee Replacement Sequence)
 * -------------------------------------------------------------------------- */
const SURGERY_STAGES = [
  {
    step: '01',
    title: 'Original Knee Anatomy',
    desc: 'Femur condyles, tibial plateau, patella, protective cartilage, and cruciate/collateral ligaments aligned in native motion.',
    progress: 0.12,
  },
  {
    step: '02',
    title: 'Exploded Anatomical Separation',
    desc: 'Joint compartments separate cleanly in 3D space to visualize articular cartilage wear and surgical resurfacing zones.',
    progress: 0.42,
  },
  {
    step: '03',
    title: 'Orthopedic Implant Seating',
    desc: 'Cobalt-chrome femoral shell, medical-grade UHMWPE bearing insert, and titanium tibial tray glide into anatomical alignment.',
    progress: 0.68,
  },
  {
    step: '04',
    title: 'Reconstructed Joint & Home Recovery',
    desc: 'The reconstructed joint reassembles smoothly—marking the transition from surgical precision to RehabGuard’s 90-day home protocol.',
    progress: 0.94,
  },
];

export const SurgeryToRecoverySection: React.FC = () => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0.12);
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el || reducedMotion || isMobile) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: '+=2000',
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(3, Math.floor(self.progress * 4));
          setActiveStage((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);

    return () => ctx.revert();
  }, [isMobile, reducedMotion]);

  const handleSelectStage = (idx: number) => {
    setActiveStage(idx);
    progressRef.current = SURGERY_STAGES[idx].progress;
  };

  return (
    <section className="border-y border-[#E2E8F0] bg-[#0B2545] text-white">
      <div
        ref={triggerRef}
        className="mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-center px-4 py-14 sm:px-6 lg:min-h-screen lg:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Surgery to Recovery • Interactive 3D Sequence
            </span>
            <h2 className="type-h1 mt-2 text-white">
              From Surgical Reconstruction to Guided Home Recovery
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Surgical reconstruction stages">
            {SURGERY_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStage === idx}
                onClick={() => handleSelectStage(idx)}
                className={`rounded-full px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  activeStage === idx
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {st.step}. {st.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Narrative Stages */}
          <div className="space-y-3 lg:col-span-5">
            {SURGERY_STAGES.map((st, idx) => {
              const active = activeStage === idx;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-teal-400/60 bg-white/10 shadow-saas-md'
                      : 'border-white/10 bg-white/[0.03] opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        active ? 'bg-[#0F766E] text-white' : 'bg-white/10 text-teal-200'
                      }`}
                    >
                      {st.step}
                    </span>
                    <h3 className="text-sm font-bold text-white sm:text-base">{st.title}</h3>
                  </div>
                  <p className="mt-2 pl-10 text-xs leading-relaxed text-slate-300">
                    {st.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* 3D Knee Replacement Stage */}
          <div className="lg:col-span-7">
            <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-teal-400/25 bg-gradient-to-br from-[#07182e] via-[#0B2545] to-[#0d3344] shadow-saas-lg sm:h-[480px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-teal-400/30 bg-[#0B2545]/85 px-3 py-1 font-mono text-[11px] text-teal-200 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-teal-400" />
                Stage {SURGERY_STAGES[activeStage].step}: {SURGERY_STAGES[activeStage].title}
              </div>
              <SceneViewport
                ariaLabel="3D Total Knee Replacement anatomical explosion and implant assembly"
                cameraPosition={[0, 0.1, 4.35]}
                fov={38}
                fallback={
                  <StaticMedicalFallback
                    dark
                    title={SURGERY_STAGES[activeStage].title}
                    subtitle={SURGERY_STAGES[activeStage].desc}
                  />
                }
              >
                <KneeJointScene
                  mode="surgery"
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                />
              </SceneViewport>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 4: PHYSIOTHERAPY (Rigged 3D Lower Limb Flexion & ROM)
 * -------------------------------------------------------------------------- */
const ROM_MILESTONES = [
  { label: 'Week 1', rom: '0°–60°', progress: 0.25, note: 'Gentle passive & assisted knee flexion' },
  { label: 'Week 3', rom: '0°–90°', progress: 0.52, note: 'Seated bend & heel-slide milestones' },
  { label: 'Week 6', rom: '0°–115°', progress: 0.8, note: 'Functional stair & chair clearance' },
  { label: 'Week 12', rom: '0°–120°', progress: 1.0, note: 'Confident everyday joint mobility' },
];

export const PhysiotherapySection3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.35);
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [selectedRom, setSelectedRom] = useState(1);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      attachSectionMotion(el);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(3, Math.floor(self.progress * 4));
          setSelectedRom((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  const pickMilestone = (idx: number) => {
    setSelectedRom(idx);
    progressRef.current = ROM_MILESTONES[idx].progress;
  };

  return (
    <section ref={sectionRef} className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div data-rg-reveal>
              <span className="inline-flex items-center gap-1.5 type-eyebrow">
                <Stethoscope className="h-4 w-4" />
                Physiotherapy &amp; Range of Motion
              </span>
              <h2 className="type-h1 mt-2 text-[#0B2545]">
                Synchronized Knee Flexion &amp; Physiotherapist Coordination
              </h2>
              <p className="type-body mt-3 text-slate-600">
                Caregivers log daily prescribed exercises while physiotherapists adjust
                flexion targets remotely—turning every home repetition into measurable
                range-of-motion progress.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ROM_MILESTONES.map((m, idx) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => pickMilestone(idx)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    selectedRom === idx
                      ? 'border-[#0F766E] bg-[#F0FDFA] shadow-saas-xs'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0F766E]/40'
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold uppercase text-[#0F766E]">
                    {m.label}
                  </p>
                  <p className="mt-1 font-mono text-base font-extrabold text-[#0B2545]">
                    {m.rom}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B2545]">
                <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                {ROM_MILESTONES[selectedRom].label} Target: {ROM_MILESTONES[selectedRom].rom}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {ROM_MILESTONES[selectedRom].note} — Clinicians can update prescribed reps
                live from the RehabGuard Clinician Console.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6" data-rg-parallax>
            <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] via-[#F0FDFA]/60 to-white shadow-saas-md sm:h-[440px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B2545]">
                Rigged Lower Limb • Scroll / Click Milestones
              </div>
              <SceneViewport
                ariaLabel="Rigged 3D physiotherapy lower limb flexing from 0 to 120 degrees"
                cameraPosition={[0, -0.05, 3.65]}
                fov={38}
                fallback={
                  <StaticMedicalFallback
                    title="Physiotherapy Knee Flexion (0°–120°)"
                    subtitle="Scroll or select a milestone to inspect knee range-of-motion recovery."
                  />
                }
              >
                <PhysiotherapyLegScene
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                />
              </SceneViewport>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 5: CLINICAL MONITORING (Bonus 3D Floating Holographic Dashboard)
 * -------------------------------------------------------------------------- */
export const ClinicalMonitoring3DSection: React.FC<{
  adherencePct: number;
  walkMinutes: number;
  walkTarget: number;
  redAlerts: number;
  patientName: string;
  postOpDay: number;
}> = ({ adherencePct, walkMinutes, walkTarget, redAlerts, patientName, postOpDay }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.25);
  const { isMobile, reducedMotion } = useDeviceProfile();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      attachSectionMotion(el);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="border-t border-[#E2E8F0] bg-gradient-to-b from-[#0B2545] to-[#081B33] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-teal-400/25 bg-[#07182e]/90 shadow-saas-lg sm:h-[440px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-[#0B2545]/90 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
                3D Clinical Console • Simulated MVP Demo Data Only
              </div>
              <SceneViewport
                ariaLabel="Floating 3D clinical monitoring dashboard displaying simulated patient adherence and RAG triage"
                cameraPosition={[0, 0.1, 4.4]}
                fov={38}
                fallback={
                  <StaticMedicalFallback
                    dark
                    title="Floating Clinical Monitoring Console"
                    subtitle={`Simulated MVP Preview: ${patientName} • Day ${postOpDay} • ${adherencePct}% Adherence`}
                  />
                }
              >
                <ClinicalDashboard3D
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  adherencePct={adherencePct}
                  walkMinutes={walkMinutes}
                  walkTarget={walkTarget}
                  redAlerts={redAlerts}
                  patientName={patientName}
                  postOpDay={postOpDay}
                />
              </SceneViewport>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5" data-rg-reveal>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              Clinical Monitoring • Real-Time Prototype Loop
            </span>
            <h2 className="type-h1 text-white">
              Every Daily Check-In Surfaces Actionable Triage
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Bedside caregiver logs flow directly into deterministic Red/Amber/Green
              triage rules, notifying physiotherapists when pain spikes or mobility stalls.
            </p>
            <div className="space-y-3">
              {[
                {
                  title: 'Recovery Progress & Adherence',
                  desc: `Live simulated state tracks ${adherencePct}% exercise completion and ${walkMinutes}/${walkTarget}m daily walking.`,
                },
                {
                  title: 'Clinical Alerts & PT Coordination',
                  desc: 'Flags pain ≥ 7 or red-flag symptoms immediately for clinician follow-up and prescription tuning.',
                },
                {
                  title: 'Academic MVP Transparency',
                  desc: 'All displayed patient figures are fictional demonstration data—never fabricated clinical claims.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
                >
                  <p className="text-sm font-bold text-white">{card.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 6: HOME RECOVERY (3D Patient Recovery Walk Progression)
 * -------------------------------------------------------------------------- */
const WALK_STAGES = [
  { label: 'Supported Mobility', desc: 'Early home steps with walking-aid support and caregiver check-ins.', progress: 0.15 },
  { label: 'Guided Transition', desc: 'Confidence builds as pain stabilizes and flexion reaches 90°+.', progress: 0.5 },
  { label: 'Independent Walking', desc: 'Steady, unaided home mobility—and peace of mind for remote families.', progress: 0.92 },
];

export const HomeRecoverySection3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.2);
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      attachSectionMotion(el);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: 0.6,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(2, Math.floor(self.progress * 3));
          setStage((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  const selectWalkStage = (idx: number) => {
    setStage(idx);
    progressRef.current = WALK_STAGES[idx].progress;
  };

  return (
    <section ref={sectionRef} className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center" data-rg-reveal>
          <span className="inline-flex items-center gap-1.5 type-eyebrow">
            <Footprints className="h-4 w-4" />
            Home Recovery • Mobility Progression
          </span>
          <h2 className="type-h1 mt-2 text-[#0B2545]">
            Safer Home Recovery. Greater Peace of Mind for Families.
          </h2>
          <p className="type-body mt-3 text-slate-600">
            Watch how coordinated daily care bridges the gap from cautious walking-aid
            support to confident independent movement at home.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-gradient-to-b from-white to-[#F0FDFA] shadow-saas-md sm:h-[420px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B2545]">
                Home Environment • {WALK_STAGES[stage].label}
              </div>
              <SceneViewport
                ariaLabel="3D recovering orthopedic patient progressing from cane-assisted walking to independent stride at home"
                cameraPosition={[0, 1.05, 4.65]}
                fov={40}
                fallback={
                  <StaticMedicalFallback
                    title={WALK_STAGES[stage].label}
                    subtitle={WALK_STAGES[stage].desc}
                  />
                }
              >
                <PatientRecoveryScene
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                />
              </SceneViewport>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-4">
            {WALK_STAGES.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                onClick={() => selectWalkStage(idx)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  stage === idx
                    ? 'border-[#0F766E] bg-white shadow-saas-sm'
                    : 'border-[#E2E8F0] bg-white/60 hover:border-[#0F766E]/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0F766E]">
                    Phase 0{idx + 1}
                  </span>
                  {stage === idx && (
                    <span className="rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                      Active
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold text-[#0B2545]">{st.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{st.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SECTION 7: FINAL CTA SUBTLE 3D BACKDROP
 * -------------------------------------------------------------------------- */
export const FinalCtaCanvas: React.FC = () => {
  const { reducedMotion } = useDeviceProfile();
  return (
    <SceneViewport
      ariaLabel="Ambient 3D clinical ring background"
      cameraPosition={[0, 0, 4.2]}
      fov={40}
      fallback={<div aria-hidden="true" className="h-full w-full" />}
    >
      <FinalCtaBackdrop reducedMotion={reducedMotion} />
    </SceneViewport>
  );
};
