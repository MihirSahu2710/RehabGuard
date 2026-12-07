import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Loader2,
  QrCode,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/shared/PageHeader';
import { StatusBanner } from '../components/shared/StatusBanner';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

export const PartnershipsPage: React.FC = () => {
  const [hospitalName, setHospitalName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [monthlySurgeries, setMonthlySurgeries] = useState('25–50');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalName.trim() || !contactPerson.trim() || !email.includes('@')) {
      setStatus({
        type: 'error',
        message:
          'Please enter the hospital name, coordinator name, and a valid work email address.',
      });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStatus({
        type: 'success',
        message: `Simulated pilot request logged for ${hospitalName} (${monthlySurgeries} monthly ortho discharges). In this academic MVP demo, no external CRM or hospital server is connected.`,
      });
      setHospitalName('');
      setContactPerson('');
      setEmail('');
    }, 280);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        badge="Hospital B2B2C Distribution"
        title="Partner with RehabGuard at Orthopedic Discharge"
        subtitle="Turn post-discharge uncertainty into structured recovery outcomes without adding EMR integration complexity or nursing burden."
      >
        <Link to="/clinician" className="btn-primary">
          Inspect Clinician Console
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: QrCode,
              title: 'Zero IT Integration Required',
              desc: 'Deploy in 48 hours using standalone Discharge QR Packets. Works alongside any existing hospital billing or discharge workflow.',
            },
            {
              icon: TrendingUp,
              title: 'Earlier Complication Visibility',
              desc: 'Surfaces DVT warning signs, severe swelling, or pain spikes before patients silently drop out or seek emergency care elsewhere.',
            },
            {
              icon: ShieldCheck,
              title: 'Co-Branded Patient Trust',
              desc: 'Families receive daily recovery visibility anchored to your hospital brand—strengthening surgeon reputation and referrals.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <div className="card-surface card-hover group h-full p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-navy-900">{card.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="card-surface space-y-6 p-7 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-teal-600" />
              <h2 className="text-xl font-bold text-navy-900">
                30-Day Orthopedic Ward Pilot Blueprint
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  week: 'Week 1',
                  title: 'Protocol Alignment & QR Kit Setup',
                  detail:
                    'Configure surgeon-approved TKR/THR/ACL exercise templates and co-branded discharge cards.',
                },
                {
                  week: 'Week 2',
                  title: 'Discharge Desk & Physio Onboarding',
                  detail:
                    '15-minute training for ward coordinators and physiotherapy staff on RAG alert triage.',
                },
                {
                  week: 'Weeks 3–4',
                  title: 'First 20 Discharged Patients Tracked',
                  detail:
                    'Evaluate caregiver check-in completion, early Amber/Red interventions, and family satisfaction.',
                },
              ].map((step) => (
                <div
                  key={step.week}
                  className="flex gap-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-4"
                >
                  <span className="h-fit rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-teal-300">
                    {step.week}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
              <CheckCircle2 className="h-4 w-4" />
              Designed for B2B2C distribution at ₹4,000 average 90-day bundle pricing
            </div>
          </div>

          <div className="card-surface p-7 lg:col-span-6">
            <div className="mb-5 flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-teal-600" />
              <div>
                <h2 className="text-xl font-bold text-navy-900">
                  Simulate Hospital Pilot Inquiry
                </h2>
                <p className="text-xs text-slate-500">
                  Demo workflow for hospital administrator &amp; orthopedic HOD evaluation
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Hospital / Orthopedic Center Name *
                </label>
                <input
                  type="text"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="e.g., Apex Orthopedic Institute"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Lead Surgeon / Coordinator *
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="e.g., Dr. R. Deshmukh"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ortho@hospital.example"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Monthly Orthopedic Discharges
                </label>
                <select
                  value={monthlySurgeries}
                  onChange={(e) => setMonthlySurgeries(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                >
                  <option value="10–25">10–25 surgeries / month</option>
                  <option value="25–50">25–50 surgeries / month</option>
                  <option value="50–100">50–100 surgeries / month</option>
                  <option value="100+">100+ surgeries / month</option>
                </select>
              </div>

              {status && (
                <StatusBanner
                  type={status.type}
                  title={
                    status.type === 'success'
                      ? 'Demo Pilot Request Recorded'
                      : 'Validation Error'
                  }
                  message={status.message}
                  onDismiss={() => setStatus(null)}
                />
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Logging Pilot Request...
                  </>
                ) : (
                  <>
                    Submit Demo Pilot Inquiry
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
