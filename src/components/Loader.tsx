import React from 'react';
import { Atom } from 'react-loading-indicators';

interface LoaderProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: 'indigo' | 'blue' | 'green' | 'red' | 'purple' | 'pink' | 'gray';
  className?: string;
  message?: string;
  overlay?: boolean;
}

const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  color = 'indigo',
  className = '',
  message,
  overlay = false
}) => {
  // Gradient color map (more vibrant & shiny)
  const gradientColors: Record<string, string> = {
    indigo: 'linear-gradient(135deg, #6366f1, #a78bfa)',
    blue: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
    green: 'linear-gradient(135deg, #22c55e, #86efac)',
    red: 'linear-gradient(135deg, #ef4444, #f87171)',
    purple: 'linear-gradient(135deg, #9333ea, #c084fc)',
    pink: 'linear-gradient(135deg, #db2777, #f472b6)',
    gray: 'linear-gradient(135deg, #6b7280, #9ca3af)'
  };

  const sizeMap: Record<string, string> = {
    xs: 'small',
    sm: 'small',
    md: 'medium',
    lg: 'large',
    xl: 'large'
  };

  const loaderElement = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* Gradient wrapper for the loader */}
      <div
        className="relative inline-block"
        style={{
          background: gradientColors[color],
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block'
        }}
      >
        <Atom
          color="#c304eaff" // color doesn't matter, gradient will overlay
          size={sizeMap[size]}
          text=""
          textColor=""
        />
        {/* Sparkle effect */}
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/20 via-transparent to-white/20 blur-sm rounded-full" />
      </div>

      {message && (
        <p className="mt-3 text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-white animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-transparent flex items-center justify-center z-50 backdrop-blur-sm">
        {/* No white box, fully transparent background */}
        {loaderElement}
      </div>
    );
  }

  return loaderElement;
};

export default Loader;
