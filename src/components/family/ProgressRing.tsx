import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
  trackClass?: string;
  centerLabel?: string;
  centerSublabel?: string;
  labelClassName?: string;
  sublabelClassName?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 96,
  strokeWidth = 9,
  colorClass = 'text-teal-600',
  trackClass = 'text-slate-100',
  centerLabel,
  centerSublabel,
  labelClassName = 'text-navy-900',
  sublabelClassName = 'text-slate-500',
}) => {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`${clamped}% complete`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className={trackClass}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            prefersReduced ? { strokeDashoffset: offset } : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.85, ease: EASE_PREMIUM }}
          className={colorClass}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono text-lg font-extrabold tabular-nums ${labelClassName}`}>
          {centerLabel ?? `${clamped}%`}
        </span>
        {centerSublabel && (
          <span className={`text-[10px] font-semibold ${sublabelClassName}`}>
            {centerSublabel}
          </span>
        )}
      </div>
    </div>
  );
};
