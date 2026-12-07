import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  QrCode,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { StatusBanner } from '../components/shared/StatusBanner';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import {
  Button,
  ButtonLink,
  Card,
  Container,
  Input,
  Select,
} from '../components/ui';

export const PartnershipsPage: React.FC = () => {
  const [hospitalName, setHospitalName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [monthlySurgeries, setMonthlySurgeries] = useState('25–50');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    hospitalName?: string;
    contactPerson?: string;
    email?: string;
  }>({});
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldErrors = {};
    if (!hospitalName.trim()) errs.hospitalName = 'Hospital name is required.';
    if (!contactPerson.trim()) errs.contactPerson = 'Coordinator name is required.';
    if (!email.includes('@')) errs.email = 'Please enter a valid work email.';

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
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
      setFieldErrors({});
      setStatus({
        type: 'success',
        message: `Simulated pilot request logged for ${hospitalName} (${monthlySurgeries} monthly ortho discharges). In this academic MVP demo, no external CRM or hospital server is connected.`,
      });
      setHospitalName('');
      setContactPerson('');
      setEmail('');
    }, 220);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        badge="Hospital B2B2C Distribution"
        title="Partner with RehabGuard at Orthopedic Discharge"
        subtitle="Turn post-discharge uncertainty into structured recovery outcomes without adding EMR integration complexity or nursing burden."
      >
        <ButtonLink to="/clinician" variant="primary" size="md">
          Inspect Clinician Console
          <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </PageHeader>

      <Container className="space-y-12 py-16">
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
                <Card interactive padding="lg" className="group h-full">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-navy-900">{card.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {card.desc}
                  </p>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Card padding="lg" className="space-y-6 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-teal-600" />
              <h2 className="type-h3 text-navy-900">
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
                  <span className="h-fit rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-teal-200">
                    {step.week}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-navy-900">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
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
          </Card>

          <Card padding="lg" className="lg:col-span-6">
            <div className="mb-5 flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-teal-600" />
              <div>
                <h2 className="type-h3 text-navy-900">
                  Simulate Hospital Pilot Inquiry
                </h2>
                <p className="text-xs text-[#64748B]">
                  Demo workflow for hospital administrator &amp; orthopedic HOD evaluation
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Hospital / Orthopedic Center Name *"
                type="text"
                value={hospitalName}
                error={fieldErrors.hospitalName}
                onChange={(e) => {
                  setHospitalName(e.target.value);
                  if (fieldErrors.hospitalName)
                    setFieldErrors((f) => ({ ...f, hospitalName: undefined }));
                }}
                placeholder="e.g., Apex Orthopedic Institute"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Lead Surgeon / Coordinator *"
                  type="text"
                  value={contactPerson}
                  error={fieldErrors.contactPerson}
                  onChange={(e) => {
                    setContactPerson(e.target.value);
                    if (fieldErrors.contactPerson)
                      setFieldErrors((f) => ({ ...f, contactPerson: undefined }));
                  }}
                  placeholder="e.g., Dr. R. Deshmukh"
                />
                <Input
                  label="Work Email *"
                  type="email"
                  value={email}
                  error={fieldErrors.email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email)
                      setFieldErrors((f) => ({ ...f, email: undefined }));
                  }}
                  placeholder="ortho@hospital.example"
                />
              </div>

              <Select
                label="Monthly Orthopedic Discharges"
                value={monthlySurgeries}
                onChange={(e) => setMonthlySurgeries(e.target.value)}
              >
                <option value="10–25">10–25 surgeries / month</option>
                <option value="25–50">25–50 surgeries / month</option>
                <option value="50–100">50–100 surgeries / month</option>
                <option value="100+">100+ surgeries / month</option>
              </Select>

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

              <Button type="submit" loading={submitting} fullWidth size="lg">
                Submit Demo Pilot Inquiry
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </Card>
        </RevealSection>
      </Container>
    </div>
  );
};
