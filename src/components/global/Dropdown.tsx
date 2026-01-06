import React from 'react';
import { Link } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';

export interface DropdownItem {
  name: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  onClick?: () => void;
}

export interface DropdownProps {
  items: DropdownItem[];
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Dropdown: React.FC<DropdownProps> = ({
  items,
  isOpen,
  onClose,
  className = '',
  size = 'md'
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'w-48',
    md: 'w-56',
    lg: 'w-64'
  };

  return (
    <div 
      className={`absolute left-0 mt-3 ${sizeClasses[size]} rounded-2xl bg-background border border-border shadow-2xl overflow-hidden z-[9999] transform transition-all duration-300 ${className}`}
      style={{
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}
    >
      {/* Gradient overlay for modern look */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent rounded-2xl" />
      
      <div className="relative p-3 space-y-1">
        {items.map((item, index) => (
          <Link
            key={item.name}
            to={item.href}
            className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-text hover:bg-surface/80 hover:text-primary transition-all duration-200 relative overflow-hidden"
            onClick={() => {
              item.onClick?.();
              onClose();
            }}
            style={{
              animationDelay: `${index * 50}ms`
            }}
          >
            {/* Hover background effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
            
            <item.icon className="relative z-10 h-5 w-5 text-text-secondary group-hover:text-primary transition-all duration-200 group-hover:scale-110" />
            <div className="relative z-10 flex-1">
              <div className="font-medium group-hover:font-semibold transition-all duration-200">{item.name}</div>
              {item.description && (
                <div className="text-xs text-text-secondary group-hover:text-text transition-colors">{item.description}</div>
              )}
            </div>
            
            {/* Subtle arrow indicator */}
            <div className="relative z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-primary/50 to-transparent rounded-full" />
    </div>
  );
};

export default Dropdown;
