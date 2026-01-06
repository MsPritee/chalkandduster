import React, { useState } from 'react';
import Typography from '../ui/AdvancedTypography';

export interface MemberCardProps {
  image: string;
  name: string;
  role: string;
  description: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
  delay?: string;
  className?: string;
}

const MemberCard: React.FC<MemberCardProps> = ({ 
  image, 
  name, 
  role, 
  description, 
  socialLinks,
  delay = '0s',
  className = '' 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className={`
        group relative bg-gradient-to-br from-surface to-surface/50 
        border border-border/50 rounded-3xl overflow-hidden
        shadow-theme-sm hover:shadow-theme-xl
        transform transition-all duration-700 ease-out
        hover:scale-[1.03] hover:-translate-y-2
        backdrop-blur-sm
        cursor-pointer
        ${className}
      `}
      style={{ animationDelay: delay }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      {/* Image container with modern styling */}
      <div className="relative h-64 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface/80 z-10" />
        <img 
          src={image} 
          alt={name} 
          className={`
            w-full h-full object-cover object-center
            transform transition-all duration-700 ease-out
            ${isHovered ? 'scale-110' : 'scale-100'}
          `}
        />
        
        {/* Social links overlay */}
        {socialLinks && (
          <div className={`
            absolute bottom-4 left-4 right-4 flex justify-center gap-3
            transform transition-all duration-500 ease-out
            ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
          `}>
            {socialLinks.linkedin && (
              <a 
                href={socialLinks.linkedin}
                className="w-10 h-10 bg-primary/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-primary transition-colors duration-300"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </a>
            )}
            {socialLinks.email && (
              <a 
                href={`mailto:${socialLinks.email}`}
                className="w-10 h-10 bg-secondary/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-secondary transition-colors duration-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative p-6 space-y-4">
        <div className="space-y-2">
          <Typography 
            variant="h3" 
            size="xl" 
            weight="semibold"
            className="group-hover:text-primary transition-colors duration-300"
          >
            {name}
          </Typography>
          
          <Typography 
            variant="p" 
            size="sm"
            weight="medium"
            className="text-primary"
          >
            {role}
          </Typography>
        </div>
        
        <Typography 
          variant="p" 
          color="text-secondary"
          className="leading-relaxed text-sm"
        >
          {description}
        </Typography>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-2 right-2 w-12 h-12 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="absolute bottom-2 left-2 w-8 h-8 bg-gradient-to-tr from-secondary/20 to-transparent rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100" />
      
      {/* Shine effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
    </div>
  );
};

export default MemberCard;
