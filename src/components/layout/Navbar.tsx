import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Activity,
  ChevronDown,
  Menu,
  QrCode,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../shared/BrandLogo';

const PRIMARY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About Us', to: '/about' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Hospitals', to: '/partnerships' },
  { label: 'Team', to: '/team' },
  { label: 'Contact', to: '/contact' },
];

const PORTAL_LINKS = [
  {
    label: 'Caregiver Portal',
    shortLabel: 'Caregiver QR',
    to: '/caregiver',
    icon: QrCode,
  },
  {
    label: 'Clinician Dashboard',
    shortLabel: 'Clinician',
    to: '/clinician',
    icon: Stethoscope,
  },
  {
    label: 'Family Dashboard',
    shortLabel: 'Family',
    to: '/family',
    icon: Users,
  },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 glass-header">
      {/* Subtle MVP Notice Strip */}
      <div className="bg-navy-950 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-teal-400" />
          IEB Minor Project 2026–27 • Demonstration MVP • Fictional patient records &amp; simulated integrations
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 lg:flex">
          {PRIMARY_LINKS.slice(0, 4).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-teal-50 text-teal-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setCompanyOpen(true)}
            onMouseLeave={() => setCompanyOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCompanyOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-600 transition-all hover:bg-slate-100/80 hover:text-navy-900"
            >
              Partners &amp; Team
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  companyOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {companyOpen && (
              <div className="absolute left-0 top-full w-56 pt-1.5 animate-fade-in">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-saas-lg">
                  {PRIMARY_LINKS.slice(4).map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setCompanyOpen(false)}
                      className={({ isActive }) =>
                        `block rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'bg-teal-50 text-teal-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-100/80 hover:text-navy-900'
                        }`
                      }
                    >
                      {item.label === 'Hospitals' ? 'Hospital Partnerships' : item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Segmented Portal Switcher */}
        <div className="hidden items-center gap-1 rounded-2xl border border-slate-200/90 bg-slate-100/70 p-1 md:flex">
          {PORTAL_LINKS.map((portal) => {
            const Icon = portal.icon;
            return (
              <NavLink
                key={portal.to}
                to={portal.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-teal-700 shadow-saas-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {portal.shortLabel}
              </NavLink>
            );
          })}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-saas-xs hover:bg-slate-50 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-saas-md lg:hidden animate-fade-in">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Interactive Portals
          </p>
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {PORTAL_LINKS.map((portal) => {
              const Icon = portal.icon;
              return (
                <NavLink
                  key={portal.to}
                  to={portal.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-navy-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {portal.label}
                </NavLink>
              );
            })}
          </div>

          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform Pages
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-teal-50 text-teal-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
