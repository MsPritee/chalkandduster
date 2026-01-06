import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  className?: string;
  onClick?: () => void;
}

const Card = React.memo<CardProps>(({
  children,
  variant = 'default',
  padding = 'md',
  hover = false,
  className = '',
  onClick,
}) => {
  const baseClasses = 'rounded-2xl transition-all duration-300';
  
  const variantClasses = {
    default: 'bg-surface border border-border shadow-theme-md',
    elevated: 'bg-surface border border-border shadow-theme-lg',
    outlined: 'bg-background border-2 border-border shadow-theme-md',
    gradient: 'bg-gradient-to-br from-background via-surface to-primary/10 border border-border shadow-theme-lg',
  };

  const paddingClasses = {
    sm: 'p-4',
    md: 'p-4 sm:p-5 lg:p-6',
    lg: 'p-6 sm:p-8',
    xl: 'p-8 sm:p-10',
  };

  const hoverClasses = hover 
    ? 'hover:shadow-theme-xl hover:transform hover:scale-[1.01] cursor-pointer' 
    : '';

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${paddingClasses[padding]}
    ${hoverClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  const Component = onClick ? 'button' : 'div';
  const props = onClick ? { onClick, type: 'button' as const } : {};

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
});

Card.displayName = 'Card';

export default Card;

