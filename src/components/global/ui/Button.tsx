import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'gradient' | 'glass' | 'neon' | '3d' | 'minimal' | 'cyberpunk';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  ariaLabel?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  loading = false,
  children,
  className = '',
  disabled,
  ariaLabel,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group';
  
  const variantClasses = {
    primary: 'bg-primary text-white hover:bg-primary/90 shadow-theme-md hover:shadow-theme-lg transform hover:scale-105 focus:ring-primary before:absolute before:inset-0 before:bg-white/10 before:translate-y-full before:transition-transform before:duration-300 hover:before:translate-y-0',
    secondary: 'bg-surface text-text hover:bg-surface/80 border border-border shadow-theme-sm hover:shadow-theme-md focus:ring-border before:absolute before:inset-0 before:bg-primary/10 before:translate-y-full before:transition-transform before:duration-300 hover:before:translate-y-0',
    outline: 'border-2 border-border bg-background text-text hover:bg-surface hover:border-primary hover:text-primary focus:ring-border transition-all duration-200',
    ghost: 'bg-transparent text-text hover:bg-surface hover:text-primary focus:ring-surface transition-all duration-200',
    destructive: 'bg-error text-white hover:bg-error/90 shadow-theme-md hover:shadow-theme-lg transform hover:scale-105 focus:ring-error before:absolute before:inset-0 before:bg-white/10 before:translate-y-full before:transition-transform before:duration-300 hover:before:translate-y-0',
    gradient: 'bg-gradient-to-r from-primary to-primary/80 text-white hover:from-primary/90 hover:to-primary/70 shadow-theme-md hover:shadow-theme-lg transform hover:scale-105 focus:ring-primary before:absolute before:inset-0 before:bg-white/20 before:translate-y-full before:transition-transform before:duration-300 hover:before:translate-y-0',
    glass: 'bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 text-text hover:bg-white/20 dark:hover:bg-black/30 shadow-lg hover:shadow-xl transition-all duration-300 before:absolute before:inset-0 before:bg-gradient-to-r before:from-white/10 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity',
    neon: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] transition-all duration-300 before:absolute before:inset-0 before:bg-primary before:opacity-0 hover:before:opacity-10 before:blur-xl',
    '3d': 'bg-gradient-to-br from-primary to-primary/80 text-white shadow-[0_10px_20px_-5px_rgba(99,102,241,0.4)] hover:shadow-[0_15px_30px_-5px_rgba(99,102,241,0.6)] transform hover:-translate-y-1 transition-all duration-200 before:absolute before:inset-0 before:bg-gradient-to-t before:from-transparent before:to-white/20',
    minimal: 'bg-transparent text-text hover:bg-surface/50 hover:text-primary border border-transparent hover:border-border/50 transition-all duration-300 before:absolute before:inset-0 before:bg-primary before:scale-0 hover:before:scale-100 before:rounded-full before:opacity-5',
    cyberpunk: 'bg-black text-primary border border-primary/50 hover:border-primary hover:bg-primary hover:text-black shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:shadow-[0_0_25px_rgba(99,102,241,0.8)] transition-all duration-300 before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-primary/20 before:to-transparent before:translate-x-full hover:before:translate-x-0 before:transition-transform'
  };

  const sizeClasses = {
    xs: 'px-2.5 py-1.5 text-xs gap-1.5 rounded-lg',
    sm: 'px-3 py-2 text-xs gap-1.5 rounded-lg',
    md: 'px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base gap-2',
    lg: 'px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg gap-2',
    xl: 'px-8 sm:px-10 py-4 sm:py-5 text-lg sm:text-xl gap-3'
  };

  const iconSizeClasses = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-4 w-4 sm:h-5 sm:w-5',
    lg: 'h-5 w-5 sm:h-6 sm:w-6',
    xl: 'h-6 w-6 sm:h-7 sm:w-7'
  };

  const classes = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && 'w-full',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      aria-label={ariaLabel || (typeof children === 'string' ? children : 'Button')}
      aria-busy={loading}
      aria-disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg 
            className="animate-spin h-4 w-4" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="ml-2">Loading...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && (
            <Icon className={iconSizeClasses[size]} aria-hidden="true" />
          )}
          <span className="relative z-10">{children}</span>
          {Icon && iconPosition === 'right' && (
            <Icon className={iconSizeClasses[size]} aria-hidden="true" />
          )}
        </>
      )}
    </button>
  );
};

export default Button;
