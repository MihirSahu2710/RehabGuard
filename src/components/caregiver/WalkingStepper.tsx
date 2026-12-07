import React from 'react';
import {
  Accessibility,
  Footprints,
  HeartHandshake,
  Minus,
  PersonStanding,
  Plus,
} from 'lucide-react';
import { MobilityAid } from '../../types/clinical';
import { AnimatedProgressBar } from '../motion/MotionPrimitives';

const MOBILITY_OPTIONS: Array<{
  value: MobilityAid;
  en: string;
  hi: string;
  subEn: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    value: 'Walker',
    en: 'Walker',
    hi: 'वॉकर',
    subEn: 'Frame support',
    Icon: Accessibility,
  },
  {
    value: 'Cane',
    en: 'Cane',
    hi: 'छड़ी',
    subEn: 'Stick support',
    Icon: HeartHandshake,
  },
  {
    value: 'Crutches',
    en: 'Crutches',
    hi: 'बैसाखी',
    subEn: 'Pair support',
    Icon: Footprints,
  },
  {
    value: 'Unassisted',
    en: 'No Support',
    hi: 'बिना सहारे',
    subEn: 'Walking free',
    Icon: PersonStanding,
  },
];

interface WalkingStepperProps {
  walkingMinutesInput: string;
  walkingTargetMinutes: number;
  mobilityAid: MobilityAid;
  lang: 'en' | 'hi';
  onChangeWalking: (next: string) => void;
  onChangeAid: (aid: MobilityAid) => void;
}

export const WalkingStepper: React.FC<WalkingStepperProps> = ({
  walkingMinutesInput,
  walkingTargetMinutes,
  mobilityAid,
  lang,
  onChangeWalking,
  onChangeAid,
}) => {
  const parsed =
    walkingMinutesInput.trim() === '' ? NaN : Number(walkingMinutesInput);
  const safeVal = Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  const pct = Math.min(
    100,
    Math.round((safeVal / Math.max(1, walkingTargetMinutes)) * 100)
  );

  const quickDurations = Array.from(
    new Set([5, 10, 15, 20, walkingTargetMinutes])
  ).sort((a, b) => a - b);

  return (
    <section
      id="step-walking"
      aria-labelledby="heading-walking"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-saas-sm sm:p-6"
    >
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-50 text-navy-900 ring-1 ring-inset ring-navy-200">
            <Footprints className="h-6 w-6" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {lang === 'hi' ? 'चरण 2 / 3' : 'Step 2 of 3'}
            </span>
            <h2
              id="heading-walking"
              className="mt-1 font-display text-lg font-extrabold text-navy-900 sm:text-xl"
            >
              {lang === 'hi' ? 'आज पैदल चलने का समय' : 'Walking Today'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lang === 'hi'
                ? `आज का लक्ष्य: ${walkingTargetMinutes} मिनट`
                : `Today's target: ${walkingTargetMinutes} minutes`}
            </p>
          </div>
        </div>

        <span className="rounded-full border border-teal-200 bg-mint-50 px-3.5 py-1.5 font-mono text-sm font-bold text-teal-800 tabular-nums">
          {pct}% {lang === 'hi' ? 'लक्ष्य' : 'of goal'}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <AnimatedProgressBar
          percent={pct}
          trackClassName="h-2.5 bg-slate-200/80"
          barClassName={pct >= 100 ? 'bg-emerald-500' : 'bg-teal-600'}
        />
      </div>

      {/* Large Touch Stepper */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onChangeWalking(String(Math.max(0, safeVal - 5)))}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-slate-300 bg-white text-navy-900 shadow-saas-xs transition hover:bg-slate-100 active:scale-95"
            aria-label="Decrease walking minutes"
          >
            <Minus className="h-6 w-6" />
          </button>

          <div className="w-36 text-center">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Walking minutes today"
              value={walkingMinutesInput}
              onChange={(e) => onChangeWalking(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-200 bg-white py-2.5 text-center font-mono text-3xl font-extrabold text-navy-900 tabular-nums shadow-inner focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            <span className="mt-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {lang === 'hi' ? 'मिनट आज' : 'minutes walked'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onChangeWalking(String(Math.min(240, safeVal + 5)))}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-teal-500 bg-teal-600 text-white shadow-saas-xs transition hover:bg-teal-700 active:scale-95"
            aria-label="Increase walking minutes"
          >
            <Plus className="h-6 w-6" />
          </button>
        </div>

        {/* One-tap Quick Duration Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {quickDurations.map((mins) => {
            const active = safeVal === mins && walkingMinutesInput.trim() !== '';
            const isGoal = mins === walkingTargetMinutes;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => onChangeWalking(String(mins))}
                className={`min-h-[42px] rounded-xl border px-3.5 py-2 font-mono text-xs font-bold transition active:scale-95 ${
                  active
                    ? 'border-navy-900 bg-navy-900 text-white shadow-saas-xs'
                    : isGoal
                    ? 'border-teal-300 bg-mint-50 text-teal-800 hover:bg-teal-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-mint-50/50'
                }`}
              >
                {isGoal
                  ? `${lang === 'hi' ? 'लक्ष्य' : 'Goal'} (${mins}m)`
                  : `${mins} min`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Support Aid Selector */}
      <div className="mt-5 space-y-2.5">
        <p className="text-sm font-bold text-navy-900">
          {lang === 'hi'
            ? 'चलते समय किस सहारे का उपयोग किया?'
            : 'Support used while walking'}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {MOBILITY_OPTIONS.map(({ value, en, hi, subEn, Icon }) => {
            const selected = mobilityAid === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onChangeAid(value)}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3 py-3 text-center transition active:scale-[0.98] ${
                  selected
                    ? 'border-navy-900 bg-navy-900 text-white shadow-saas-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${selected ? 'text-teal-300' : 'text-slate-500'}`}
                />
                <span className="text-sm font-bold">
                  {lang === 'hi' ? hi : en}
                </span>
                <span
                  className={`text-[11px] ${
                    selected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {subEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
