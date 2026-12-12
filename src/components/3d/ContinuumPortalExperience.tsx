import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Building2,
  Clock,
  Footprints,
  HeartHandshake,
  Layers,
  MessageCircle,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useDeviceProfile } from './SceneShell';
import {
  AnatomyLayer,
  HERO_KNEE_LABELS,
} from './KneeJointModel';
import { CARE_NODES, CareNodeId } from './CareNetworkScene';
import { ContinuumStageScene } from './ContinuumStageScene';
import { TactileRomController } from './TactileRomController';
import { MagneticAnchor, MagneticLink } from '../motion/MagneticButton';
import { EASE_PREMIUM, TextReveal } from '../motion/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

interface ContinuumPortalExperienceProps {
  adherencePct: number;
  walkMinutes: number;
  walkTarget: number;
  redAlerts: number;
  patientName: string;
  postOpDay: number;
}

class StageErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const CHAPTERS = [
  { id: 'continuum-hero', short: '01', label: 'Hero' },
  { id: 'chapter-anatomy', short: '02', label: 'Anatomy' },
  { id: 'chapter-surgery', short: '03', label: 'Implant' },
  { id: 'chapter-physio', short: '04', label: 'Physio ROM' },
  { id: 'chapter-care', short: '05', label: 'Care Loop' },
  { id: 'chapter-monitoring', short: '06', label: 'Dashboard' },
  { id: 'chapter-home', short: '07', label: 'Home Walk' },
] as const;

const LAYER_OPTIONS: Array<{ id: AnatomyLayer; label: string; summary: string }> = [
  {
    id: 'all',
    label: 'All Anatomy',
    summary: 'Complete articular structure showing cortical bone, meniscal shock-absorbers, and cruciate ligaments.',
  },
  {
    id: 'bone',
    label: 'Bone Only',
    summary: 'Isolates the femoral condyles, tibial plateau, fibular head, and tracking patella.',
  },
  {
    id: 'soft',
    label: 'Soft Tissue',
    summary: 'Highlights medial/lateral menisci, hyaline cartilage, ACL, PCL, MCL, and LCL.',
  },
  {
    id: 'implant',
    label: 'Implant',
    summary: 'Previews the resurfacing cobalt-chrome femoral shell, poly bearing, and titanium tibial tray.',
  },
];

const SURGERY_STAGES = [
  {
    step: '01',
    title: 'Original Anatomy',
    desc: 'Femoral condyles, tibial plateau, patella, and cruciate ligaments aligned in native joint motion.',
    progress: 0.08,
  },
  {
    step: '02',
    title: 'Exploded Components',
    desc: 'Radial compartment separation isolates articular wear planes and curved implant trajectories.',
    progress: 0.44,
  },
  {
    step: '03',
    title: 'Implant Seating',
    desc: 'Cobalt-chrome shell, UHMWPE insert, and keeled titanium tray glide cleanly along surgical axes.',
    progress: 0.72,
  },
  {
    step: '04',
    title: 'Reconstructed Joint',
    desc: 'Reassembled knee joint completes clinical transition into RehabGuard’s 90-day home protocol.',
    progress: 0.96,
  },
];

const WALK_STAGES = [
  {
    label: 'Supported Mobility',
    desc: 'Early home steps with walking-aid stability and bedside caregiver check-ins.',
    progress: 0.14,
  },
  {
    label: 'Guided Transition',
    desc: 'Steady balance and growing confidence as flexion passes 90°+ milestones.',
    progress: 0.5,
  },
  {
    label: 'Independent Walking',
    desc: 'Unaided architectural stride—and verified evening reassurance for remote families.',
    progress: 0.94,
  },
];

const GAP_FACTS = [
  {
    icon: Clock,
    day: 'Days 3–14',
    title: 'Unmonitored First 30 Days',
    desc: 'Rising pain, calf tightness, or swelling between OPD follow-ups often escalates silently.',
  },
  {
    icon: QrCode,
    day: 'Daily Adherence',
    title: 'Caregiver App Fatigue',
    desc: 'Elderly attendants skip login-heavy apps—leaving exercises and walking minutes unlogged.',
  },
  {
    icon: Users,
    day: 'Remote Families',
    title: 'Anxious Remote Families',
    desc: 'Out-of-city children rely on scattered calls instead of structured daily recovery trends.',
  },
];

