import React from 'react';
import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  exiting?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ exiting = false }) => {
  return (
    <div
      role="status"
      aria-label="Loading RehabGuard workspace"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy-950 text-white transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.16),transparent_55%)]" />
      <div className="relative flex flex-col items-center gap-5 px-6 text-center animate-fade-in">
        <BrandLogo size="lg" theme="dark" showTagline />
        <div className="w-52 overflow-hidden rounded-full bg-white/10 p-0.5">
          <div className="h-1.5 w-2/3 animate-pulse rounded-full bg-gradient-to-r from-teal-400 to-emerald-300" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
          Initializing Demonstration MVP • Fictional Cohort
        </p>
      </div>
    </div>
  );
};
