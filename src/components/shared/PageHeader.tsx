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
    <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#061529] via-[#0B2545] to-[#0f2f54] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_95%)]"
      />
      <motion.div
        animate={{
          opacity: [0.65, 1, 0.65],
          scale: [1, 1.06, 1],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,118,110,0.28),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-4">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_PREMIUM }}
              className="inline-flex items-center rounded-full border border-teal-400/30 bg-[#0F766E]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-200 backdrop-blur-md"
            >
              {badge}
            </motion.span>
            <TextReveal delay={0.05}>
              <h1 className="type-editorial text-white">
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
