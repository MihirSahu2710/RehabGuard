import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  showTagline?: boolean;
  iconOnly?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  theme = 'light',
  showTagline = false,
  iconOnly = false,
}) => {
  const iconDim =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const titleSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-[15px]';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${iconDim} flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-teal-600 shadow-saas-sm ring-1 ring-inset ring-white/15`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-[72%] w-[72%]" aria-hidden="true">
          <path
            d="M32 11L49 18V31C49 41.8 41.7 50.1 32 53C22.3 50.1 15 41.8 15 31V18L32 11Z"
            stroke="#99f6e4"
            strokeWidth="3.2"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.07)"
          />
          <path
            d="M21 32H26L29.5 24.5L34 39L37.5 32H43"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!iconOnly && (
        <div className="leading-tight">
          <span
            className={`block ${titleSize} font-extrabold tracking-tight ${
              theme === 'dark' ? 'text-white' : 'text-navy-900'
            }`}
          >
            Rehab<span className={theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}>Guard</span>
          </span>
          {showTagline && (
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Your Recovery. Our Responsibility.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
