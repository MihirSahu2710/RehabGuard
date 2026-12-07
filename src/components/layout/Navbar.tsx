import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronDown,
  Menu,
  QrCode,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { ButtonLink } from '../ui';

const SOLUTIONS_LINKS = [
  {
    label: 'Caregiver QR Portal',
    desc: 'No-login daily check-in',
    to: '/caregiver',
    icon: QrCode,
  },
  {
    label: 'Clinician Dashboard',
    desc: 'Red / Amber / Green triage',
    to: '/clinician',
    icon: Stethoscope,
  },
  {
    label: 'Family Portal',
    desc: '6 PM WhatsApp digest preview',
    to: '/family',
    icon: Users,
  },
  {
    label: 'Hospital Partnerships',
    desc: 'B2B2C discharge distribution',
    to: '/partnerships',
    icon: Building2,
  },
];

const NAV_LINKS = [
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [solutionsLockedOpen, setSolutionsLockedOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 20;
    if (next !== scrolled) setScrolled(next);
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setSolutionsOpen(false);
        setSolutionsLockedOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-250 ${
        scrolled
          ? 'border-slate-200/90 bg-white/95 shadow-saas-sm backdrop-blur-xl'
          : 'border-slate-200/60 bg-white/80 backdrop-blur-md'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-teal-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-saas-md"
      >
        Skip to main content
      </a>

      {/* Subtle MVP Notice Strip */}
      <div className="bg-navy-950 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-teal-400" />
          IEB Minor Project 2026–27 • Demonstration MVP • Fictional patient records &amp; simulated integrations
        </span>
      </div>

      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-250 sm:px-6 lg:px-8 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center rounded-xl transition-transform duration-200 hover:scale-[1.01]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setHoveredNav(null)}
        >
          {/* How It Works */}
          <NavLink
            to="/how-it-works"
            onMouseEnter={() => setHoveredNav('/how-it-works')}
            className={({ isActive }) =>
              `relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'font-semibold text-teal-700'
                  : 'text-[#1E293B] hover:text-navy-900'
              }`
            }
          >
            How It Works
            {(hoveredNav === '/how-it-works' ||
              (hoveredNav === null && pathname.startsWith('/how-it-works'))) && (
              <motion.span
                layoutId="nav-underline"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full bg-teal-600"
              />
            )}
          </NavLink>

          {/* Solutions Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => {
              setSolutionsOpen(true);
              setHoveredNav('solutions');
            }}
            onMouseLeave={() => {
              if (!solutionsLockedOpen) {
                setSolutionsOpen(false);
              }
              setHoveredNav(null);
            }}
          >
            <button
              type="button"
              aria-expanded={solutionsOpen}
              aria-haspopup="menu"
              onClick={() => {
                if (solutionsOpen && solutionsLockedOpen) {
                  setSolutionsOpen(false);
                  setSolutionsLockedOpen(false);
                } else {
                  setSolutionsOpen(true);
                  setSolutionsLockedOpen(true);
                }
              }}
              className="relative inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium text-[#1E293B] transition-colors hover:text-navy-900"
            >
              Solutions
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  solutionsOpen ? 'rotate-180' : ''
                }`}
              />
              {hoveredNav === 'solutions' && (
                <motion.span
                  layoutId="nav-underline"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full bg-teal-600"
                />
              )}
            </button>

            <AnimatePresence>
              {solutionsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_PREMIUM }}
                  className="absolute left-0 top-full w-72 pt-2"
                >
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-2 shadow-saas-lg">
                    {SOLUTIONS_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => {
                            setSolutionsOpen(false);
                            setSolutionsLockedOpen(false);
                          }}
                          className={({ isActive }) =>
                            `flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                              isActive
                                ? 'bg-mint-50 text-teal-800'
                                : 'text-[#1E293B] hover:bg-slate-50'
                            }`
                          }
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold">{item.label}</p>
                            <p className="text-[11px] text-[#64748B]">{item.desc}</p>
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pricing, About Us, Contact */}
          {NAV_LINKS.slice(1).map((item) => {
            const isActive = pathname.startsWith(item.to);
            const showLine =
              hoveredNav === item.to || (hoveredNav === null && isActive);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => setHoveredNav(item.to)}
                className={`relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-teal-700'
                    : 'text-[#1E293B] hover:text-navy-900'
                }`}
              >
                {item.label}
                {showLine && (
                  <motion.span
                    layoutId="nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full bg-teal-600"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions: Quick Portal Pill + Get Started CTA */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/clinician"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] shadow-saas-xs transition hover:border-teal-300 hover:bg-mint-50 hover:text-navy-900"
          >
            Clinician Login-Free Demo
          </Link>
          <ButtonLink to="/caregiver" variant="primary" size="sm" className="group">
            Get Started
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </ButtonLink>
        </div>

        {/* Mobile menu trigger */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1E293B] shadow-saas-xs hover:bg-slate-50 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </motion.button>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE_PREMIUM }}
            className="overflow-hidden border-t border-slate-200 bg-white shadow-saas-md lg:hidden"
          >
            <div className="space-y-4 px-4 py-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Solutions &amp; Portals
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SOLUTIONS_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                            isActive
                              ? 'border-teal-600 bg-teal-600 text-white'
                              : 'border-slate-200 bg-slate-50 text-navy-900'
                          }`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                  Company &amp; Details
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'How It Works', to: '/how-it-works' },
                    { label: 'Pricing', to: '/pricing' },
                    { label: 'About Us', to: '/about' },
                    { label: 'Founding Team', to: '/team' },
                    { label: 'Contact', to: '/contact' },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `rounded-xl px-3 py-2 text-sm font-medium ${
                          isActive
                            ? 'bg-mint-50 font-semibold text-teal-700'
                            : 'text-[#1E293B] hover:bg-slate-100'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>

              <ButtonLink
                to="/caregiver"
                variant="primary"
                fullWidth
                onClick={() => setMobileOpen(false)}
              >
                Get Started — Try Caregiver QR
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
