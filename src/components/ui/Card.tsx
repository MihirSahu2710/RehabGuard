import React from 'react';

export type CardVariant = 'default' | 'mint' | 'navy';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-slate-200/80 bg-white text-[#1E293B] shadow-saas-sm',
  mint: 'border border-teal-200/80 bg-mint-100/70 text-[#1E293B] shadow-saas-sm',
  navy: 'border border-navy-800 bg-navy-900 text-white shadow-saas-md',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-7 sm:p-8',
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={`rounded-2xl transition-all duration-200 ${VARIANT_CLASSES[variant]} ${
        PADDING_CLASSES[padding]
      } ${interactive ? 'card-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
