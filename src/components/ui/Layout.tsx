import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
  size?: 'default' | 'narrow';
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  size = 'default',
  className = '',
}) => {
  const maxWidth = size === 'narrow' ? 'max-w-5xl' : 'max-w-7xl';
  return (
    <div className={`mx-auto ${maxWidth} px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
};

interface SectionProps {
  children: React.ReactNode;
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Section: React.FC<SectionProps> = ({
  children,
  spacing = 'md',
  className = '',
}) => {
  const pad =
    spacing === 'sm'
      ? 'py-10 sm:py-12'
      : spacing === 'lg'
      ? 'py-16 sm:py-20'
      : 'py-12 sm:py-16';
  return <section className={`${pad} ${className}`}>{children}</section>;
};
