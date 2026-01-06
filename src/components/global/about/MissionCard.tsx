import React from 'react';
import Typography from '../ui/AdvancedTypography';

export interface MissionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay?: string;
  className?: string;
}

const MissionCard: React.FC<MissionCardProps> = ({ 
  icon, 
  title, 
  description, 
  delay = '0s',
  className = '' 
}) => {
  return (
    <div 
      className={`
        group relative bg-gradient-to-br from-surface to-surface/50 
        border border-border/50 rounded-2xl p-8 
        shadow-theme-sm hover:shadow-theme-lg
        transform transition-all duration-500 ease-out
        hover:scale-[1.02] hover:-translate-y-1
        backdrop-blur-sm
        overflow-hidden
        ${className}
      `}
      style={{ animationDelay: delay }}
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Icon container with modern styling */}
      <div className="relative mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all duration-500">
          <div className="text-primary group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative space-y-4">
        <Typography 
          variant="h3" 
          size="xl" 
          weight="semibold"
          className="group-hover:text-primary transition-colors duration-300"
        >
          {title}
        </Typography>
        
        <Typography 
          variant="p" 
          color="text-secondary"
          className="leading-relaxed"
        >
          {description}
        </Typography>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100" />
    </div>
  );
};

export default MissionCard;
