import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';

export interface CTAButton {
  text: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  href?: string;
  onClick?: () => void;
  fullWidth?: boolean;
}

export interface CTAButtonsProps {
  buttons: CTAButton[];
  layout?: 'horizontal' | 'vertical' | 'stacked';
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
  animated?: boolean;
}

const CTAButtons: React.FC<CTAButtonsProps> = ({
  buttons,
  layout = 'horizontal',
  spacing = 'md',
  className = '',
  animated = true
}) => {
  const layoutClasses = {
    horizontal: 'flex flex-row gap-4',
    vertical: 'flex flex-col gap-3',
    stacked: 'flex flex-col sm:flex-row sm:gap-4 gap-3'
  };

  const spacingClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6'
  };

  const animationClasses = animated 
    ? 'animate-fade-in-up opacity-0' 
    : '';

  return (
    <div className={`${layoutClasses[layout]} ${spacingClasses[spacing]} ${animationClasses} ${className}`}>
      {buttons.map((button, index) => {
        if (button.href) {
          return (
            <Link
              key={index}
              to={button.href}
              className={`${animated ? 'animate-fade-in-up opacity-0' : ''}`}
              style={{
                animationDelay: animated ? `${index * 0.1}s` : '0s'
              }}
            >
              <Button
                variant={button.variant || 'primary'}
                size={button.size || 'md'}
                icon={button.icon}
                iconPosition={button.iconPosition || 'left'}
                onClick={button.onClick}
                fullWidth={button.fullWidth}
              >
                {button.text}
              </Button>
            </Link>
          );
        }

        return (
          <Button
            key={index}
            variant={button.variant || 'primary'}
            size={button.size || 'md'}
            icon={button.icon}
            iconPosition={button.iconPosition || 'left'}
            onClick={button.onClick}
            fullWidth={button.fullWidth}
            style={{
              animationDelay: animated ? `${index * 0.1}s` : '0s'
            }}
          >
            {button.text}
          </Button>
        );
      })}
    </div>
  );
};

export default CTAButtons;
