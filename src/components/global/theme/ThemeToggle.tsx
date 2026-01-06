import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../../hooks/useTheme';

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal' | 'icon-only';
  className?: string;
  showLabel?: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
  size = 'md',
  variant = 'default',
  className = '',
  showLabel = false
}) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  const baseClasses = `
    inline-flex items-center justify-center rounded-lg
    transition-all duration-200 ease-in-out
    hover:bg-surface active:scale-95
    border border-border
    ${sizeClasses[size]}
    ${className}
  `;

  const iconClasses = `
    transition-transform duration-200
    ${isDark ? 'rotate-180' : 'rotate-0'}
  `;

  const renderContent = () => {
    if (variant === 'minimal') {
      return (
        <button
          onClick={toggleTheme}
          className={baseClasses}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          <div className="relative">
            <Sun 
              size={iconSizes[size]} 
              className={`absolute inset-0 text-warning transition-opacity duration-200 ${isDark ? 'opacity-0' : 'opacity-100'}`}
            />
            <Moon 
              size={iconSizes[size]} 
              className={`text-primary transition-opacity duration-200 ${isDark ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
        </button>
      );
    }

    if (variant === 'icon-only') {
      return (
        <button
          onClick={toggleTheme}
          className={baseClasses}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? (
            <Sun size={iconSizes[size]} className="text-warning" />
          ) : (
            <Moon size={iconSizes[size]} className="text-primary" />
          )}
        </button>
      );
    }

    // Default variant with backward compatibility
    return (
      <button
        onClick={toggleTheme}
        className={`${baseClasses} gap-2`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <div className={iconClasses}>
          {isDark ? (
            <Sun size={iconSizes[size]} className="text-warning" />
          ) : (
            <Moon size={iconSizes[size]} className="text-primary" />
          )}
        </div>
        {showLabel && (
          <span className="text-sm font-medium text-text">
            {isDark ? 'Light' : 'Dark'}
          </span>
        )}
      </button>
    );
  };

  return renderContent();
};

export default ThemeToggle;