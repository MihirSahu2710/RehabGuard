import React, { useRef } from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

function useMagnetHandlers(strength: number) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = ((e.clientX - cx) / Math.max(1, rect.width / 2)) * strength;
    const dy = ((e.clientY - cy) / Math.max(1, rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate3d(0px, 0px, 0px)';
  };

  return { ref, onMouseMove, onMouseLeave };
}

export const MagneticAnchor: React.FC<
  MagneticProps & React.AnchorHTMLAttributes<HTMLAnchorElement>
> = ({ children, className = '', strength = 8, ...rest }) => {
  const { ref, onMouseMove, onMouseLeave } = useMagnetHandlers(strength);
  return (
    <a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
};

export const MagneticLink: React.FC<MagneticProps & LinkProps> = ({
  children,
  className = '',
  strength = 7,
  ...rest
}) => {
  const { ref, onMouseMove, onMouseLeave } = useMagnetHandlers(strength);
  return (
    <Link
      ref={ref as React.RefObject<HTMLAnchorElement>}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
};
