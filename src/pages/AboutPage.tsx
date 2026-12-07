import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  Building2,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

export const AboutPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        badge="About RehabGuard • IEB Minor Project 2026–27"
        title="Closing the Post-Discharge Blind Spot in Orthopedic Care"
        subtitle="Surgery happens in hours. Recovery takes 90 days. RehabGuard exists to make sure no post-operative patient walks home into an unmonitored gap."
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <RevealSection className="card-surface space-y-4 p-8 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Our Mission
            </span>
            <h2 className="text-2xl font-extrabold text-navy-900">
              Hospital-Anchored Recovery, Built for Indian Households
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Every year, hundreds of thousands of patients undergo Total Knee
              Replacements (TKR), Total Hip Replacements (THR), ACL reconstructions, and
              fracture fixations. While surgical quality inside top hospitals is
              world-class, the moment a patient is discharged on Day 3 or 4, structured
              visibility vanishes.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              In Indian households, daily care is frequently managed by an elderly spouse,
              an adult child juggling work, or a home attendant—while orthopedic surgeons
              and physiotherapists have no lightweight way to spot early red flags like
              rising pain, severe swelling, or dropped exercises before the next OPD
              review.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong>RehabGuard</strong> bridges that exact 30–90 day window using a
              three-portal coordination layer anchored at hospital discharge.
            </p>
          </RevealSection>

          <StaggerGrid className="space-y-4 lg:col-span-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Zero-Friction Caregiver Design',
                desc: 'Patients and caregivers should never wrestle with passwords or complex portals. One QR code unlocks the daily check-in.',
              },
              {
                icon: Activity,
                title: 'Deterministic Clinical Triage',
                desc: 'Red/Amber/Green rules surface urgent pain spikes or warning signs immediately so clinicians focus attention where it matters.',
              },
              {
                icon: HeartHandshake,
                title: 'Reassurance for Remote Families',
                desc: 'Structured daily summaries (like our 6 PM WhatsApp digest concept) replace anxious guesswork with calm clarity.',
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerItem key={pillar.title}>
                  <div className="card-surface card-hover flex gap-4 p-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-navy-900">{pillar.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>

        {/* Project Context Banner */}
        <RevealSection>
          <section className="rounded-2xl border border-slate-200 bg-navy-900 p-8 text-white">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="space-y-2 md:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
                <Award className="h-4 w-4" />
                Demonstration MVP Notice
              </div>
              <h3 className="text-xl font-bold">
                Built as an Academic Healthcare Startup Prototype (2026–27)
              </h3>
              <p className="text-sm text-slate-300">
                This web application demonstrates the end-to-end UX, clinical triage
                logic, and B2B2C hospital workflow for RehabGuard using fictional
                patient records and simulated integrations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
              <Link to="/how-it-works" className="btn-primary">
                See How It Works
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/partnerships"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <Building2 className="h-4 w-4" />
                Hospital Model
              </Link>
            </div>
          </div>
        </section>
        </RevealSection>
      </div>
    </div>
  );
};
