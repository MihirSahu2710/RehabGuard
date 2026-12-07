import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'neutral' | 'success';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  tone = 'neutral',
}) => {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed px-6 py-10 text-center animate-fade-in ${
        tone === 'success'
          ? 'border-emerald-200/90 bg-gradient-to-b from-emerald-50/60 to-white'
          : 'border-slate-200/90 bg-gradient-to-b from-slate-50/80 to-white'
      }`}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-saas-xs ring-4 ${
          tone === 'success'
            ? 'bg-emerald-100 text-emerald-700 ring-emerald-50'
            : 'border border-slate-200/80 bg-white text-slate-500 ring-slate-100/80'
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h4 className="mt-4 text-sm font-bold text-navy-900">{title}</h4>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn-secondary mt-5 py-1.5 px-4 text-xs"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
