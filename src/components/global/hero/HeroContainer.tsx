import React from 'react';

export interface HeroContainerProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'full' | 'contained' | 'split';
  background?: 'gradient' | 'solid' | 'pattern';
}

const HeroContainer: React.FC<HeroContainerProps> = ({
  children,
  className = '',
  variant = 'full',
  background = 'gradient'
}) => {
  const variantClasses = {
    full: 'min-h-screen',
    contained: 'min-h-[600px] lg:min-h-[700px]',
    split: 'min-h-screen lg:min-h-screen'
  };

  const backgroundClasses = {
    gradient: 'bg-gradient-to-br from-primary via-primary/80 to-secondary',
    solid: 'bg-background',
    pattern: 'bg-background bg-hero-pattern'
  };

  return (
    <section 
      className={`relative overflow-hidden ${variantClasses[variant]} ${backgroundClasses[background]} ${className}`}
      aria-label="Hero section"
    >
      {children}
    </section>
  );
};

export default HeroContainer;
