import React from 'react';
import { motion } from 'motion/react';
import { EASE_PREMIUM, TextReveal } from '../motion/MotionPrimitives';

interface PageHeaderProps {
  badge: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badge,
  title,
  subtitle,
  children,
}) => {
  return (
    <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-white">
      <motion.div
        animate={{
          opacity: [0.65, 1, 0.65],
          scale: [1, 1.06, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(23,139,131,0.22),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3.5">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_PREMIUM }}
              className="inline-flex items-center rounded-full border border-teal-400/25 bg-teal-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-200"
            >
              {badge}
            </motion.span>
            <TextReveal delay={0.05}>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                {title}
              </h1>
            </TextReveal>
            <TextReveal delay={0.12}>
              <p className="text-base leading-relaxed text-slate-300/95 sm:text-lg">
                {subtitle}
              </p>
            </TextReveal>
          </div>
          {children && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: EASE_PREMIUM }}
              className="shrink-0"
            >
              {children}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
