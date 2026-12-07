import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, CheckCheck, ClipboardCheck } from 'lucide-react';
import { ExerciseItem } from '../../types/clinical';
import { AnimatedProgressBar } from '../motion/MotionPrimitives';

interface ExerciseChecklistProps {
  patientName: string;
  exercises: ExerciseItem[];
  completedIds: string[];
  lang: 'en' | 'hi';
  onToggle: (id: string) => void;
  onMarkAll: () => void;
}

export const ExerciseChecklist: React.FC<ExerciseChecklistProps> = ({
  patientName,
  exercises,
  completedIds,
  lang,
  onToggle,
  onMarkAll,
}) => {
  const prefersReduced = useReducedMotion();
  const total = exercises.length;
  const doneCount = completedIds.length;
  const allDone = total > 0 && doneCount === total;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <section
      id="step-exercises"
      aria-labelledby="heading-exercises"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-saas-sm sm:p-6"
    >
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-teal-700 ring-1 ring-inset ring-teal-200">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {lang === 'hi' ? 'चरण 1 / 3' : 'Step 1 of 3'}
            </span>
            <h2
              id="heading-exercises"
              className="mt-1 font-display text-lg font-extrabold text-navy-900 sm:text-xl"
            >
              {lang === 'hi' ? 'आज के व्यायाम' : "Today's Exercises"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lang === 'hi'
                ? `${patientName} के साथ पूरे होने पर हर कार्ड पर टैप करें।`
                : `Tap each card when finished with ${patientName}.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-teal-200 bg-mint-50 px-3.5 py-1.5 font-mono text-sm font-bold text-teal-800 tabular-nums">
            {doneCount} / {total}
          </span>
        </div>
      </div>

      {/* Progress & Mark-All Action */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>
              {allDone
                ? lang === 'hi'
                  ? 'आज के सभी व्यायाम पूरे हो गए!'
                  : 'All exercises finished for today!'
                : lang === 'hi'
                ? 'आज की प्रगति'
                : 'Exercise progress'}
            </span>
            <span className="font-mono font-bold text-teal-700 tabular-nums">{pct}%</span>
          </div>
          <AnimatedProgressBar
            percent={pct}
            trackClassName="h-2.5 bg-slate-200/80"
            barClassName={allDone ? 'bg-emerald-500' : 'bg-teal-600'}
          />
        </div>

        <button
          type="button"
          onClick={onMarkAll}
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition active:scale-[0.98] ${
            allDone
              ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              : 'border-teal-600 bg-teal-600 text-white shadow-saas-xs hover:bg-teal-700'
          }`}
        >
          <CheckCheck className="h-4 w-4" />
          {allDone
            ? lang === 'hi'
              ? 'सभी साफ़ करें'
              : 'Clear All'
            : lang === 'hi'
            ? 'सभी पूरे करें'
            : 'Mark All Done'}
        </button>
      </div>

      {/* Large Touch-Friendly Exercise Cards */}
      <div className="space-y-3">
        {exercises.map((ex, index) => {
          const checked = completedIds.includes(ex.id);
          return (
            <motion.button
              key={ex.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              whileTap={prefersReduced ? undefined : { scale: 0.99 }}
              onClick={() => onToggle(ex.id)}
              className={`flex min-h-[76px] w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all duration-150 ${
                checked
                  ? 'border-teal-500 bg-mint-50/90 shadow-saas-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              {/* Large Circular Check Indicator */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  checked
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-300 bg-slate-50 text-slate-400'
                }`}
              >
                {checked ? (
                  <Check className="h-5 w-5 stroke-[2.75]" />
                ) : (
                  <span className="font-mono text-sm font-bold">{index + 1}</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-base font-bold ${
                      checked ? 'text-teal-900' : 'text-navy-900'
                    }`}
                  >
                    {ex.name}
                  </span>
                  <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-bold text-navy-900">
                    {ex.targetSets} × {ex.targetReps}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-snug text-slate-600">
                  {ex.instructions}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
