import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'navy' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-teal-600 text-white shadow-saas-sm hover:bg-teal-700 hover:shadow-saas-md',
  navy: 'bg-navy-900 text-white shadow-saas-sm hover:bg-navy-950 hover:shadow-saas-md',
  secondary:
    'border border-slate-200/90 bg-white text-[#1E293B] shadow-saas-xs hover:border-teal-300 hover:bg-mint-50 hover:text-navy-900',
  ghost: 'text-[#1E293B] hover:bg-slate-100 hover:text-navy-900',
  danger: 'bg-rose-600 text-white shadow-saas-xs hover:bg-rose-700',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs',
  md: 'min-h-[42px] rounded-xl px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] rounded-xl px-6 py-3 text-sm',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';

interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const prefersReduced = useReducedMotion();
  const isDisabled = Boolean(disabled || loading);

  return (
    <motion.button
      disabled={isDisabled}
      whileHover={
        !isDisabled && !prefersReduced ? { y: -1, scale: 1.015 } : undefined
      }
      whileTap={
        !isDisabled && !prefersReduced ? { scale: 0.975 } : undefined
      }
      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </motion.button>
  );
};

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.span
      whileHover={!prefersReduced ? { y: -1, scale: 1.015 } : undefined}
      whileTap={!prefersReduced ? { scale: 0.975 } : undefined}
      transition={{ type: 'spring', stiffness: 460, damping: 28 }}
      className={fullWidth ? 'block w-full' : 'inline-flex'}
    >
      <Link
        className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...rest}
      >
        {children}
      </Link>
    </motion.span>
  );
};
