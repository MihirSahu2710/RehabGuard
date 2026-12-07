import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Clock,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useClinicalStore } from '../lib/clinicalStore';
import { RagBadge } from '../components/shared/RagBadge';
import { QrCard } from '../components/shared/QrCard';
import {
  AnimatedCounter,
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
  const redCount = patients.filter((p) => p.ragStatus === 'red').length;

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const cardParallaxY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  return (
    <div>
      {/* Hero Section with Animated Gradient, Text Reveal & Floating Parallax Dashboard Card */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white"
      >
        {/* Animated Aurora Gradients */}
        <motion.div
          style={{ y: bgParallaxY }}
          animate={{
            opacity: [0.55, 0.85, 0.55],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-24 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(23,139,131,0.34),transparent_65%)] blur-2xl"
        />
        <motion.div
          animate={{
            opacity: [0.25, 0.45, 0.25],
            x: [0, 24, 0],
          }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(230,244,241,0.14),transparent_70%)] blur-2xl"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-sm"
              >
                <ShieldCheck className="h-4 w-4 text-teal-300" />
                Hospital-Anchored Orthopedic Recovery • IEB Minor Project MVP
              </motion.div>

              <TextReveal delay={0.06}>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
                  Your Recovery.{' '}
                  <span className="bg-gradient-to-r from-teal-300 via-mint-100 to-emerald-300 bg-clip-text text-transparent">
                    Our Responsibility.
                  </span>
                </h1>
              </TextReveal>

              <TextReveal delay={0.14}>
                <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  RehabGuard bridges the critical{' '}
                  <strong className="text-white">30–90 day gap</strong> between orthopedic
                  hospital discharge and independent home mobility—connecting home
                  caregivers, clinicians, and families in one coordinated clinical
                  workspace.
                </p>
              </TextReveal>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: EASE_PREMIUM }}
                className="flex flex-wrap gap-3 pt-2"
              >
                <Link to="/caregiver" className="btn-primary group px-6 py-3 text-sm">
                  <QrCode className="h-4 w-4 transition-transform duration-150 group-hover:scale-110" />
                  Try Caregiver QR Portal
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/clinician"
                  className="group inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98]"
                >
                  <Stethoscope className="h-4 w-4 text-teal-300 transition-transform duration-150 group-hover:scale-110" />
                  Open Clinician Console
                </Link>
                <Link
                  to="/family"
                  className="group inline-flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-950/60 px-5 py-3 text-sm font-semibold text-teal-100 transition hover:bg-teal-900/60 active:scale-[0.98]"
                >
                  <Users className="h-4 w-4 transition-transform duration-150 group-hover:scale-110" />
                  Family Digest
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.3 }}
                className="grid grid-cols-3 gap-6 border-t border-white/10 pt-6 sm:max-w-lg tabular-nums"
              >
                <div>
                  <p className="font-mono text-2xl font-extrabold text-teal-300">
                    30–<AnimatedCounter value={90} suffix="d" />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Post-op gap bridged</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-extrabold text-white">0 Login</p>
                  <p className="mt-0.5 text-xs text-slate-400">QR caregiver check-in</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-extrabold text-emerald-300">
                    <AnimatedCounter value={4000} prefix="₹" formatIndian />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">90-day bundle avg.</p>
                </div>
              </motion.div>
            </div>

            {/* Floating Dashboard Card with Subtle Parallax */}
            <motion.div
              style={{ y: cardParallaxY }}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_PREMIUM }}
              className="lg:col-span-5"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="rounded-3xl border border-white/15 bg-white/95 p-6 text-slate-900 shadow-saas-lg backdrop-blur-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                      Live Demo Workspace
                    </p>
                    <p className="text-base font-extrabold text-navy-900">
                      Post-Op Coordination Loop
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 font-mono text-xs font-bold text-rose-700 tabular-nums">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                    {redCount} Red Alert{redCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {patients.slice(0, 3).map((p) => (
                    <Link
                      key={p.id}
                      to={`/f/${p.token}`}
                      className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-mint-50 hover:shadow-saas-xs"
                    >
                      <div>
                        <p className="text-sm font-bold text-navy-900 group-hover:text-teal-800">
                          {p.name}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {p.surgeryType} • Day {p.postOpDay}
                        </p>
                      </div>
                      <RagBadge status={p.ragStatus} size="sm" />
                    </Link>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-teal-200/80 bg-mint-100/80 p-3.5 text-xs text-navy-900">
                  <div className="flex items-center gap-2 font-bold">
                    <MessageCircle className="h-4 w-4 text-teal-700" />
                    6:00 PM WhatsApp Digest Preview Ready
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    Submit a daily update in the Caregiver Portal and watch Clinician
                    RAG alerts &amp; the Family digest update immediately.
                  </p>
                </div>
              </motion.div>
            </motion.div>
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
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70 transition-transform duration-200 group-hover:scale-105">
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

      {/* Demo QR & Business Model Snapshot */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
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
