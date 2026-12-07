import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ExternalLink, QrCode, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Patient } from '../../types/clinical';

interface QrCardProps {
  patient: Patient;
  compact?: boolean;
}

export const QrCard: React.FC<QrCardProps> = ({ patient, compact = false }) => {
  const [copied, setCopied] = useState(false);
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://rehabguard.demo';
  const qrUrl = `${origin}/c/${patient.token}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
            <QrCode className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Discharge QR Packet (Demo)
            </p>
            <p className="truncate text-sm font-bold text-navy-900">{patient.name}</p>
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
          {patient.id}
        </span>
      </div>

      <div
        className={`mt-4 flex ${
          compact ? 'flex-row items-center gap-4' : 'flex-col items-center gap-4 sm:flex-row'
        }`}
      >
        <div className="shrink-0 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-saas-xs">
          <QRCodeSVG
            value={qrUrl}
            size={compact ? 92 : 116}
            level="M"
            fgColor="#102A43"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2 text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            No-Login Caregiver Access
          </div>
          <p className="truncate text-xs text-slate-600">
            <span className="font-semibold text-navy-900">Procedure:</span>{' '}
            {patient.surgeryType} (Day {patient.postOpDay}/90)
          </p>
          <p className="truncate text-xs text-slate-600">
            <span className="font-semibold text-navy-900">Caregiver:</span>{' '}
            {patient.caregiverName}
          </p>
          <p className="truncate font-mono text-[11px] text-slate-400">
            /c/{patient.token}
          </p>

          <div className="flex flex-wrap gap-2 pt-0.5">
            <Link
              to={`/c/${patient.token}`}
              className="btn-primary min-h-[38px] py-2 px-3.5 text-xs"
            >
              Simulate QR Scan
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            {!compact && (
              <button
                type="button"
                onClick={handleCopy}
                className="btn-secondary min-h-[38px] py-2 px-3 text-xs"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
