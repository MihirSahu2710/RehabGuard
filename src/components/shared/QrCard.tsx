import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ExternalLink, QrCode, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Patient } from '../../types/clinical';

interface QrCardProps {
  patient: Patient;
  compact?: boolean;
}

export const QrCard: React.FC<QrCardProps> = ({ patient, compact = false }) => {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://rehabguard.demo';
  const qrUrl = `${origin}/c/${patient.token}`;

  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200/70">
            <QrCode className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Discharge QR Packet (Demo)
            </p>
            <p className="text-sm font-bold text-navy-900">{patient.name}</p>
          </div>
        </div>
        <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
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
            fgColor="#0a1628"
          />
        </div>

        <div className="flex-1 space-y-2 text-left min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            No-Login Caregiver Access
          </div>
          <p className="text-xs text-slate-600 truncate">
            <span className="font-semibold text-navy-900">Procedure:</span>{' '}
            {patient.surgeryType} (Day {patient.postOpDay}/90)
          </p>
          <p className="text-xs text-slate-600 truncate">
            <span className="font-semibold text-navy-900">Caregiver:</span>{' '}
            {patient.caregiverName}
          </p>
          <p className="truncate font-mono text-[11px] text-slate-400">
            /c/{patient.token}
          </p>

          <Link
            to={`/c/${patient.token}`}
            className="btn-primary w-full justify-center py-2 text-xs sm:w-auto"
          >
            Simulate QR Scan
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
