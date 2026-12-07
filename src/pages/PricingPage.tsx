import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import {
  AnimatedCounter,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

export const PricingPage: React.FC = () => {
  const [monthlyDischarges, setMonthlyDischarges] = useState(40);
  const [continuityAdoption, setContinuityAdoption] = useState(35);

  const bundleRevenue = monthlyDischarges * 4000;
  const continuityPatients = Math.round((monthlyDischarges * continuityAdoption) / 100);
  const monthlyContinuityRev = continuityPatients * 749;

  return (
    <div>
      <PageHeader
        badge="Transparent B2B2C Economics"
        title="Accessible Recovery Bundles for Families. Recurring Value for Hospitals."
        subtitle="Anchored at orthopedic discharge with a single 90-day bundle, followed by optional monthly mobility continuity."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* Pricing Tiers */}
        <StaggerGrid className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Tier 1: 90-Day Bundle */}
          <StaggerItem className="flex">
            <div className="card-surface card-hover relative flex w-full flex-col justify-between border-2 border-teal-500 p-7 shadow-md">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                Core Flagship Plan
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy-900">
                90-Day Recovery Bundle
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Distributed via partner hospital discharge desk
              </p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-navy-900">
                  ₹4,000
                </span>
                <span className="text-xs font-medium text-slate-500">
                  avg. one-time / 90 days
                </span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Bedside QR Discharge Packet (no caregiver login)',
                  'Daily exercise, walking, pain & swelling logs',
                  'Clinician Red/Amber/Green triage monitoring',
                  'Scheduled physiotherapist follow-up tracking',
                  'Automated 6:00 PM Family Digest summary',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link to="/caregiver" className="btn-primary mt-8 w-full">
              Try Bundle Demo Flow
              <ArrowRight className="h-4 w-4" />
            </Link>
            </div>
          </StaggerItem>

          {/* Tier 2: Continuity Subscription */}
          <StaggerItem className="flex">
            <div className="card-surface card-hover flex w-full flex-col justify-between p-7">
            <div>
              <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-800">
                Post-Day 90 Retention
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-navy-900">
                Continuity Subscription
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                For long-term joint strength &amp; confidence beyond Day 90
              </p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-navy-900">
                  ₹499–999
                </span>
                <span className="text-xs font-medium text-slate-500">/ month</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Progressive Phase 3+ mobility & balance routines',
                  'Bi-weekly or monthly physiotherapist check-ins',
                  'Longitudinal walking & pain trend reports',
                  'Continued family digest visibility',
                  'Flexible tiering based on tele-rehab frequency',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link to="/family" className="btn-secondary mt-8 w-full">
              Explore Continuity View
            </Link>
            </div>
          </StaggerItem>

          {/* Tier 3: Hospital B2B2C */}
          <StaggerItem className="flex">
            <div className="flex w-full flex-col justify-between rounded-2xl border border-navy-800 bg-navy-900 p-7 text-white shadow-saas-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-saas-lg">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-teal-300">
                <Building2 className="h-3.5 w-3.5" />
                Hospital B2B2C Partner
              </span>
              <h2 className="mt-4 text-xl font-extrabold">
                Hospital Orthopedic Department
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Co-branded discharge recovery coordination
              </p>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-extrabold text-teal-300">
                  Revenue Share
                </span>
                <span className="text-xs text-slate-400">or wholesale bundle</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {[
                  'Zero EMR / IT integration needed to start',
                  'Multi-surgeon & physiotherapist triage console',
                  'Custom hospital branding on QR packets',
                  'Early detection of complications & readmissions',
                  'Dedicated 30-day orthopedic ward pilot support',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link to="/partnerships" className="btn-primary mt-8 w-full">
              Request Hospital Pilot
              <ArrowRight className="h-4 w-4" />
            </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>

        {/* Interactive B2B2C Unit Economics Simulator */}
        <RevealSection>
          <section className="card-surface p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Interactive Business Model Calculator (Illustrative)
              </span>
              <h3 className="text-2xl font-extrabold text-navy-900">
                Hospital B2B2C Cohort Estimator
              </h3>
              <p className="text-sm text-slate-600">
                Adjust monthly orthopedic discharges and continuity conversion to explore
                how a single mid-sized orthopedic unit scales RehabGuard.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Monthly Orthopedic Discharges</span>
                    <span className="font-mono text-teal-700">
                      {monthlyDischarges} patients/mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={150}
                    step={5}
                    value={monthlyDischarges}
                    onChange={(e) => setMonthlyDischarges(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-teal-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Post-90d Continuity Plan Conversion</span>
                    <span className="font-mono text-teal-700">
                      {continuityAdoption}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={70}
                    step={5}
                    value={continuityAdoption}
                    onChange={(e) => setContinuityAdoption(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-teal-600"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-teal-200 bg-mint-100/70 p-5">
                <p className="text-xs font-bold uppercase text-teal-800">
                  Monthly 90-Day Bundle GMV
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={bundleRevenue} prefix="₹" formatIndian />
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {monthlyDischarges} discharges × ₹4,000 avg.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase text-navy-700">
                  Added Continuity MRR
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-navy-900 tabular-nums">
                  <AnimatedCounter value={monthlyContinuityRev} prefix="₹" formatIndian />
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {continuityPatients} continuing patients × ₹749 blended avg.
                </p>
              </div>
            </div>
          </div>
        </section>
        </RevealSection>

        {/* Plan Comparison Table */}
        <RevealSection>
          <section className="card-surface overflow-hidden">
            <div className="border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-extrabold text-navy-900">
                Bundle vs. Continuity Feature Comparison
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Capability</th>
                    <th className="px-6 py-3">90-Day Bundle (₹4,000)</th>
                    <th className="px-6 py-3">Continuity (₹499–999/mo)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {[
                    ['No-Login Caregiver QR Access', 'Included (Days 1–90)', 'Continued'],
                    ['Clinician RAG Triage & Alerts', 'Full Cohort Access', 'Monthly Check-In'],
                    ['6:00 PM Family Digest Preview', 'Daily Simulated Summary', 'Weekly / Monthly'],
                    ['Progressive Strength Routines', 'Phases 1–3 Core', 'Long-Term Mobility'],
                  ].map(([cap, b, c]) => (
                    <tr key={cap}>
                      <td className="px-6 py-3.5 font-semibold text-navy-900">{cap}</td>
                      <td className="px-6 py-3.5 text-teal-800 font-medium">{b}</td>
                      <td className="px-6 py-3.5 text-slate-600">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </RevealSection>
      </div>
    </div>
  );
};
