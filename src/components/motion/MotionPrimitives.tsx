import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  animate,
  motion,
  useInView,
} from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  QrCode,
  Stethoscope,
} from 'lucide-react';

export const EASE_PREMIUM: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TextRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => (
  <div className={`overflow-hidden ${className}`}>
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: EASE_PREMIUM }}
    >
      {children}
    </motion.div>
  </div>
);

interface RevealSectionProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  delay = 0,
  className = '',
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.5, delay, ease: EASE_PREMIUM }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.12 }}
    variants={{
      hidden: {},
      visible: {
        transition: { staggerChildren: 0.09 },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 18 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: EASE_PREMIUM },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatIndian?: boolean;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  formatIndian = false,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 0.75,
      ease: EASE_PREMIUM,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, inView]);

  const formatted = formatIndian
    ? display.toLocaleString('en-IN')
    : String(display);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  heightClassName?: string;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percent,
  barClassName = 'bg-gradient-to-r from-teal-500 to-teal-600',
  trackClassName = 'bg-slate-200/80',
  heightClassName = 'h-2',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={`w-full overflow-hidden rounded-full ${trackClassName} ${heightClassName}`}>
      <motion.div
        className={`h-full rounded-full ${barClassName}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.65, ease: EASE_PREMIUM }}
      />
    </div>
  );
};

const PORTAL_FLOW_NODES = [
  {
    key: 'caregiver',
    step: '01',
    badge: '1. Caregiver Portal',
    title: 'QR-Based, Zero-Login Check-In',
    desc: 'Bedside QR opens in seconds with prescribed exercises, walking minutes, pain slider, and red-flag checks.',
    bullets: [
      'Prescribed exercise checklist with sets & reps',
      'Walking minutes & mobility aid tracking',
      '0–10 pain slider, swelling & red-flag alerts',
    ],
    ctaLabel: 'Launch Caregiver Portal',
    to: '/caregiver',
    btnClass: 'btn-primary',
    badgeClass: 'border-teal-200/80 bg-teal-50 text-teal-800',
    icon: QrCode,
  },
  {
    key: 'clinician',
    step: '02',
    badge: '2. Clinician Console',
    title: 'Red / Amber / Green Triage',
    desc: 'Every caregiver update evaluates deterministic clinical thresholds and routes urgent alerts instantly.',
    bullets: [
      'Filter cohorts by Red, Amber, or Green risk',
      'Clinical alert queue with acknowledge/resolve',
      'Physiotherapist follow-up & QR enrollment',
    ],
    ctaLabel: 'Open Clinician Console',
    to: '/clinician',
    btnClass: 'btn-navy',
    badgeClass: 'border-navy-200/80 bg-navy-50 text-navy-900',
    icon: Stethoscope,
  },
  {
    key: 'family',
    step: '03',
    badge: '3. Family Portal',
    title: 'Progress Charts & 6 PM Digest',
    desc: 'Working children and relatives see daily recovery confidence and an automated 6:00 PM WhatsApp preview.',
    bullets: [
      'Daily recovery report & 90-day milestone bar',
      'Interactive pain & walking Recharts analytics',
      'Simulated 6 PM WhatsApp digest preview',
    ],
    ctaLabel: 'View Family Dashboard',
    to: '/family',
    btnClass: 'btn-secondary',
    badgeClass: 'border-emerald-200/80 bg-emerald-50 text-emerald-800',
    icon: HeartPulse,
  },
];

export const PortalFlowSection: React.FC = () => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  return (
    <div className="relative mt-10">
      {/* Animated Connecting Line Layer (Desktop) */}
      <div className="pointer-events-none hidden lg:block">
        <svg
          viewBox="0 0 1200 56"
          fill="none"
          className="mx-auto mb-4 h-12 w-full max-w-5xl"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="flowLineGrad" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#178B83" />
              <stop offset="50%" stopColor="#102A43" />
              <stop offset="100%" stopColor="#178B83" />
            </linearGradient>
          </defs>
          {/* Base subtle track */}
          <path
            d="M 160 28 H 1040"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          {/* Animated drawing path */}
          <motion.path
            d="M 160 28 H 1040"
            stroke="url(#flowLineGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.1, ease: EASE_PREMIUM }}
          />
          {/* Traveling signal pulse */}
          <motion.circle
            cy="28"
            r="5"
            fill="#178B83"
            initial={{ cx: 160, opacity: 0 }}
            whileInView={{
              cx: [160, 600, 1040],
              opacity: [0, 1, 1, 0],
            }}
            viewport={{ once: true }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              repeatDelay: 1.2,
              ease: 'easeInOut',
            }}
          />
          {[160, 600, 1040].map((cx, idx) => (
            <g key={cx}>
              <circle cx={cx} cy="28" r="14" fill="#E6F4F1" stroke="#178B83" strokeWidth="2" />
              <text
                x={cx}
                y="32"
                textAnchor="middle"
                fill="#102A43"
                fontSize="11"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                0{idx + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Three Interactive Staggered Portal Cards */}
      <StaggerGrid className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PORTAL_FLOW_NODES.map((node) => {
          const Icon = node.icon;
          const isHovered = hoveredKey === node.key;
          return (
            <StaggerItem key={node.key}>
              <motion.div
                onHoverStart={() => setHoveredKey(node.key)}
                onHoverEnd={() => setHoveredKey(null)}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22, ease: EASE_PREMIUM }}
                className={`card-surface flex h-full flex-col justify-between p-7 transition-colors ${
                  isHovered ? 'border-teal-400/80 shadow-saas-md' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${node.badgeClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {node.badge}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      STEP {node.step}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-navy-900">{node.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {node.desc}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                    {node.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={node.to}
                  className={`${node.btnClass} group mt-7 w-full`}
                >
                  {node.ctaLabel}
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </div>
  );
};
