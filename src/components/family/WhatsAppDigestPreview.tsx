import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCheck, Loader2, MessageCircle, Send, ShieldAlert } from 'lucide-react';
import { Patient, RagStatus } from '../../types/clinical';
import { buildWhatsAppDigest } from '../../lib/digestFormatter';
import { StatusBanner } from '../shared/StatusBanner';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

interface WhatsAppDigestPreviewProps {
  patient: Patient;
}

export const WhatsAppDigestPreview: React.FC<WhatsAppDigestPreviewProps> = ({
  patient,
}) => {
  const [previewOverride, setPreviewOverride] = useState<RagStatus | 'live'>('live');
  const [simulating, setSimulating] = useState(false);
  const [simulatedToast, setSimulatedToast] = useState<string | null>(null);

  const effectiveOverride = previewOverride === 'live' ? undefined : previewOverride;
  const digest = buildWhatsAppDigest(patient, effectiveOverride);

  const handleSimulateSend = () => {
    setSimulating(true);
    setSimulatedToast(null);
    setTimeout(() => {
      setSimulating(false);
      setSimulatedToast(
        `Simulated 6:00 PM WhatsApp digest preview generated for ${digest.recipientLabel}. (Demo only — no real WhatsApp API or message was sent.)`
      );
    }, 350);
  };

  return (
    <div className="card-surface overflow-hidden">
      <div className="border-b border-slate-800/40 bg-gradient-to-r from-navy-950 to-navy-900 px-5 py-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/25">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                6:00 PM WhatsApp Digest Preview
              </h3>
              <p className="text-[11px] text-slate-300">
                Simulated automated family summary • Demo UI
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-teal-200">
            6:00 PM IST
          </span>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Digest Scenario
          </p>
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1 sm:grid-cols-4">
            {(
              [
                { key: 'live', label: `Live (${patient.ragStatus.toUpperCase()})` },
                { key: 'green', label: 'Green Day' },
                { key: 'amber', label: 'Amber Day' },
                { key: 'red', label: 'Red Day' },
              ] as const
            ).map((opt) => {
              const active = previewOverride === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setPreviewOverride(opt.key);
                    setSimulatedToast(null);
                  }}
                  className={`relative rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                    active ? 'text-teal-700' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="digest-scenario-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-saas-xs"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-[#efeae2] p-4 shadow-inner">
          <div className="mb-3 flex items-center justify-between rounded-xl bg-[#075e54] px-3.5 py-2.5 text-white shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-500 text-xs font-bold shadow-sm">
                RG
              </div>
              <div>
                <p className="text-xs font-bold">RehabGuard Care Bot (Demo)</p>
                <p className="text-[10px] text-emerald-100">
                  To: {digest.recipientLabel}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium">
              Simulated
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${patient.id}-${previewOverride}-${digest.statusTag}`}
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_PREMIUM }}
              className="max-w-md rounded-2xl rounded-tl-sm bg-white p-4 text-xs leading-relaxed text-slate-800 shadow-saas-sm"
            >
              <p className="font-bold text-navy-900">RehabGuard 6 PM Recovery Digest</p>
              <p className="mt-0.5 text-slate-600">
                Patient: <strong className="text-navy-900">{patient.name}</strong> (Day{' '}
                {patient.postOpDay} of 90 • {patient.surgeryType})
              </p>

              <div className="my-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 font-semibold text-navy-900">
                {digest.statusTag}
              </div>

              <ul className="space-y-1.5 text-slate-700 tabular-nums">
                {digest.metricsLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>

              <p className="mt-3 border-t border-slate-100 pt-2.5 text-slate-600">
                {digest.clinicalNoteLine}
              </p>

              <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400">
                <span>{digest.footerLine}</span>
                <span className="inline-flex items-center gap-1 text-sky-600">
                  {digest.timestamp}
                  <CheckCheck className="h-3.5 w-3.5" />
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            Simulated preview only — no live WhatsApp Business API connected.
          </p>
          <button
            type="button"
            disabled={simulating}
            onClick={handleSimulateSend}
            className="btn-primary shrink-0 py-2 text-xs"
          >
            {simulating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Test 6 PM Preview
              </>
            )}
          </button>
        </div>

        {simulatedToast && (
          <StatusBanner
            type="info"
            title="Simulated Preview Triggered"
            message={simulatedToast}
            onDismiss={() => setSimulatedToast(null)}
          />
        )}
      </div>
    </div>
  );
};
