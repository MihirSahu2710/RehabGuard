import React from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Droplets,
  Frown,
  Meh,
  Smile,
  Thermometer,
} from 'lucide-react';
import { RagStatus, RedFlagSymptom, SwellingLevel } from '../../types/clinical';
import { RagBadge } from '../shared/RagBadge';
import { StatusBanner } from '../shared/StatusBanner';
import { Button, Textarea } from '../ui';

const PAIN_PRESETS: Array<{
  score: number;
  en: string;
  hi: string;
  Icon: React.FC<{ className?: string }>;
  activeClass: string;
}> = [
  {
    score: 0,
    en: 'None',
    hi: 'नहीं',
    Icon: Smile,
    activeClass: 'border-emerald-600 bg-emerald-50 text-emerald-900',
  },
  {
    score: 2,
    en: 'Mild',
    hi: 'हल्का',
    Icon: Smile,
    activeClass: 'border-teal-600 bg-mint-50 text-teal-900',
  },
  {
    score: 5,
    en: 'Medium',
    hi: 'मध्यम',
    Icon: Meh,
    activeClass: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  {
    score: 7,
    en: 'High',
    hi: 'तेज़',
    Icon: Frown,
    activeClass: 'border-orange-500 bg-orange-50 text-orange-900',
  },
  {
    score: 9,
    en: 'Severe',
    hi: 'बहुत तेज़',
    Icon: AlertCircle,
    activeClass: 'border-rose-600 bg-rose-50 text-rose-900',
  },
];

const SWELLING_OPTIONS: Array<{
  value: SwellingLevel;
  en: string;
  hi: string;
  hintEn: string;
  hintHi: string;
  bars: number;
}> = [
  {
    value: 'none',
    en: 'None',
    hi: 'नहीं',
    hintEn: 'Looks normal',
    hintHi: 'सामान्य दिखता है',
    bars: 0,
  },
  {
    value: 'mild',
    en: 'Mild',
    hi: 'हल्की',
    hintEn: 'Slight puffiness',
    hintHi: 'हल्का सूजन',
    bars: 1,
  },
  {
    value: 'moderate',
    en: 'Moderate',
    hi: 'मध्यम',
    hintEn: 'Visible tightness',
    hintHi: 'स्पष्ट जकड़न',
    bars: 2,
  },
  {
    value: 'severe',
    en: 'Severe',
    hi: 'अधिक',
    hintEn: 'Very tight / warm',
    hintHi: 'बहुत कड़ा या गर्म',
    bars: 3,
  },
];

const RED_FLAG_OPTIONS: Array<{ id: RedFlagSymptom; en: string; hi: string }> = [
  { id: 'fever', en: 'Fever (>100.4°F / 38°C)', hi: 'बुखार (>100.4°F / 38°C)' },
  {
    id: 'wound_drainage',
    en: 'Redness or fluid at incision',
    hi: 'चीरे पर लालिमा या स्राव',
  },
  {
    id: 'calf_pain',
    en: 'New calf pain or tightness',
    hi: 'पिंडली में नया दर्द या जकड़न',
  },
  {
    id: 'sudden_numbness',
    en: 'Tingling or sudden numbness',
    hi: 'झुनझुनी या अचानक सुन्नपन',
  },
];

interface PainSwellingPanelProps {
  painScore: number;
  swellingLevel: SwellingLevel;
  redFlags: RedFlagSymptom[];
  caregiverNote: string;
  previewStatus: RagStatus;
  submitting: boolean;
  lang: 'en' | 'hi';
  feedback: { type: 'success' | 'error'; message: string } | null;
  onChangePain: (pain: number) => void;
  onChangeSwelling: (level: SwellingLevel) => void;
  onToggleRedFlag: (flag: RedFlagSymptom) => void;
  onChangeNote: (note: string) => void;
  onDismissFeedback: () => void;
}

export const PainSwellingPanel: React.FC<PainSwellingPanelProps> = ({
  painScore,
  swellingLevel,
  redFlags,
  caregiverNote,
  previewStatus,
  submitting,
  lang,
  feedback,
  onChangePain,
  onChangeSwelling,
  onToggleRedFlag,
  onChangeNote,
  onDismissFeedback,
}) => {
  const painBadgeClass =
    painScore >= 7
      ? 'border-rose-200 bg-rose-50 text-rose-700'
      : painScore >= 4
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-700';

  const closestPresetScore = PAIN_PRESETS.reduce((closest, item) =>
    Math.abs(item.score - painScore) < Math.abs(closest.score - painScore)
      ? item
      : closest
  ).score;

  return (
    <section
      id="caregiver-submit-panel"
      aria-labelledby="heading-pain-swelling"
      className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-saas-sm sm:p-6"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {lang === 'hi' ? 'चरण 3 / 3' : 'Step 3 of 3'}
            </span>
            <h2
              id="heading-pain-swelling"
              className="mt-1 font-display text-lg font-extrabold text-navy-900 sm:text-xl"
            >
              {lang === 'hi' ? 'दर्द और सूजन' : 'Pain & Swelling'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lang === 'hi'
                ? 'रोगी आज कैसा महसूस कर रहे हैं चुनें।'
                : 'Tap how the patient feels today.'}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1.5 font-mono text-sm font-bold tabular-nums ${painBadgeClass}`}
        >
          {lang === 'hi' ? 'दर्द' : 'Pain'}: {painScore}/10
        </span>
      </div>

      {/* Large Visual Pain Selector */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <p className="text-sm font-bold text-navy-900">
          {lang === 'hi' ? '1. दर्द का स्तर चुनें' : '1. Select Pain Level'}
        </p>

        <div className="grid grid-cols-5 gap-2">
          {PAIN_PRESETS.map(({ score, en, hi, Icon, activeClass }) => {
            const active = closestPresetScore === score;
            return (
              <button
                key={score}
                type="button"
                aria-pressed={active}
                onClick={() => onChangePain(score)}
                className={`flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1.5 py-2.5 text-center transition active:scale-95 ${
                  active
                    ? `${activeClass} shadow-saas-xs`
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-mono text-sm font-extrabold tabular-nums">
                  {score}
                </span>
                <span className="text-[11px] font-bold leading-tight">
                  {lang === 'hi' ? hi : en}
                </span>
              </button>
            );
          })}
        </div>

        {/* Fine 0-10 Slider */}
        <div className="pt-2">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <label htmlFor="pain-slider" className="font-semibold">
              {lang === 'hi' ? 'सटीक दर्द (0–10)' : 'Exact pain slider (0–10)'}
            </label>
            <span className="font-mono font-bold text-navy-900 tabular-nums">
              {painScore} / 10
            </span>
          </div>
          <input
            id="pain-slider"
            type="range"
            min={0}
            max={10}
            value={painScore}
            onChange={(e) => onChangePain(Number(e.target.value))}
            className="h-3 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-600"
          />
        </div>
      </div>

      {/* Large Swelling Selector */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <Droplets className="h-4 w-4 text-teal-600" />
          {lang === 'hi' ? '2. सर्जरी वाले स्थान पर सूजन' : '2. Select Swelling'}
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SWELLING_OPTIONS.map((opt) => {
            const active = swellingLevel === opt.value;
            const activeColors =
              opt.value === 'severe'
                ? 'border-rose-500 bg-rose-50 text-rose-900'
                : opt.value === 'moderate'
                ? 'border-amber-500 bg-amber-50 text-amber-900'
                : 'border-teal-600 bg-mint-50 text-teal-900';

            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeSwelling(opt.value)}
                className={`flex min-h-[78px] flex-col items-start justify-between rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.98] ${
                  active
                    ? `${activeColors} shadow-saas-xs`
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-sm font-extrabold">
                    {lang === 'hi' ? opt.hi : opt.en}
                  </span>
                  <div className="flex items-end gap-0.5" aria-hidden="true">
                    {[1, 2, 3].map((lvl) => (
                      <span
                        key={lvl}
                        className={`w-1.5 rounded-full ${
                          lvl === 1 ? 'h-2' : lvl === 2 ? 'h-3' : 'h-4'
                        } ${
                          lvl <= opt.bars
                            ? opt.value === 'severe'
                              ? 'bg-rose-500'
                              : opt.value === 'moderate'
                              ? 'bg-amber-500'
                              : 'bg-teal-600'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <span className="mt-1 text-xs opacity-80">
                  {lang === 'hi' ? opt.hintHi : opt.hintEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Warning Signs (Simple Yes/No Cards) */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <Thermometer className="h-4 w-4 text-rose-500" />
          {lang === 'hi'
            ? '3. क्या इनमें से कोई संकेत दिखा?'
            : '3. Any urgent signs today? (Tap if Yes)'}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {RED_FLAG_OPTIONS.map((flag) => {
            const active = redFlags.includes(flag.id);
            return (
              <button
                key={flag.id}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleRedFlag(flag.id)}
                className={`flex min-h-[54px] items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.99] ${
                  active
                    ? 'border-rose-500 bg-rose-50 text-rose-900'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-rose-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{lang === 'hi' ? flag.hi : flag.en}</span>
                </span>
                <span
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
                    active
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  {active
                    ? lang === 'hi'
                      ? 'हाँ'
                      : 'YES'
                    : lang === 'hi'
                    ? 'नहीं'
                    : 'NO'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Note */}
      <Textarea
        id="caregiver-note"
        label={
          lang === 'hi'
            ? 'छोटा नोट लिखें (वैकल्पिक)'
            : 'Short Note for Care Team (Optional)'
        }
        rows={2}
        value={caregiverNote}
        onChange={(e) => onChangeNote(e.target.value)}
        placeholder={
          lang === 'hi'
            ? 'उदा. रात में अच्छी नींद आई, सुबह चलने से पहले हल्की जकड़न थी...'
            : 'e.g., Slept well, slight stiffness before morning walk...'
        }
      />

      {/* Observational Summary Indicator (Non-Diagnostic) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs">
        <div>
          <span className="font-bold text-slate-700">
            {lang === 'hi'
              ? 'केयर टीम को दिखने वाला स्टेटस:'
              : 'Care Team Priority Preview:'}
          </span>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {lang === 'hi'
              ? 'केवल समन्वय के लिए — यह चिकित्सकीय निदान नहीं है।'
              : 'For care coordination only — not a medical diagnosis.'}
          </p>
        </div>
        <RagBadge status={previewStatus} size="sm" />
      </div>

      {feedback && (
        <StatusBanner
          type={feedback.type}
          title={
            feedback.type === 'success'
              ? lang === 'hi'
                ? 'आज का अपडेट सेव हो गया'
                : 'Daily Update Saved'
              : lang === 'hi'
              ? 'कृपया जानकारी जांचें'
              : 'Please Check Input'
          }
          message={feedback.message}
          onDismiss={onDismissFeedback}
        />
      )}

      {/* Large Prominent Submit Daily Update Button */}
      <Button
        type="submit"
        loading={submitting}
        fullWidth
        size="lg"
        className="min-h-[56px] text-base font-extrabold shadow-saas-md"
      >
        {!submitting && (
          <>
            {lang === 'hi'
              ? 'आज का रिकवरी अपडेट भेजें'
              : 'Submit Daily Update'}
            <ArrowRight className="h-5 w-5" />
          </>
        )}
        {submitting &&
          (lang === 'hi' ? 'अपडेट सेव हो रहा है...' : 'Saving Daily Update...')}
      </Button>
    </section>
  );
};
