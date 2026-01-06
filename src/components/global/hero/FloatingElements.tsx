import React from 'react';

export interface FloatingElement {
  shape: 'circle' | 'square' | 'triangle' | 'hexagon';
  size: 'sm' | 'md' | 'lg' | 'xl';
  color: string;
  position: { x: string; y: string };
  animationDelay?: string;
  animationDuration?: string;
}

export interface FloatingElementsProps {
  elements: FloatingElement[];
  className?: string;
  interactive?: boolean;
}

const FloatingElements: React.FC<FloatingElementsProps> = ({
  elements,
  className = '',
  interactive = false
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const shapeClasses = {
    circle: 'rounded-full',
    square: 'rounded-lg',
    triangle: 'clip-triangle',
    hexagon: 'clip-hexagon'
  };

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {elements.map((element, index) => (
        <div
          key={index}
          className={`absolute ${sizeClasses[element.size]} ${shapeClasses[element.shape]} ${element.color} animate-float opacity-20 ${
            interactive ? 'pointer-events-auto hover:opacity-40 transition-opacity' : ''
          }`}
          style={{
            left: element.position.x,
            top: element.position.y,
            animationDelay: element.animationDelay || `${index * 0.5}s`,
            animationDuration: element.animationDuration || '3s'
          }}
        />
      ))}
    </div>
  );
};

export default FloatingElements;
