import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, QrCode, Stethoscope, Users } from 'lucide-react';
import { BrandLogo } from '../components/shared/BrandLogo';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center animate-slide-up">
      <BrandLogo size="md" showTagline />

      <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 font-mono text-xs font-bold text-teal-800">
        <Compass className="h-3.5 w-3.5" />
        404 • Route Not Found
      </div>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
        We couldn&apos;t find that RehabGuard page
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
        The link you followed may have moved or belongs to an expired QR token. Return
        to the home page or jump directly into one of our three demonstration portals.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary px-6 py-3">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link to="/contact" className="btn-secondary px-6 py-3">
          Contact Demo Team
        </Link>
      </div>

      <div className="mt-12 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
        {[
          {
            title: 'Caregiver QR Portal',
            desc: 'Zero-login daily check-in',
            to: '/caregiver',
            icon: QrCode,
          },
          {
            title: 'Clinician Console',
            desc: 'Red/Amber/Green triage',
            to: '/clinician',
            icon: Stethoscope,
          },
          {
            title: 'Family Portal',
            desc: 'Progress & 6 PM digest',
            to: '/family',
            icon: Users,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="card-surface card-hover flex items-start gap-3 p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-navy-900">{card.title}</p>
                <p className="text-xs text-slate-500">{card.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
