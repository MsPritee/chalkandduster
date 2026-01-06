import React from 'react';

export interface AnimatedGradientProps {
  className?: string;
  variant?: 'rotating' | 'pulsing' | 'flowing' | 'wave';
  colors?: string[];
  speed?: 'slow' | 'medium' | 'fast';
}

const AnimatedGradient: React.FC<AnimatedGradientProps> = ({
  className = '',
  variant = 'flowing',
  colors = ['from-primary', 'via-primary/80', 'to-secondary'],
  speed = 'medium'
}) => {
  const variantClasses = {
    rotating: 'animate-gradient-rotate',
    pulsing: 'animate-gradient-pulse',
    flowing: 'animate-gradient-flow',
    wave: 'animate-gradient-wave'
  };

  const speedClasses = {
    slow: 'animation-duration-slow',
    medium: 'animation-duration-medium',
    fast: 'animation-duration-fast'
  };

  return (
    <div 
      className={`absolute inset-0 bg-gradient-to-br ${colors.join(' ')} ${variantClasses[variant]} ${speedClasses[speed]} ${className}`}
      style={{
        backgroundSize: '400% 400%'
      }}
    />
  );
};

export default AnimatedGradient;
