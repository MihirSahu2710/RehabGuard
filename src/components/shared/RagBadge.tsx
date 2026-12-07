import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RagStatus } from '../../types/clinical';

interface RagBadgeProps {
  status: RagStatus;
  size?: 'sm' | 'md';
}

const CONFIG: Record<
  RagStatus,
  { label: string; classes: string; dot: string; pulse?: boolean }
> = {
  red: {
    label: 'Red • Urgent',
    classes: 'bg-rose-50/90 text-rose-700 border-rose-200/90 shadow-saas-xs',
    dot: 'bg-rose-500',
    pulse: true,
  },
  amber: {
    label: 'Amber • Monitor',
    classes: 'bg-amber-50/90 text-amber-800 border-amber-200/90 shadow-saas-xs',
    dot: 'bg-amber-500',
  },
  green: {
    label: 'Green • On Track',
    classes: 'bg-emerald-50/90 text-emerald-700 border-emerald-200/90 shadow-saas-xs',
    dot: 'bg-emerald-500',
  },
};

export const RagBadge: React.FC<RagBadgeProps> = ({ status, size = 'md' }) => {
  const prefersReduced = useReducedMotion();
  const { label, classes, dot, pulse } = CONFIG[status];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={prefersReduced ? false : { opacity: 0, scale: 0.93, y: -2 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.93, y: 2 }}
        transition={{ duration: 0.18 }}
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold tracking-tight transition-colors ${classes} ${
          size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
        }`}
      >
        <span className="relative flex h-2 w-2">
          {pulse && !prefersReduced && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
          )}
          <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
        </span>
        <span>{label}</span>
      </motion.span>
    </AnimatePresence>
  );
};
