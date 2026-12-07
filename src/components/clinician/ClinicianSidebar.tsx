import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  QrCode,
  RotateCcw,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

export type ClinicianSection =
  | 'overview'
  | 'all-patients'
  | 'red-alerts'
  | 'amber-alerts'
  | 'green-patients'
  | 'analytics'
  | 'follow-ups'
  | 'settings';

interface ClinicianSidebarProps {
  activeSection: ClinicianSection;
  onSelectSection: (section: ClinicianSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    total: number;
    red: number;
    amber: number;
    green: number;
    openAlerts: number;
    pendingFollowUps: number;
  };
  onResetDemo: () => void;
  resetDone: boolean;
}

export const ClinicianSidebar: React.FC<ClinicianSidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  onResetDemo,
  resetDone,
}) => {
  const prefersReduced = useReducedMotion();

  const navItems: Array<{
    id: ClinicianSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    badgeTone?: 'red' | 'amber' | 'green' | 'neutral';
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'all-patients',
      label: 'All Patients',
      icon: Users,
      badge: counts.total,
      badgeTone: 'neutral',
    },
    {
      id: 'red-alerts',
      label: 'Red Alerts',
      icon: AlertOctagon,
      badge: counts.red,
      badgeTone: 'red',
    },
    {
      id: 'amber-alerts',
      label: 'Amber Alerts',
      icon: AlertTriangle,
      badge: counts.amber,
      badgeTone: 'amber',
    },
    {
      id: 'green-patients',
      label: 'Green Patients',
      icon: ShieldCheck,
      badge: counts.green,
      badgeTone: 'green',
    },
    { id: 'analytics', label: 'Recovery Analytics', icon: Activity },
    {
      id: 'follow-ups',
      label: 'Follow-ups',
      icon: CalendarClock,
      badge: counts.pendingFollowUps,
      badgeTone: 'neutral',
    },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const badgeStyles: Record<string, string> = {
    red: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    green: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    neutral: 'bg-white/10 text-slate-300 border-white/15',
  };

  const renderSidebarBody = (isMobile: boolean) => {
    const compact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col justify-between bg-navy-950 text-slate-300">
        <div>
          {/* Brand Row */}
          <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
            <Link to="/" className="flex items-center text-white">
              <BrandLogo
                size="sm"
                theme="dark"
                showTagline={false}
                iconOnly={compact}
              />
            </Link>

            {!isMobile ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:inline-flex"
                aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {compact ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onCloseMobile}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close clinician navigation"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Primary Clinical Navigation */}
          <div className="px-3 py-4">
            {!compact && (
              <p className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Clinical Console
              </p>
            )}
            <nav aria-label="Clinician dashboard navigation" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectSection(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    title={item.label}
                    className={`group relative flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-teal-500/15 text-teal-300 ring-1 ring-inset ring-teal-500/30'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-teal-300'
                            : item.id === 'red-alerts'
                            ? 'text-rose-400'
                            : item.id === 'amber-alerts'
                            ? 'text-amber-400'
                            : 'text-slate-400 group-hover:text-white'
                        }`}
                      />
                      {!compact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!compact && item.badge !== undefined && (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          badgeStyles[item.badgeTone ?? 'neutral']
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Connected Demo Portals */}
          {!compact && (
            <div className="border-t border-white/10 px-3 py-4">
              <p className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Connected Portals
              </p>
              <div className="space-y-1">
                <Link
                  to="/caregiver"
                  className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <QrCode className="h-4 w-4 text-teal-400" />
                  Caregiver QR Portal
                </Link>
                <Link
                  to="/family"
                  className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <Users className="h-4 w-4 text-teal-400" />
                  Family Digest
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="space-y-2 border-t border-white/10 p-3">
          {!compact && (
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                Red Flag SLA Target
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                Outreach &lt; 120 min • Fictional Demo Cohort
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onResetDemo}
            title="Reset fictional demo data"
            className={`flex min-h-[38px] w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white ${
              compact ? 'justify-center' : ''
            }`}
          >
            {resetDone ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            )}
            {!compact && (
              <span>{resetDone ? 'Demo Data Reset' : 'Reset Demo Cohort'}</span>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-800/40 bg-navy-950 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          {renderSidebarBody(false)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={prefersReduced ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReduced ? undefined : { x: '-100%' }}
              transition={{ duration: 0.25, ease: EASE_PREMIUM }}
              className="relative z-10 w-72 max-w-[85vw]"
            >
              {renderSidebarBody(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
