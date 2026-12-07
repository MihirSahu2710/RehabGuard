import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, GraduationCap, HeartPulse, LineChart } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/motion/MotionPrimitives';

const TEAM_MEMBERS = [
  {
    name: 'Mihir Sahu',
    role: 'Product Architecture & Full-Stack Engineering',
    focus: 'Clinical workflow design, QR caregiver UX, RAG triage engine & React platform.',
    initials: 'MS',
    icon: Code2,
  },
  {
    name: 'Clinical Workflow Track',
    role: 'Orthopedic Protocol & Physiotherapy Research',
    focus: 'Mapped Days 1–90 TKR, THR & ACL milestones, pain/swelling thresholds, and follow-up cadence.',
    initials: 'CW',
    icon: HeartPulse,
  },
  {
    name: 'B2B2C Strategy Track',
    role: 'Hospital Distribution & Unit Economics',
    focus: 'Structured the ₹4,000 90-Day Recovery Bundle and ₹499–999/mo continuity model.',
    initials: 'BS',
    icon: LineChart,
  },
];

export const TeamPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        badge="IEB Minor Project 2026–27"
        title="The Team Behind RehabGuard"
        subtitle="Built for the Innovation & Entrepreneurship Bootcamp (IEB) Minor Project 2026–27 to reimagine post-operative orthopedic recovery coordination in India."
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => {
            const Icon = member.icon;
            return (
              <StaggerItem key={member.name}>
                <div className="card-surface card-hover group h-full p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-teal-700 font-bold text-white transition-transform duration-200 group-hover:scale-105">
                      {member.initials}
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h2 className="mt-5 text-lg font-extrabold text-navy-900">
                    {member.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-bold uppercase tracking-wide text-teal-700">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {member.focus}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <RevealSection>
          <section className="card-surface flex flex-col justify-between gap-6 p-8 md:flex-row md:items-center">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
              <GraduationCap className="h-4 w-4" />
              Academic &amp; Startup Validation Scope
            </div>
            <h3 className="text-xl font-extrabold text-navy-900">
              Built to Demonstrate Real Clinical Empathy &amp; Scalable Design
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              This project focuses on practical healthcare adoption: removing login friction
              for elderly caregivers, giving clinicians actionable Red/Amber/Green signals,
              and keeping families informed without noisy phone tag.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/caregiver" className="btn-primary">
              Launch Live MVP
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Team
            </Link>
          </div>
        </section>
        </RevealSection>
      </div>
    </div>
  );
};