const NODE_ICONS: Record<CareNodeId, React.ElementType> = {
  patient: QrCode,
  hospital: Building2,
  physio: Stethoscope,
  family: HeartHandshake,
};

const StaticFallbackBackdrop: React.FC<{ bright: boolean }> = ({ bright }) => (
  <div
    className={`flex h-full w-full items-center justify-center transition-colors duration-700 ${
      bright
        ? 'bg-gradient-to-br from-[#F0FDFA] via-[#F8FAFC] to-white text-[#0B2545]'
        : 'bg-gradient-to-br from-[#061529] via-[#0B2545] to-[#0a2a42] text-white'
    }`}
  >
    <div className="pointer-events-none max-w-md px-6 text-center opacity-70">
      <Activity className="mx-auto h-10 w-10 text-[#0F766E]" />
      <p className="mt-3 font-mono text-xs uppercase tracking-widest">
        Interactive Clinical Story Mode
      </p>
    </div>
  </div>
);

export const ContinuumPortalExperience: React.FC<ContinuumPortalExperienceProps> = ({
  adherencePct,
  walkMinutes,
  walkTarget,
  redAlerts,
  patientName,
  postOpDay,
}) => {
  const { isMobile, reducedMotion, webglSupported } = useDeviceProfile();

  const storyContainerRef = useRef<HTMLDivElement>(null);
  const storyProgressRef = useRef(0);

  const kneeLabelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const careLabelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const romBadgeRef = useRef<HTMLDivElement | null>(null);
  const romTextRef = useRef<HTMLSpanElement | null>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [hoveredKneePin, setHoveredKneePin] = useState<string>('cartilage');
  const [anatomyLayer, setAnatomyLayer] = useState<AnatomyLayer>('all');
  const [surgeryOverride, setSurgeryOverride] = useState<number | null>(null);
  const [scrollRomDeg, setScrollRomDeg] = useState(42);
  const [manualRomDeg, setManualRomDeg] = useState<number | null>(null);
  const [activeCareNode, setActiveCareNode] = useState<CareNodeId>('patient');
  const [homeStageOverride, setHomeStageOverride] = useState<number | null>(null);

  const lastChapterRef = useRef(0);

  useEffect(() => {
    const el = storyContainerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? false : 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          storyProgressRef.current = p;

          let nextChapter = 0;
          if (p >= 0.87) nextChapter = 6;
          else if (p >= 0.74) nextChapter = 5;
          else if (p >= 0.6) nextChapter = 4;
          else if (p >= 0.44) nextChapter = 3;
          else if (p >= 0.28) nextChapter = 2;
          else if (p >= 0.14) nextChapter = 1;

          if (p >= 0.44 && p < 0.6) {
            const physT = Math.max(0, Math.min(1, (p - 0.44) / 0.16));
            setScrollRomDeg(Math.round(physT * 120));
          }

          if (nextChapter !== lastChapterRef.current) {
            lastChapterRef.current = nextChapter;
            setActiveChapter(nextChapter);
            // Clear manual sub-stage overrides gently when visitor scrolls to a new chapter
            if (nextChapter !== 2) setSurgeryOverride(null);
            if (nextChapter !== 3) setManualRomDeg(null);
            if (nextChapter !== 6) setHomeStageOverride(null);
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  const jumpToChapter = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const activeKneeLabel =
    HERO_KNEE_LABELS.find((l) => l.id === hoveredKneePin) ?? HERO_KNEE_LABELS[2];
  const activeLayerMeta =
    LAYER_OPTIONS.find((l) => l.id === anatomyLayer) ?? LAYER_OPTIONS[0];
  const currentCareNode =
    CARE_NODES.find((n) => n.id === activeCareNode) ?? CARE_NODES[0];

  const effectiveSurgeryProgress =
    surgeryOverride !== null
      ? surgeryOverride
      : Math.max(0, Math.min(1, (storyProgressRef.current - 0.28) / 0.16));
  const activeSurgeryIdx =
    SURGERY_STAGES.reduce((bestIdx, st, idx) => {
      return Math.abs(st.progress - effectiveSurgeryProgress) <
        Math.abs(SURGERY_STAGES[bestIdx].progress - effectiveSurgeryProgress)
        ? idx
        : bestIdx;
    }, 0);

  const displayedRomDeg = manualRomDeg !== null ? manualRomDeg : scrollRomDeg;
  const isLightStage = activeChapter >= 6;

  return (
    <div
      ref={storyContainerRef}
      id="continuum-story"
      className="relative w-full overflow-x-clip bg-[#061529]"
    >
      {/* ====================================================================
       * PERSISTENT STICKY WEBGL VIEWPORT (SINGLE CONTEXT + PROGRESSIVE CHAPTERS)
       * ==================================================================== */}
      <div className="sticky top-0 z-0 h-[100svh] w-full overflow-hidden">
        {!webglSupported ? (
          <StaticFallbackBackdrop bright={isLightStage} />
        ) : (
          <StageErrorBoundary fallback={<StaticFallbackBackdrop bright={isLightStage} />}>
            <Suspense fallback={<StaticFallbackBackdrop bright={isLightStage} />}>
              <Canvas
                dpr={isMobile ? [1, 1.35] : [1, 2]}
                camera={{ position: [isMobile ? 0 : -0.5, 0.2, isMobile ? 5.15 : 4.35], fov: isMobile ? 42 : 36, near: 0.1, far: 60 }}
                gl={{
                  antialias: !isMobile,
                  alpha: false,
                  powerPreference: 'high-performance',
                }}
                onCreated={({ gl }) => {
                  gl.toneMapping = THREE.ACESFilmicToneMapping;
                  gl.toneMappingExposure = 1.08;
                }}
              >
                <ContinuumStageScene
                  storyProgressRef={storyProgressRef}
                  activeChapter={activeChapter}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  anatomyLayer={anatomyLayer}
                  surgeryOverrideProgress={surgeryOverride}
                  manualRomDeg={manualRomDeg}
                  activeCareNode={activeCareNode}
                  onSelectCareNode={setActiveCareNode}
                  adherencePct={adherencePct}
                  homeStageOverride={homeStageOverride}
                  kneeLabelRefs={kneeLabelRefs}
                  romBadgeRef={romBadgeRef}
                  romTextRef={romTextRef}
                  careLabelRefs={careLabelRefs}
                />
              </Canvas>
            </Suspense>
          </StageErrorBoundary>
        )}

        {/* Projected 3D Interactive Knee Anatomy Pins (Hero + Anatomical Chapter, Desktop) */}
        {webglSupported && !isMobile && activeChapter <= 1 && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {HERO_KNEE_LABELS.map((lbl) => {
              const selected = hoveredKneePin === lbl.id;
              const matchesLayer = anatomyLayer === 'all' || lbl.layer === anatomyLayer;
              return (
                <button
                  key={lbl.id}
                  ref={(el) => {
                    kneeLabelRefs.current[lbl.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setHoveredKneePin(lbl.id)}
                  onFocus={() => setHoveredKneePin(lbl.id)}
                  onClick={() => {
                    setHoveredKneePin(lbl.id);
                    if (activeChapter === 1) setAnatomyLayer(lbl.layer);
                  }}
                  className={`pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-md transition-all ${
                    selected
                      ? 'border-teal-300 bg-[#0F766E]/90 text-white shadow-lg'
                      : matchesLayer
                      ? 'border-white/25 bg-[#061529]/80 text-teal-100 hover:border-teal-300/70'
                      : 'border-white/10 bg-[#061529]/45 text-slate-400 opacity-50'
                  }`}
                  style={{ opacity: 0.92, transform: 'translate3d(68%, 50%, 0)' }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                  {lbl.label}
                </button>
              );
            })}

            {/* Live Projected Callout Card Bottom-Right */}
            <div className="glass-panel-dark pointer-events-none absolute bottom-6 right-8 max-w-xs rounded-2xl p-3.5 text-white">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                Anatomy Pin • {activeKneeLabel.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{activeKneeLabel.detail}</p>
            </div>
          </div>
        )}

        {/* Projected 3D ROM Badge over Flexing Knee (Physiotherapy Chapter) */}
        {webglSupported && activeChapter === 3 && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            <div
              ref={romBadgeRef}
              className="pointer-events-none absolute left-0 top-0 rounded-full border border-teal-400/50 bg-[#0B2545]/90 px-3 py-1 shadow-lg backdrop-blur-md"
              style={{ transform: 'translate3d(68%, 48%, 0) translate(-50%, -50%)' }}
            >
              <span ref={romTextRef} className="font-mono text-xs font-extrabold text-teal-200">
                {displayedRomDeg}° ROM
              </span>
            </div>
          </div>
        )}

        {/* Projected 3D Spatial Care Network Node Pins (Connected Care Chapter) */}
        {webglSupported && activeChapter === 4 && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {CARE_NODES.map((node) => {
              const active = activeCareNode === node.id;
              return (
                <button
                  key={node.id}
                  ref={(el) => {
                    careLabelRefs.current[node.id] = el;
                  }}
                  type="button"
                  onClick={() => setActiveCareNode(node.id)}
                  className={`pointer-events-auto absolute left-0 top-0 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold backdrop-blur-md transition-colors ${
                    active
                      ? 'border-teal-300 bg-[#0F766E] text-white shadow-lg'
                      : 'border-white/25 bg-[#081B33]/85 text-slate-200 hover:border-teal-300/60'
                  }`}
                  style={{ opacity: 0 }}
                >
                  {node.label.split(' ')[0]}
                </button>
              );
            })}
          </div>
        )}

        {/* Desktop Right-Edge Continuum Chapter Navigator (scoped cleanly to sticky stage) */}
        <nav
          aria-label="Recovery journey chapters"
          className="pointer-events-auto absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1.5 xl:flex"
        >
          {CHAPTERS.map((ch, idx) => {
            const current = activeChapter === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(ch.id)}
                className={`group flex items-center justify-end gap-2 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold transition-all ${
                  isLightStage
                    ? current
                      ? 'bg-[#0B2545] text-white shadow-sm'
                      : 'bg-white/80 text-slate-600 hover:bg-white hover:text-[#0B2545]'
                    : current
                    ? 'border border-teal-300/50 bg-[#0F766E]/90 text-white shadow-md'
                    : 'bg-[#061529]/55 text-slate-300 backdrop-blur-md hover:bg-[#0B2545]/85 hover:text-white'
                }`}
              >
                <span className={current ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}>
                  {ch.short} · {ch.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ====================================================================
       * SCROLL CHOREOGRAPHY TRACKS (7 SEAMLESS CHAPTERS OVER STICKY CANVAS)
       * ==================================================================== */}
      <div className="pointer-events-none relative z-10 -mt-[100svh]">
        {/* CHAPTER 0: HERO */}
        <section
          id="continuum-hero"
          className="flex min-h-[100svh] items-center pt-10 pb-16 sm:pt-14"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="pointer-events-auto max-w-xl space-y-6 max-lg:rounded-3xl max-lg:border max-lg:border-white/15 max-lg:bg-[#061529]/85 max-lg:p-5 max-lg:backdrop-blur-md lg:max-w-[540px]">
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/35 bg-[#061529]/75 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide text-teal-200 backdrop-blur-md"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-teal-400" />
                RehabGuard • Continuum Portal
              </motion.div>

              <TextReveal delay={0.05}>
                <h1 className="type-kinetic text-white drop-shadow-[0_6px_28px_rgba(2,10,24,0.6)]">
                  Recovery doesn&apos;t end at{' '}
                  <span className="bg-gradient-to-r from-teal-300 via-[#F0FDFA] to-emerald-300 bg-clip-text text-transparent">
                    discharge.
                  </span>
                </h1>
              </TextReveal>

              <TextReveal delay={0.14}>
                <p className="max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">
                  Connecting hospitals, clinicians and families throughout the journey from
                  surgery to independent mobility.
                </p>
              </TextReveal>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <MagneticAnchor
                  href="#chapter-anatomy"
                  onClick={(e) => {
                    e.preventDefault();
                    jumpToChapter('chapter-anatomy');
                  }}
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white shadow-saas-md hover:bg-teal-700"
                >
                  Explore the Journey
                  <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </MagneticAnchor>
                <MagneticLink
                  to="/how-it-works"
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 bg-[#061529]/65 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:border-teal-300/50 hover:bg-white/15"
                >
                  Discover RehabGuard
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </MagneticLink>
              </motion.div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-4 text-xs text-slate-300">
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
                  Clinician Console ({redAlerts} Red)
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
          </div>
        </section>

        {/* CHAPTER 1: ANATOMICAL EXPLORATION + LAYER INSPECTOR */}
        <section
          id="chapter-anatomy"
          className="flex min-h-[108vh] items-end pb-12 pt-24 lg:items-center lg:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel-dark pointer-events-auto max-w-xl space-y-5 rounded-3xl p-6 text-white sm:p-8 lg:max-w-[540px]">
              <div>
                <span className="type-eyebrow-dark inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" />
                  02 • Anatomical Exploration &amp; Post-Op Gap
                </span>
                <h2 className="type-editorial mt-2 text-white">
                  The journey home is only the beginning.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  The first 30 days after discharge determine joint recovery. Toggle layers below to
                  inspect the articulating tissues RehabGuard helps protect daily.
                </p>
              </div>

              {/* Concept 1 Anatomical Layer Inspector */}
              <div className="space-y-2.5 rounded-2xl border border-teal-400/25 bg-[#061529]/70 p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  Interactive Layer Inspector
                </p>
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Anatomical layers">
                  {LAYER_OPTIONS.map((layer) => {
                    const active = anatomyLayer === layer.id;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setAnatomyLayer(layer.id)}
                        className={`rounded-xl px-3 py-1.5 font-mono text-xs font-bold transition ${
                          active
                            ? 'bg-[#0F766E] text-white shadow-sm'
                            : 'border border-white/15 bg-white/5 text-slate-300 hover:border-teal-300/50 hover:text-white'
                        }`}
                      >
                        {layer.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{activeLayerMeta.summary}</p>
              </div>

              <div className="divide-y divide-white/10 border-t border-white/10">
                {GAP_FACTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-3 py-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs font-bold text-white sm:text-sm">{item.title}</h3>
                          <span className="font-mono text-[10px] text-teal-300">{item.day}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-300">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 2: ORTHOPEDIC SURGERY + EXPLODED IMPLANT */}
        <section
          id="chapter-surgery"
          className="flex min-h-[112vh] items-end pb-12 pt-24 lg:items-center lg:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel-dark pointer-events-auto max-w-xl space-y-5 rounded-3xl p-6 text-white sm:p-8 lg:max-w-[540px]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="type-eyebrow-dark">03 • Orthopedic Surgery &amp; Implant</span>
                  <h2 className="type-editorial mt-2 text-white">
                    Surgical Precision Meets Guided Continuity
                  </h2>
                </div>
                {surgeryOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setSurgeryOverride(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-teal-400/40 bg-[#0F766E]/30 px-2.5 py-1 font-mono text-[10px] font-semibold text-teal-200 hover:bg-[#0F766E]/55"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Sync to Scroll
                  </button>
                )}
              </div>

              <div className="space-y-2.5" role="tablist" aria-label="Surgical reconstruction stages">
                {SURGERY_STAGES.map((st, idx) => {
                  const active = activeSurgeryIdx === idx;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSurgeryOverride(st.progress)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-teal-400/70 bg-[#0F766E]/25 shadow-sm'
                          : 'border-white/10 bg-white/[0.04] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold ${
                            active ? 'bg-[#0F766E] text-white' : 'bg-white/10 text-teal-200'
                          }`}
                        >
                          {st.step}
                        </span>
                        <span className="text-sm font-bold text-white">{st.title}</span>
                      </div>
                      <p className="mt-1.5 pl-9 text-xs leading-relaxed text-slate-300">{st.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 3: PHYSIOTHERAPY + TACTILE 0°-120° ROM CONTROLLER */}
        <section
          id="chapter-physio"
          className="flex min-h-[112vh] items-end pb-12 pt-24 lg:items-center lg:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="pointer-events-auto max-w-xl space-y-5 lg:max-w-[540px]">
              <div className="glass-panel-dark rounded-3xl p-6 text-white">
                <span className="inline-flex items-center gap-1.5 type-eyebrow-dark">
                  <Stethoscope className="h-3.5 w-3.5" />
                  04 • Interactive Physiotherapy
                </span>
                <h2 className="type-editorial mt-2 text-white">
                  Every Degree of Flexion Measured at Home
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Drag the tactile goniometer arc below from 0° to 120°—or keep scrolling smoothly—to
                  articulate the lower-limb joint through recovery milestones.
                </p>
              </div>

              <TactileRomController
                currentDeg={displayedRomDeg}
                isManual={manualRomDeg !== null}
                onChangeDeg={(deg) => setManualRomDeg(deg)}
                onResetToScroll={() => setManualRomDeg(null)}
              />
            </div>
          </div>
        </section>

        {/* CHAPTER 4: CONNECTED CARE SPATIAL NETWORK */}
        <section
          id="chapter-care"
          className="flex min-h-[108vh] items-end pb-12 pt-24 lg:items-center lg:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel-dark pointer-events-auto max-w-xl space-y-5 rounded-3xl p-6 text-white sm:p-8 lg:max-w-[540px]">
              <div>
                <span className="type-eyebrow-dark">05 • Connected Care Network</span>
                <h2 className="type-editorial mt-2 text-white">
                  Four Stakeholders. One Shared Recovery Loop.
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  Click any spatial sphere in the 3D scene or pick a stakeholder below to trace
                  live data pathways.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {CARE_NODES.map((n) => {
                  const Icon = NODE_ICONS[n.id];
                  const active = activeCareNode === n.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setActiveCareNode(n.id)}
                      className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-teal-300/80 bg-[#0F766E]/30 text-white'
                          : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-teal-300/40'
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

              <div className="rounded-2xl border border-teal-400/30 bg-[#061529]/75 p-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  Active Node • {currentCareNode.role}
                </span>
                <h3 className="mt-1 text-base font-extrabold text-white">
                  {currentCareNode.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {currentCareNode.summary}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 5: CLINICAL MONITORING FLOATING DASHBOARDS */}
        <section
          id="chapter-monitoring"
          className="flex min-h-[108vh] items-end pb-12 pt-24 lg:items-center lg:py-20"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel-dark pointer-events-auto max-w-xl space-y-5 rounded-3xl p-6 text-white sm:p-8 lg:max-w-[540px]">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-[#061529]/90 px-3 py-1 font-mono text-[10px] font-semibold text-teal-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
                  Simulated Demonstration MVP Data • Not Real Clinical Records
                </span>
                <span className="block pt-1 type-eyebrow-dark">
                  06 • Floating 3D Clinical Monitoring
                </span>
                <h2 className="type-editorial text-white">
                  Deterministic Triage Before Complications Escalate
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-[#061529]/75 p-3.5">
                  <p className="font-mono text-[10px] font-bold uppercase text-teal-300">
                    Daily Check-In (Demo)
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-white">{patientName}</p>
                  <p className="mt-1 font-mono text-xs text-slate-300">
                    Walk {walkMinutes}/{walkTarget}m • Adh {adherencePct}%
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-[#061529]/75 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-300">
                      Demo Alert Queue
                    </span>
                    <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                      {redAlerts} Red Alert{redAlerts === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">
                    Day {postOpDay} of 90 • Physiotherapy milestones synced
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to="/clinician"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
                >
                  Open Clinician Console <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/caregiver"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/15"
                >
                  Caregiver Check-In Demo
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 6: BRIGHT ARCHITECTURAL HOME RECOVERY */}
        <section
          id="chapter-home"
          className="flex min-h-[112vh] items-end pb-16 pt-24 lg:items-center lg:py-24"
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="glass-panel-light pointer-events-auto max-w-xl space-y-5 rounded-3xl p-6 text-[#0B2545] sm:p-8 lg:max-w-[540px]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 type-eyebrow">
                    <Footprints className="h-3.5 w-3.5" />
                    07 • Bright Home Recovery Transition
                  </span>
                  <h2 className="type-editorial mt-2 text-[#0B2545]">
                    Safer Home Recovery. Greater Peace of Mind.
                  </h2>
                </div>
                {homeStageOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setHomeStageOverride(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#0F766E]/30 bg-[#F0FDFA] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F766E]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Sync
                  </button>
                )}
              </div>

              <p className="type-body text-slate-600">
                Follow the seamless daylight transition as daily coordinated guidance takes a
                recovering patient from supported walking to confident independence at home.
              </p>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {WALK_STAGES.map((st, idx) => {
                  const effHome =
                    homeStageOverride !== null
                      ? homeStageOverride
                      : Math.max(0, Math.min(1, (storyProgressRef.current - 0.87) / 0.13));
                  const isCurrent = Math.min(2, Math.floor(effHome * 3)) === idx;
                  return (
                    <button
                      key={st.label}
                      type="button"
                      onClick={() => setHomeStageOverride(st.progress)}
                      className={`w-full py-3.5 text-left transition ${
                        isCurrent ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0F766E]">
                          Phase 0{idx + 1} · {st.label}
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0F766E] ring-1 ring-[#0F766E]/25">
                            <Sparkles className="h-3 w-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{st.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
