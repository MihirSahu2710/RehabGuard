import React, { useId } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface BaseFieldProps {
  label?: string;
  error?: string;
  success?: string;
  hint?: string;
}

function getControlClasses(hasError: boolean, hasSuccess: boolean): string {
  if (hasError) {
    return 'border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20';
  }
  if (hasSuccess) {
    return 'border-emerald-400 bg-emerald-50/20 text-[#1E293B] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';
  }
  return 'border-slate-200 bg-white text-[#1E293B] focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20';
}

const FieldMessage: React.FC<{
  id: string;
  error?: string;
  success?: string;
  hint?: string;
}> = ({ id, error, success, hint }) => {
  if (error) {
    return (
      <p
        id={id}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    );
  }
  if (success) {
    return (
      <p
        id={id}
        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700"
      >
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>{success}</span>
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="mt-1.5 text-xs text-[#64748B]">
        {hint}
      </p>
    );
  }
  return null;
};

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & BaseFieldProps;

export const Input: React.FC<InputProps> = ({
  label,
  error,
  success,
  hint,
  id,
  className = '',
  ...rest
}) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  const msgId = `${inputId}-msg`;

  return (
    <div>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || success || hint ? msgId : undefined}
        className={`min-h-[42px] w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:text-slate-400 transition focus:outline-none ${getControlClasses(
          Boolean(error),
          Boolean(success)
        )} ${className}`}
        {...rest}
      />
      <FieldMessage id={msgId} error={error} success={success} hint={hint} />
    </div>
  );
};

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & BaseFieldProps;

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  success,
  hint,
  id,
  className = '',
  children,
  ...rest
}) => {
  const autoId = useId();
  const selectId = id ?? autoId;
  const msgId = `${selectId}-msg`;

  return (
    <div>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || success || hint ? msgId : undefined}
        className={`min-h-[42px] w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none ${getControlClasses(
          Boolean(error),
          Boolean(success)
        )} ${className}`}
        {...rest}
      >
        {children}
      </select>
      <FieldMessage id={msgId} error={error} success={success} hint={hint} />
    </div>
  );
};

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> &
  BaseFieldProps;

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  success,
  hint,
  id,
  className = '',
  ...rest
}) => {
  const autoId = useId();
  const areaId = id ?? autoId;
  const msgId = `${areaId}-msg`;

  return (
    <div>
      {label && (
        <label
          htmlFor={areaId}
          className="mb-1.5 block text-xs font-semibold text-[#1E293B]"
        >
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || success || hint ? msgId : undefined}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:text-slate-400 transition focus:outline-none ${getControlClasses(
          Boolean(error),
          Boolean(success)
        )} ${className}`}
        {...rest}
      />
      <FieldMessage id={msgId} error={error} success={success} hint={hint} />
    </div>
  );
};
