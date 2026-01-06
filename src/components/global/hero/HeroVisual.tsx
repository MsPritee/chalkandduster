import React from 'react';

export interface HeroVisualProps {
  children: React.ReactNode;
  className?: string;
  position?: 'right' | 'left' | 'center';
  animated?: boolean;
  parallax?: boolean;
  absolute?: boolean;
}

const HeroVisual: React.FC<HeroVisualProps> = ({
  children,
  className = '',
  position = 'right',
  animated = true,
  parallax = false,
  absolute = true
}) => {
  const positionClasses = {
    right: absolute ? 'lg:absolute lg:right-0 lg:top-1/2 lg:-translate-y-1/2' : 'lg:col-start-2',
    left: absolute ? 'lg:absolute lg:left-0 lg:top-1/2 lg:-translate-y-1/2' : 'lg:col-start-1',
    center: absolute ? 'lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2' : 'lg:col-start-1 lg:col-span-2'
  };

  const animationClasses = animated 
    ? 'animate-fade-in-right lg:opacity-0' 
    : '';

  const parallaxClasses = parallax 
    ? 'will-change-transform transform-gpu' 
    : '';

  return (
    <div className={`relative ${positionClasses[position]} ${animationClasses} ${parallaxClasses} ${className}`}>
      {children}
    </div>
  );
};

export default HeroVisual;
