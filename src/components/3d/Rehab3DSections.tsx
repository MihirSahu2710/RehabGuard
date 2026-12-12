import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  Building2,
  Clock,
  Footprints,
  HeartHandshake,
  QrCode,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { SceneViewport, useDeviceProfile } from './SceneShell';
import { HERO_KNEE_LABELS, KneeJointScene } from './KneeJointModel';
import { PhysiotherapyLegScene } from './PhysiotherapyLegScene';
import { ClinicalDashboard3D } from './ClinicalDashboard3D';
import { PatientRecoveryScene } from './PatientRecoveryScene';
import { CARE_NODES, CareNetworkScene, CareNodeId } from './CareNetworkScene';
import { FinalCtaBackdrop } from './FinalCtaBackdrop';

gsap.registerPlugin(ScrollTrigger);

function attachSectionMotion(el: HTMLElement) {
  const reveals = el.querySelectorAll('[data-rg-reveal]');
  if (reveals.length > 0) {
    gsap.fromTo(
      reveals,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.78,
        stagger: 0.09,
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
      { y: 16 },
      {
        y: -16,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.65 },
      }
    );
  }
}

const StaticMedicalFallback: React.FC<{
  title: string;
  subtitle: string;
  dark?: boolean;
}> = ({ title, subtitle, dark = false }) => (
  <div
    className={`flex h-full w-full flex-col items-center justify-center rounded-2xl border p-6 text-center ${
      dark
        ? 'border-teal-400/20 bg-[#0B2545]/85 text-white'
        : 'border-[#E2E8F0] bg-[#F0FDFA]/80 text-[#0B2545]'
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
 * HERO 3D STAGE (Full-screen WebGL knee + hover-responsive medical labels)
 * -------------------------------------------------------------------------- */
export const HeroKneeCanvas: React.FC<{
  containerRef: React.RefObject<HTMLElement>;
}> = ({ containerRef }) => {
  const { isMobile, reducedMotion } = useDeviceProfile();
  const progressRef = useRef(0);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [hoveredPart, setHoveredPart] = useState<string>('cartilage');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.65,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [containerRef, reducedMotion]);

  const activeLabel = HERO_KNEE_LABELS.find((l) => l.id === hoveredPart) ?? HERO_KNEE_LABELS[2];

  return (
    <SceneViewport
      eager
      ariaLabel="Interactive 3D anatomical human knee joint visualization"
      cameraPosition={[0.2, 0.22, isMobile ? 4.8 : 4.35]}
      fov={isMobile ? 42 : 35}
      fallback={
        <StaticMedicalFallback
          dark
          title="3D Anatomical Knee Joint"
          subtitle="Interactive clinical knee model with femur, patella, meniscus cartilage, ligaments, and tibia."
        />
      }
      overlay={
        !isMobile ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {HERO_KNEE_LABELS.map((lbl) => {
              const isSelected = hoveredPart === lbl.id;
              return (
                <button
                  key={lbl.id}
                  ref={(el) => {
                    labelRefs.current[lbl.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setHoveredPart(lbl.id)}
                  onFocus={() => setHoveredPart(lbl.id)}
                  onClick={() => setHoveredPart(lbl.id)}
                  className={`pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md transition-colors ${
                    isSelected
                      ? 'border-teal-300 bg-[#0F766E]/90 text-white shadow-lg'
                      : 'border-white/25 bg-[#0B2545]/80 text-teal-100 hover:border-teal-300/60'
                  }`}
                  style={{ opacity: 0.95, transform: 'translate3d(50%, 50%, 0)' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                  {lbl.label}
                </button>
              );
            })}
            {/* Active Anatomical Callout Card */}
            <div className="glass-panel-dark pointer-events-none absolute bottom-5 right-5 max-w-xs rounded-2xl p-3.5 text-left text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                Anatomy Pin • {activeLabel.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeLabel.detail}</p>
            </div>
          </div>
        ) : undefined
      }
    >
      <KneeJointScene
        mode="hero"
        progressRef={progressRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        labelRefs={labelRefs}
      />
    </SceneViewport>
  );
};

/* --------------------------------------------------------------------------
 * SCENE 01 — THE PROBLEM ("The journey home is only the beginning.")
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
        scrub: 0.65,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const idx = Math.min(2, Math.floor(self.progress * 3));
          setPhaseIdx((prev) => (prev === idx ? prev : idx));
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  const gapFacts = [
    {
      icon: Clock,
      day: 'Days 3–14',
      title: 'Unmonitored First 30 Days',
      desc: 'Rising pain, calf tightness, or wound swelling between hospital follow-ups often escalate silently before the surgeon sees the patient.',
    },
    {
      icon: QrCode,
      day: 'Daily Adherence',
      title: 'Caregiver App Fatigue',
      desc: 'Elderly spouses and home attendants rarely adopt login-heavy apps, leaving daily exercise completion and walking time unrecorded.',
    },
    {
      icon: Users,
      day: 'Remote Families',
      title: 'Anxious Remote Families',
      desc: 'Adult children in other cities rely on fragmented phone calls instead of clear, structured daily recovery progress.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="story-start"
      className="relative overflow-hidden bg-gradient-to-b from-[#081B33] via-[#0B2545] to-[#091E3A] py-20 text-white sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(15,118,110,0.22),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Asymmetrical Editorial Narrative */}
          <div className="space-y-8 lg:col-span-7" data-rg-reveal>
            <div>
              <span className="type-eyebrow-dark">Scene 01 • The Post-Op Gap</span>
              <h2 className="type-editorial mt-3 text-white">
                The journey home is only the beginning.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                Orthopedic patients leave the hospital on Day 3 or 4—yet the first 30 days
                at home determine whether joint mobility succeeds or complications go
                unnoticed until the next OPD visit.
              </p>
            </div>

            {/* Editorial Hairline List (replacing repetitive card grids) */}
            <div className="divide-y divide-white/10 border-y border-white/10">
              {gapFacts.map((item, idx) => {
                const Icon = item.icon;
                const active = phaseIdx === idx;
                return (
                  <div
                    key={item.title}
                    className={`flex items-start gap-4 py-5 transition-opacity ${
                      active ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                        active
                          ? 'border-teal-400/50 bg-[#0F766E]/30 text-teal-300'
                          : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-white">{item.title}</h3>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-teal-300">
                          {item.day}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3D Anatomical Knee Visualization */}
          <div className="lg:col-span-5" data-rg-parallax>
            <div className="glass-panel-dark relative h-[350px] w-full overflow-hidden rounded-3xl sm:h-[460px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-teal-400/25 bg-[#081B33]/85 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                Post-Op Joint Focus • Days 1–30
              </div>
              <SceneViewport
                ariaLabel="3D knee joint model illustrating post-operative home recovery gap"
                cameraPosition={[0, 0.05, 3.8]}
                fov={36}
                fallback={
                  <StaticMedicalFallback
                    dark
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
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 rounded-2xl border border-white/10 bg-[#081B33]/85 p-3.5 backdrop-blur-md">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  {gapFacts[phaseIdx].day} • {gapFacts[phaseIdx].title}
                </p>
                <p className="mt-0.5 text-xs text-slate-300">{gapFacts[phaseIdx].desc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SCENE 02 — THE ORTHOPEDIC JOURNEY (Pinned 3D Implant Reveal)
 * -------------------------------------------------------------------------- */
const SURGERY_STAGES = [
  {
    step: '01',
    title: 'Original Anatomy',
    desc: 'Femoral condyles, tibial plateau, patella, menisci, and cruciate ligaments aligned in native motion.',
    progress: 0.12,
  },
  {
    step: '02',
    title: 'Exploded Anatomy',
    desc: 'Joint compartments separate cleanly in 3D space to reveal articular cartilage wear and resurfacing planes.',
    progress: 0.42,
  },
  {
    step: '03',
    title: 'Orthopedic Implant',
    desc: 'Cobalt-chrome femoral shell, medical-grade UHMWPE bearing insert, and keeled titanium tibial tray glide into alignment.',
    progress: 0.68,
  },
  {
    step: '04',
    title: 'Reconstructed Joint',
    desc: 'The reconstructed knee reassembles smoothly—handing off surgical precision to RehabGuard’s 90-day home protocol.',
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
        scrub: 0.75,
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
    <section className="border-t border-white/10 bg-[#0B2545] text-white">
      <div
        ref={triggerRef}
        className="mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:min-h-screen lg:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="type-eyebrow-dark">Scene 02 • The Orthopedic Journey</span>
            <h2 className="type-editorial mt-2 text-white">
              Surgical Precision Meets Guided Continuity
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Orthopedic reconstruction stages">
            {SURGERY_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStage === idx}
                onClick={() => handleSelectStage(idx)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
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
                      : 'border-white/10 bg-white/[0.03] opacity-65 hover:opacity-100'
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
                  <p className="mt-2 pl-10 text-xs leading-relaxed text-slate-300">{st.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="glass-panel-dark relative h-[360px] w-full overflow-hidden rounded-3xl sm:h-[490px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-teal-400/30 bg-[#081B33]/85 px-3 py-1 font-mono text-[11px] text-teal-200 backdrop-blur-sm">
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
 * SCENE 03 — PHYSIOTHERAPY (Rigged 3D Limb + Animated ROM Arc)
 * -------------------------------------------------------------------------- */
const ROM_MILESTONES = [
  { label: 'Week 1', deg: 60, rom: '0°–60°', progress: 0.25, note: 'Gentle passive & assisted knee flexion' },
  { label: 'Week 3', deg: 90, rom: '0°–90°', progress: 0.52, note: 'Seated bend & heel-slide milestones' },
  { label: 'Week 6', deg: 115, rom: '0°–115°', progress: 0.8, note: 'Functional stair & chair clearance' },
  { label: 'Week 12', deg: 120, rom: '0°–120°', progress: 1.0, note: 'Confident everyday joint mobility' },
];

export const PhysiotherapySection3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.35);
  const romBadgeRef = useRef<HTMLDivElement | null>(null);
  const romTextRef = useRef<HTMLSpanElement | null>(null);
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
        scrub: 0.65,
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

  const activeM = ROM_MILESTONES[selectedRom];
  const arcDash = 188.5;
  const arcOffset = arcDash - (activeM.deg / 135) * arcDash;

  return (
    <section ref={sectionRef} className="bg-gradient-to-b from-[#F0FDFA] via-[#F8FAFC] to-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6" data-rg-reveal>
            <div>
              <span className="inline-flex items-center gap-1.5 type-eyebrow">
                <Stethoscope className="h-4 w-4" />
                Scene 03 • Physiotherapy &amp; Mobility
              </span>
              <h2 className="type-editorial mt-2 text-[#0B2545]">
                Every Degree of Flexion Measured at Home
              </h2>
              <p className="type-body mt-3 text-slate-600">
                Caregivers log daily prescribed exercises while physiotherapists adjust
                flexion targets remotely—turning every home repetition into measurable
                range-of-motion recovery.
              </p>
            </div>

            {/* Animated ROM Gauge + Milestone Selector */}
            <div className="glass-panel-light flex flex-col gap-5 rounded-3xl p-5 sm:flex-row sm:items-center">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                <svg viewBox="0 0 80 80" className="h-28 w-28 -rotate-90" aria-hidden="true">
                  <circle cx="40" cy="40" r="30" fill="none" stroke="#E2E8F0" strokeWidth="7" />
                  <circle
                    cx="40"
                    cy="40"
                    r="30"
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={arcDash}
                    strokeDashoffset={arcOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="block font-mono text-xl font-extrabold text-[#0B2545] tabular-nums">
                    {activeM.deg}°
                  </span>
                  <span className="font-mono text-[9px] font-bold uppercase text-[#0F766E]">
                    Flexion
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {ROM_MILESTONES.map((m, idx) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => pickMilestone(idx)}
                      className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition ${
                        selectedRom === idx
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0B2545] hover:border-[#0F766E]/50'
                      }`}
                    >
                      {m.label} • {m.rom}
                    </button>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  <strong className="text-[#0B2545]">{activeM.label}:</strong> {activeM.note}.
                  Physiotherapists update prescribed reps directly from the Clinician Console.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6" data-rg-parallax>
            <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] via-[#F0FDFA]/70 to-white shadow-saas-md sm:h-[460px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B2545]">
                Rigged Lower Limb • Scroll or Select Milestone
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
                overlay={
                  <div
                    ref={romBadgeRef}
                    className="pointer-events-none absolute left-0 top-0 z-10 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1 shadow-sm"
                    style={{ transform: 'translate3d(62%, 52%, 0) translate(-50%, -50%)' }}
                  >
                    <span
                      ref={romTextRef}
                      className="font-mono text-xs font-extrabold text-[#0B2545]"
                    >
                      {activeM.deg}° ROM
                    </span>
                  </div>
                }
              >
                <PhysiotherapyLegScene
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  romBadgeRef={romBadgeRef}
                  romTextRef={romTextRef}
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
 * SCENE 04 — THE CONNECTED CARE NETWORK (Patient, Hospital, Physio, Family)
 * -------------------------------------------------------------------------- */
export const CareNetworkSection3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.3);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const { isMobile, reducedMotion } = useDeviceProfile();
  const [activeNode, setActiveNode] = useState<CareNodeId>('patient');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      attachSectionMotion(el);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 0.65,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  const current = CARE_NODES.find((n) => n.id === activeNode) ?? CARE_NODES[0];

  const nodeIcons: Record<CareNodeId, React.ElementType> = {
    patient: QrCode,
    hospital: Building2,
    physio: Stethoscope,
    family: HeartHandshake,
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#0B2545] via-[#091F3D] to-[#081B33] py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-rg-reveal>
          <div className="max-w-2xl">
            <span className="type-eyebrow-dark">Scene 04 • The Connected Care Network</span>
            <h2 className="type-editorial mt-2 text-white">
              Four Stakeholders. One Shared Recovery Loop.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Select any spatial node to inspect how RehabGuard synchronizes bedside logs,
            hospital triage, physiotherapy, and family updates.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="glass-panel-dark relative h-[360px] w-full overflow-hidden rounded-3xl sm:h-[460px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-teal-400/25 bg-[#081B33]/85 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                Interactive 3D Care Constellation • Click Nodes
              </div>
              <SceneViewport
                ariaLabel="Interactive 3D care network connecting Patient, Hospital, Physiotherapist, and Family"
                cameraPosition={[0, 0.08, 4.4]}
                fov={38}
                fallback={
                  <StaticMedicalFallback
                    dark
                    title="Connected Recovery Network"
                    subtitle="Patient QR → Hospital Triage → Physiotherapist → 6 PM Family Digest."
                  />
                }
                overlay={
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {CARE_NODES.map((node) => {
                      const active = activeNode === node.id;
                      return (
                        <button
                          key={node.id}
                          ref={(el) => {
                            labelRefs.current[node.id] = el;
                          }}
                          type="button"
                          onClick={() => setActiveNode(node.id)}
                          className={`pointer-events-auto absolute left-0 top-0 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold backdrop-blur-md transition-colors ${
                            active
                              ? 'border-teal-300 bg-[#0F766E] text-white shadow-lg'
                              : 'border-white/20 bg-[#081B33]/80 text-slate-200 hover:border-teal-300/60'
                          }`}
                          style={{ opacity: 0 }}
                        >
                          {node.label.split(' ')[0]}
                        </button>
                      );
                    })}
                  </div>
                }
              >
                <CareNetworkScene
                  progressRef={progressRef}
                  activeNode={activeNode}
                  onSelectNode={setActiveNode}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  labelRefs={labelRefs}
                />
              </SceneViewport>
            </div>
          </div>

          {/* Interactive Node Selector & Detail Panel */}
          <div className="space-y-4 lg:col-span-5" data-rg-reveal>
            <div className="grid grid-cols-2 gap-2.5">
              {CARE_NODES.map((n) => {
                const Icon = nodeIcons[n.id];
                const active = activeNode === n.id;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveNode(n.id)}
                    className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-teal-400/70 bg-[#0F766E]/25 text-white shadow-saas-sm'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-teal-400/35'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-teal-300" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">{n.label}</p>
                      <p className="truncate font-mono text-[10px] text-teal-200">{n.role}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="glass-panel-dark rounded-3xl p-6">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                Active Node • {current.role}
              </span>
              <h3 className="mt-1.5 text-xl font-extrabold text-white">{current.label}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{current.summary}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
 * SCENE 05 — CLINICAL MONITORING (Futuristic 3D Glass Console + Live Store)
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
        scrub: 0.65,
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
      className="border-t border-white/10 bg-[#081B33] py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="glass-panel-dark relative h-[360px] w-full overflow-hidden rounded-3xl sm:h-[460px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-[#081B33]/90 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
                Simulated Demonstration MVP Data • Not Real Clinical Records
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
                overlay={
                  <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 grid grid-cols-2 gap-3 sm:inset-x-6 sm:bottom-6">
                    <div className="rounded-2xl border border-white/15 bg-[#0B2545]/85 p-3 backdrop-blur-md">
                      <p className="font-mono text-[9px] font-bold uppercase text-teal-300">
                        Simulated Check-In • Day {postOpDay} of 90
                      </p>
                      <p className="mt-0.5 truncate text-xs font-extrabold text-white">
                        {patientName}
                      </p>
                      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-200">
                        <span>Adherence {adherencePct}%</span>
                        <span className="text-teal-300">
                          Walk {walkMinutes}/{walkTarget}m
                        </span>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-[#0B2545]/85 p-3 backdrop-blur-md">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] font-bold uppercase text-slate-300">
                          Demo Alert Queue
                        </span>
                        <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-rose-300">
                          {redAlerts} Red Alert{redAlerts === 1 ? '' : 's'}
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] text-slate-200">
                        PT Milestones &amp; 90-day timeline synced across Caregiver &amp; Family portals.
                      </p>
                    </div>
                  </div>
                }
              >
                <ClinicalDashboard3D
                  progressRef={progressRef}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  adherencePct={adherencePct}
                />
              </SceneViewport>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5" data-rg-reveal>
            <div>
              <span className="type-eyebrow-dark">Scene 05 • Clinical Monitoring Space</span>
              <h2 className="type-editorial mt-2 text-white">
                Deterministic Triage Before Complications Escalate
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Every daily bedside check-in updates recovery progress, physiotherapy
                milestones, and automated clinical alert states inside this academic MVP prototype.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10 text-sm">
              {[
                {
                  k: 'Recovery Progress',
                  v: `${adherencePct}% exercises & ${walkMinutes}/${walkTarget}m walking (demo)`,
                },
                {
                  k: 'Clinical Alert States',
                  v: `Red / Amber / Green rules (${redAlerts} simulated active Red alert)`,
                },
                {
                  k: '90-Day Timeline',
                  v: `Day ${postOpDay} milestone pacing & physiotherapist follow-up notes`,
                },
              ].map((row) => (
                <div key={row.k} className="py-3.5">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-300">
                    {row.k}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">{row.v}</p>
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
 * SCENE 06 — HOME RECOVERY (Bright Architectural Home Environment)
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
        scrub: 0.65,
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
    <section
      ref={sectionRef}
      className="border-t border-[#E2E8F0] bg-gradient-to-b from-[#F8FAFC] to-[#F0FDFA]/60 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center" data-rg-reveal>
          <span className="inline-flex items-center gap-1.5 type-eyebrow">
            <Footprints className="h-4 w-4" />
            Scene 06 • Home Recovery
          </span>
          <h2 className="type-editorial mt-2 text-[#0B2545]">
            Safer Home Recovery. Greater Peace of Mind.
          </h2>
          <p className="type-body mt-3 text-slate-600">
            Transition from supported early home mobility to confident independent walking
            with coordinated daily guidance.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-gradient-to-b from-white to-[#F0FDFA] shadow-saas-md sm:h-[430px]">
              <div className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-[#E2E8F0] bg-white/95 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B2545]">
                Architectural Home View • {WALK_STAGES[stage].label}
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

          <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] lg:col-span-4">
            {WALK_STAGES.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                onClick={() => selectWalkStage(idx)}
                className={`w-full py-5 text-left transition ${
                  stage === idx ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0F766E]">
                    Phase 0{idx + 1}
                  </span>
                  {stage === idx && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E] ring-1 ring-[#0F766E]/20">
                      <Sparkles className="h-3 w-3" /> Active
                    </span>
                  )}
                </div>
                <p className="mt-1 text-base font-bold text-[#0B2545]">{st.label}</p>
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
 * SCENE 07 — FINAL EXPERIENCE SUBTLE 3D BACKDROP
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
