import React from 'react';
import { Palette } from 'lucide-react';

interface ThemeTriggerProps {
  onClick: () => void;
  className?: string;
  variant?: 'desktop' | 'mobile';
}

export const ThemeTrigger: React.FC<ThemeTriggerProps> = ({ 
  onClick, 
  className = '',
  variant = 'desktop'
}) => {
  const baseClasses = variant === 'desktop'
    ? 'text-sm font-semibold text-text hover:text-primary transition-colors flex items-center gap-2'
    : 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-text hover:bg-surface hover:text-primary transition-colors';

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${className}`}
      aria-label="Open theme settings"
    >
      <Palette size={variant === 'desktop' ? 16 : 20} />
      <span>Theme</span>
    </button>
  );
};
