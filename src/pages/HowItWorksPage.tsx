import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Hospital,
  MessageCircle,
  QrCode,
  Sliders,
  Stethoscope,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { QrCard } from '../components/shared/QrCard';
import { RagBadge } from '../components/shared/RagBadge';
import { useClinicalStore } from '../lib/clinicalStore';
import { evaluateRagStatus } from '../lib/ragEngine';
import { SwellingLevel } from '../types/clinical';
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

  const [simPain, setSimPain] = useState(2);
  const [simSwelling, setSimSwelling] = useState<SwellingLevel>('mild');
  const [simExercises, setSimExercises] = useState(4);
  const [simRedFlag, setSimRedFlag] = useState(false);

  const simEval = evaluateRagStatus({
    id: 'sim',
    patientId: 'sim',
    date: '2026-12-08',
    postOpDay: 18,
    completedExerciseIds: Array.from({ length: simExercises }, (_, i) => `ex-${i}`),
    totalPrescribed: 4,
    walkingMinutes: 20,
    walkingTargetMinutes: 20,
    mobilityAid: 'Walker',
    painScore: simPain,
    swellingLevel: simSwelling,
    redFlags: simRedFlag ? ['calf_pain'] : [],
    caregiverNote: '',
    loggedBy: 'Simulator',
    loggedAt: 'Now',
  });

  return (
    <div>
      <PageHeader
        badge="Clinical & Caregiver Architecture"
        title="How RehabGuard Coordinates Days 1 to 90"
        subtitle="A frictionless closed-loop system linking bedside caregivers, hospital orthopedic teams, and remote family members."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-16 sm:px-6 lg:px-8">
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

        {/* Interactive RAG Rules Simulator + Live QR Card */}
        <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="card-surface space-y-5 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Stethoscope className="h-5 w-5 text-teal-600" />
                <h2 className="text-xl font-bold text-navy-900">
                  Interactive RAG Triage Rules Simulator
                </h2>
              </div>
              <RagBadge status={simEval.status} />
            </div>
            <p className="text-sm text-slate-600">
              Adjust inputs below to test how RehabGuard&apos;s deterministic rule
              engine classifies daily caregiver updates in real time:
            </p>

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1">
                    <Sliders className="h-3.5 w-3.5 text-teal-600" />
                    Pain Score
                  </span>
                  <span className="font-mono text-navy-900">{simPain}/10</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={simPain}
                  onChange={(e) => setSimPain(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-teal-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Exercises Done</span>
                  <span className="font-mono text-navy-900">{simExercises}/4</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={simExercises}
                  onChange={(e) => setSimExercises(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-teal-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Swelling Level
                </label>
                <select
                  value={simSwelling}
                  onChange={(e) => setSimSwelling(e.target.value as SwellingLevel)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900"
                >
                  <option value="none">None</option>
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setSimRedFlag((v) => !v)}
                  className={`min-h-[36px] w-full rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    simRedFlag
                      ? 'border-rose-500 bg-rose-50 text-rose-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Calf Pain Red Flag: {simRedFlag ? 'YES' : 'NO'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-teal-200 bg-mint-50 px-4 py-3 text-xs text-navy-900">
              <strong>Evaluated Output:</strong> {simEval.reason}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/caregiver" className="btn-primary text-xs">
                <ClipboardCheck className="h-4 w-4" />
                Test in Live Caregiver Portal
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
