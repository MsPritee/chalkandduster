import React from 'react';
import { Link } from 'react-router-dom';

export interface LogoProps {
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  neonBorder?: boolean;
}

const Logo: React.FC<LogoProps> = ({
  src,
  alt,
  title,
  subtitle,
  size = 'md',
  className = '',
  neonBorder = false
}) => {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  const subtitleSizeClasses = {
    sm: 'text-xs',
    md: 'text-xs',
    lg: 'text-sm'
  };

  return (
    <Link to="/" className={`-m-1.5 p-1.5 flex items-center space-x-3 group ${className}`}>
      <div className="relative">
        {neonBorder ? (
          <>
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary via-primary/80 to-primary animate-spin-slow blur-sm scale-110"></div>
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/60 via-primary/40 to-primary/60 animate-spin-reverse scale-105"></div>
            <div className="relative rounded-full bg-black p-0.5">
              <img 
                src={src} 
                alt={alt} 
                className={`${sizeClasses[size]} rounded-full object-cover transition-transform group-hover:scale-110`} 
              />
            </div>
          </>
        ) : (
          <>
            <img 
              src={src} 
              alt={alt} 
              className={`${sizeClasses[size]} rounded-full transition-transform group-hover:scale-110`} 
            />
            <div className="absolute -inset-1 bg-primary/20 rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
          </>
        )}
      </div>
      <div className="flex flex-col">
        <span className={`font-bold ${textSizeClasses[size]} text-text group-hover:text-primary transition-colors`}>
          {title}
        </span>
        {subtitle && (
          <span className={`${subtitleSizeClasses[size]} text-text-secondary`}>
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
};

export default Logo;
