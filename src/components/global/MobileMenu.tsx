import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import Logo from './Logo';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: {
    name: string;
    href: string;
    dropdown?: {
      name: string;
      href: string;
      icon: any;
    }[];
  }[];
  logoSrc: string;
  logoAlt: string;
  logoTitle: string;
  logoSubtitle?: string;
  extraActions?: React.ReactNode;
  className?: string;
}

const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  items,
  logoSrc,
  logoAlt,
  logoTitle,
  logoSubtitle,
  extraActions,
  className = ''
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop with fade animation */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 z-40 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`} 
        aria-hidden="true" 
        onClick={onClose}
      />
      
      {/* Menu Panel with slide animation */}
      <div className={`fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto bg-background border-l border-border shadow-2xl transform transition-transform duration-300 ease-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      } ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
          <Logo 
            src={logoSrc}
            alt={logoAlt}
            title={logoTitle}
            subtitle={logoSubtitle}
          />
          <button
            type="button"
            className="rounded-lg p-2.5 text-text-secondary hover:text-text hover:bg-surface transition-all duration-200 hover:scale-105"
            onClick={onClose}
            aria-label="Close mobile menu"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        
        {/* Navigation Items with staggered animation */}
        <div className="p-6 space-y-6">
          <div className="space-y-2" role="navigation" aria-label="Mobile navigation">
            {items.map((item, index) => (
              <div 
                key={item.name}
                className="transform transition-all duration-300"
                style={{
                  animationDelay: `${index * 50}ms`,
                  animation: isOpen ? 'slideInRight 0.3s ease-out forwards' : 'none'
                }}
              >
                {item.dropdown ? (
                  <div className="space-y-3">
                    <div className="px-3 py-2 text-sm font-semibold text-text-secondary uppercase tracking-wider bg-surface/30 rounded-lg">
                      {item.name}
                    </div>
                    <div className="space-y-1 pl-2">
                      {item.dropdown.map((dropdownItem, dropdownIndex) => (
                        <Link
                          key={dropdownItem.name}
                          to={dropdownItem.href}
                          className="flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium text-text hover:bg-surface hover:text-primary transition-all duration-200 hover:translate-x-1 group"
                          onClick={onClose}
                          style={{
                            animationDelay: `${(index * 50) + (dropdownIndex * 30)}ms`,
                            animation: isOpen ? 'slideInRight 0.3s ease-out forwards' : 'none'
                          }}
                        >
                          <dropdownItem.icon className="h-5 w-5 text-text-secondary group-hover:text-primary transition-colors group-hover:scale-110" />
                          <span className="group-hover:font-semibold">{dropdownItem.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    to={item.href}
                    className="block rounded-lg px-4 py-3 text-base font-medium text-text hover:bg-surface hover:text-primary transition-all duration-200 hover:translate-x-1 group"
                    onClick={onClose}
                    style={{
                      animationDelay: `${index * 50}ms`,
                      animation: isOpen ? 'slideInRight 0.3s ease-out forwards' : 'none'
                    }}
                  >
                    <span className="group-hover:font-semibold">{item.name}</span>
                  </Link>
                )}
              </div>
            ))}
          </div>
          
          {/* Extra Actions */}
          {extraActions && (
            <div className="space-y-3 pt-6 border-t border-border">
              {extraActions}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
