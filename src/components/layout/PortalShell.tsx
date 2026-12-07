import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Menu,
  QrCode,
  RefreshCw,
  RotateCcw,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useClinicalStore } from '../../lib/clinicalStore';
import { BrandLogo } from '../shared/BrandLogo';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

interface PortalShellProps {
  portalName: string;
  portalBadge: string;
  activePortal: 'caregiver' | 'clinician' | 'family';
  activePatientId?: string;
  onSelectPatient?: (patientId: string, token: string) => void;
  onSimulateRefresh?: () => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

const PORTAL_ITEMS = [
  {
    key: 'clinician' as const,
    label: 'Clinician Triage',
    to: '/clinician',
    icon: Stethoscope,
  },
  {
    key: 'caregiver' as const,
    label: 'Caregiver QR',
    to: '/caregiver',
    icon: QrCode,
  },
  {
    key: 'family' as const,
    label: 'Family Digest',
    to: '/family',
    icon: Users,
  },
];

export const PortalShell: React.FC<PortalShellProps> = ({
  portalName,
  portalBadge,
  activePortal,
  activePatientId,
  onSelectPatient,
  onSimulateRefresh,
  headerActions,
  children,
}) => {
  const { patients, alerts, resetDemoData } = useClinicalStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const openAlertsCount = alerts.filter((a) => a.status !== 'resolved').length;

  const handlePatientClick = (id: string, token: string) => {
    setMobileDrawerOpen(false);
    if (onSelectPatient) {
      onSelectPatient(id, token);
      return;
    }
    if (activePortal === 'caregiver') navigate(`/c/${token}`);
    else if (activePortal === 'family') navigate(`/f/${token}`);
    else navigate('/clinician');
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-navy-950 text-slate-300">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <Link to="/" className="flex items-center text-white">
            <BrandLogo
              size="sm"
              theme="dark"
              showTagline={false}
              iconOnly={collapsed && !mobile}
            />
          </Link>

          {!mobile ? (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="px-3 py-4">
          {(!collapsed || mobile) && (
            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Portals
            </p>
          )}
          <nav className="space-y-1">
            {PORTAL_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePortal === item.key;
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  onClick={() => setMobileDrawerOpen(false)}
                  title={item.label}
                  className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'text-teal-300'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={mobile ? 'portal-active-mobile' : 'portal-active-desktop'}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-teal-600/20 ring-1 ring-inset ring-teal-500/35"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-white'
                      }`}
                    />
                    {(!collapsed || mobile) && <span>{item.label}</span>}
                  </span>
                  {(!collapsed || mobile) && item.key === 'clinician' && openAlertsCount > 0 && (
                    <span className="relative z-10 rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                      {openAlertsCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {(!collapsed || mobile) && (
          <div className="border-t border-white/10 px-3 py-4">
            <div className="mb-2 flex items-center justify-between px-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Sample Cohort ({patients.length})
              </p>
              <span className="text-[10px] text-slate-500">Fictional</span>
            </div>
            <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
              {patients.map((p) => {
                const selected = activePatientId === p.id;
                const dotColor =
                  p.ragStatus === 'red'
                    ? 'bg-rose-500 animate-pulse'
                    : p.ragStatus === 'amber'
                    ? 'bg-amber-400'
                    : 'bg-emerald-400';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePatientClick(p.id, p.token)}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition ${
                      selected
                        ? 'bg-white/10 text-white font-semibold'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-500">
                      D{p.postOpDay}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(!collapsed || mobile) && (
          <div className="border-t border-white/10 px-3 py-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                <span className="text-[11px] font-semibold text-white">
                  Orthopedic Demo Ward
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                90-Day Recovery Bundle • Local Sync
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-3 space-y-1.5">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {(!collapsed || mobile) && <span>Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-teal-300"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          {(!collapsed || mobile) && <span>Reset Demo Data</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside
        className={`hidden shrink-0 border-r border-slate-200/80 transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: EASE_PREMIUM }}
              className="relative z-10 w-72 max-w-[85vw]"
            >
              <SidebarContent mobile />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 glass-header">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
                aria-label="Open workspace menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-navy-900">
                    {portalName}
                  </span>
                  <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800 sm:inline-flex">
                    {portalBadge}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 xl:inline-flex">
                <Activity className="h-3 w-3 text-teal-600" />
                Demo MVP • Fictional Data
              </span>
              {onSimulateRefresh && (
                <button
                  type="button"
                  onClick={onSimulateRefresh}
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy-900 active:scale-95"
                  title="Preview loading skeleton state"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              )}
              {headerActions}
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-10 border-t border-slate-200/80 bg-white/80 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="font-bold text-navy-900">RehabGuard</span>
              <span>•</span>
              <span>Your Recovery. Our Responsibility.</span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                Demonstration MVP (Fictional Data)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/" className="hover:text-teal-700 transition-colors">
                Home
              </Link>
              <Link to="/how-it-works" className="hover:text-teal-700 transition-colors">
                How It Works
              </Link>
              <Link to="/pricing" className="hover:text-teal-700 transition-colors">
                Pricing
              </Link>
              <Link to="/contact" className="hover:text-teal-700 transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
