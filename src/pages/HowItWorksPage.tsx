import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Hospital,
  MessageCircle,
  QrCode,
  Stethoscope,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { QrCard } from '../components/shared/QrCard';
import { useClinicalStore } from '../lib/clinicalStore';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

const STEPS = [
  {
    step: '01',
    icon: Hospital,
    title: 'Hospital Discharge Enrollment',
    desc: 'At discharge, the orthopedic ward nurse or coordinator enrolls the patient into the 90-Day Recovery Bundle and prints or shares a unique Discharge QR Card.',
    linkLabel: 'Enroll Demo Patient',
    to: '/clinician',
  },
  {
    step: '02',
    icon: QrCode,
    title: 'Zero-Login Caregiver QR Check-In',
    desc: 'At home, the spouse, child, or attendant scans the QR code—no app download or password needed—and logs completed exercises, walking minutes, pain (0–10), and swelling.',
    linkLabel: 'Try Caregiver Portal',
    to: '/caregiver',
  },
  {
    step: '03',
    icon: Activity,
    title: 'Automated RAG Clinical Triage',
    desc: 'Every update runs through deterministic Red/Amber/Green rules. Pain ≥7, severe swelling, or red-flag symptoms immediately raise a Red clinical alert.',
    linkLabel: 'Inspect RAG Triage',
    to: '/clinician',
  },
  {
    step: '04',
    icon: MessageCircle,
    title: '6:00 PM Family Digest & Follow-Ups',
    desc: 'Physiotherapists log tele-rehab or home check-ins while family members view daily adherence rings, walking trends, and a simulated 6:00 PM WhatsApp summary.',
    linkLabel: 'View Family Portal',
    to: '/family',
  },
];

export const HowItWorksPage: React.FC = () => {
  const { patients } = useClinicalStore();
  const demoPatient = patients[0];

  return (
    <div>
      <PageHeader
        badge="Clinical & Caregiver Architecture"
        title="How RehabGuard Coordinates Days 1 to 90"
        subtitle="A frictionless closed-loop system linking bedside caregivers, hospital orthopedic teams, and remote family members."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* 4-Step Pipeline */}
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.step}>
                <div className="card-surface card-hover group flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-teal-700">
                        STEP {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-transform duration-200 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-navy-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                  <Link
                    to={item.to}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800"
                  >
                    {item.linkLabel}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* RAG Rules Table + Live QR Card */}
        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="card-surface p-6 lg:col-span-7">
            <div className="mb-4 flex items-center gap-2.5">
              <Stethoscope className="h-5 w-5 text-teal-600" />
              <h2 className="text-xl font-bold text-navy-900">
                Red / Amber / Green Triage Rules Engine
              </h2>
            </div>
            <p className="mb-5 text-sm text-slate-600">
              RehabGuard avoids black-box guesswork by applying transparent,
              protocol-driven post-op triage thresholds on every daily caregiver check-in:
            </p>

            <div className="space-y-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-sm font-bold text-rose-800">
                  RED — Urgent Clinical Review
                </p>
                <p className="mt-1 text-xs text-rose-900">
                  Triggered when Pain ≥ 7/10, Swelling is Severe, or red flags (Fever,
                  Wound drainage, Calf pain, Sudden numbness) are reported.
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <p className="text-sm font-bold text-amber-900">
                  AMBER — Physiotherapist Monitor
                </p>
                <p className="mt-1 text-xs text-amber-900">
                  Triggered when Pain is 4–6/10, Swelling is Moderate, or daily exercise
                  adherence drops below 60%.
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-sm font-bold text-emerald-800">
                  GREEN — Recovery On Track
                </p>
                <p className="mt-1 text-xs text-emerald-900">
                  Pain ≤ 3/10, None/Mild swelling, ≥ 60% exercise completion, and no
                  warning symptoms. Feeds a reassuring 6 PM Family Digest.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/caregiver" className="btn-primary text-xs">
                <ClipboardCheck className="h-4 w-4" />
                Test Triggering a Red/Green Update
              </Link>
              <Link to="/clinician" className="btn-secondary text-xs">
                <CheckCircle2 className="h-4 w-4" />
                View Clinician Alert Queue
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            {demoPatient && <QrCard patient={demoPatient} />}
          </div>
        </RevealSection>
      </div>
    </div>
  );
};
