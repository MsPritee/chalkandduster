import React from 'react';

export interface HeroContentProps {
  children: React.ReactNode;
  className?: string;
  alignment?: 'left' | 'center' | 'right';
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  animated?: boolean;
}

const HeroContent: React.FC<HeroContentProps> = ({
  children,
  className = '',
  alignment = 'left',
  maxWidth = 'lg',
  animated = true
}) => {
  const alignmentClasses = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end'
  };

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full'
  };

  const animationClasses = animated 
    ? 'animate-fade-in-up opacity-0' 
    : '';

  return (
    <div className={`relative z-10 flex flex-col ${alignmentClasses[alignment]} ${maxWidthClasses[maxWidth]} space-y-6 ${animationClasses} ${className}`}>
      {children}
    </div>
  );
};

export default HeroContent;
