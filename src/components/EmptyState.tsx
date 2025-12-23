import React from 'react';
import { LucideIcon } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'default' | 'minimal';
  iconSize?: 'sm' | 'md' | 'lg';
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  variant = 'default',
  iconSize = 'md',
  className = '',
}) => {
  const iconSizeClasses = {
    sm: 'h-12 w-12 sm:h-16 sm:w-16',
    md: 'h-16 w-16 sm:h-20 sm:w-20',
    lg: 'h-20 w-20 sm:h-24 sm:w-24',
  };

  const paddingClasses = variant === 'minimal' 
    ? 'py-8 sm:py-12' 
    : 'py-12 sm:py-16';

  const bgClasses = variant === 'minimal'
    ? 'bg-transparent'
    : 'bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 dark:from-gray-800 dark:via-gray-800 dark:to-gray-900';

  return (
    <div className={`text-center ${paddingClasses} ${bgClasses} rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 px-4 ${className}`}>
      <div className="animate-pulse">
        <Icon className={`${iconSizeClasses[iconSize]} text-gray-400 dark:text-gray-500 mx-auto mb-4 sm:mb-6`} />
      </div>
      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 sm:mb-3">
        {title}
      </h3>
      <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 sm:mb-8 px-2 max-w-md mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button
          variant="primary"
          size="md"
          onClick={onAction}
          className="mx-auto"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;


