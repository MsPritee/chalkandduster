import React from 'react';
import Skeleton from './Skeleton';
import Card from './Card';

interface SkeletonLoaderProps {
  variant?: 'card' | 'list' | 'table';
  count?: number;
  className?: string;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  variant = 'card',
  count = 3,
  className = '',
}) => {
  if (variant === 'card') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} variant="default" padding="md" className="animate-pulse">
            <Skeleton variant="text" width="60%" height={24} className="mb-3" />
            <Skeleton variant="text" lines={2} className="mb-4" />
            <div className="space-y-2 mb-4">
              <Skeleton variant="rectangular" height={32} />
              <Skeleton variant="rectangular" height={32} />
            </div>
            <div className="flex gap-2">
              <Skeleton variant="rectangular" width="48%" height={40} />
              <Skeleton variant="rectangular" width="48%" height={40} />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className={`space-y-4 sm:space-y-5 lg:space-y-6 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} variant="default" padding="md" hover={false} className="animate-pulse">
            <div className="flex items-center gap-3 sm:gap-4">
              <Skeleton variant="circular" width={48} height={48} className="sm:w-14 sm:h-14 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <Skeleton variant="text" width="40%" height={20} className="mb-2" />
                <Skeleton variant="text" width="60%" height={16} className="mb-1" />
                <Skeleton variant="rectangular" width="80px" height={20} className="rounded-full" />
              </div>
              <div className="flex gap-2">
                <Skeleton variant="rectangular" width={40} height={40} className="rounded-xl" />
                <Skeleton variant="rectangular" width={40} height={40} className="rounded-xl" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg animate-pulse">
            <Skeleton variant="circular" width={40} height={40} />
            <div className="flex-1">
              <Skeleton variant="text" width="30%" height={18} className="mb-2" />
              <Skeleton variant="text" width="50%" height={14} />
            </div>
            <Skeleton variant="rectangular" width={80} height={32} className="rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  return null;
};

export default SkeletonLoader;


