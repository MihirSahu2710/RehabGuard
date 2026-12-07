import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useClinicalStore } from '../../lib/clinicalStore';
import { BrandLogo } from '../shared/BrandLogo';

export const Footer: React.FC = () => {
  const { resetDemoData } = useClinicalStore();
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    resetDemoData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <footer className="border-t border-slate-200 bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="inline-block">
              <BrandLogo size="md" theme="dark" showTagline />
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              Hospital-anchored post-operative orthopedic recovery coordination
              platform bridging the 30–90 day home recovery gap.
            </p>
            <div className="rounded-xl border border-slate-700/80 bg-navy-800/80 p-3 text-[11px] text-slate-300">
              <strong className="text-teal-300">Demonstration MVP:</strong> Uses
              fictional patient data only. WhatsApp digests, QR workflows, and
              hospital records are simulated for academic evaluation.
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
              Interactive Portals
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/caregiver" className="hover:text-teal-400 transition-colors">
                  Caregiver QR Portal
                </Link>
              </li>
              <li>
                <Link to="/clinician" className="hover:text-teal-400 transition-colors">
                  Clinician Triage Dashboard
                </Link>
              </li>
              <li>
                <Link to="/family" className="hover:text-teal-400 transition-colors">
                  Family Recovery Portal
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-teal-400 transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
              Platform &amp; Business
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-teal-400 transition-colors">
                  Pricing (₹4,000 Bundle)
                </Link>
              </li>
              <li>
                <Link to="/partnerships" className="hover:text-teal-400 transition-colors">
                  Hospital Partnerships
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-teal-400 transition-colors">
                  Founding Team
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-400 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Demo Controls
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Changes submitted across Caregiver and Clinician portals are saved
              locally in your browser. Reset anytime to restore baseline sample cases.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-navy-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-teal-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Demo Data
            </button>
            {resetDone && (
              <p className="text-xs font-medium text-emerald-400">
                Sample data restored to baseline.
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026–27 RehabGuard • IEB Minor Project Prototype</p>
          <p>Fictional Demo Data • No Live Clinical Integrations Connected</p>
        </div>
      </div>
    </footer>
  );
};
