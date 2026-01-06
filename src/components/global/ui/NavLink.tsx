import React from 'react';
import { Link } from 'react-router-dom';
import { LucideIcon, ChevronDown } from 'lucide-react';

export interface NavLinkProps {
  name: string;
  href: string;
  icon?: LucideIcon;
  description?: string;
  isActive?: boolean;
  hasDropdown?: boolean;
  dropdownOpen?: boolean;
  onDropdownToggle?: () => void;
  onClick?: () => void;
  className?: string;
}

const NavLink: React.FC<NavLinkProps> = ({
  name,
  href,
  icon: Icon,
  description,
  isActive = false,
  hasDropdown = false,
  dropdownOpen = false,
  onDropdownToggle,
  onClick,
  className = ''
}) => {
  const baseClasses = 'relative flex items-center gap-1 text-sm font-semibold leading-6 transition-all duration-200';
  const stateClasses = isActive 
    ? 'text-primary' 
    : 'text-text hover:text-primary';
  const hoverClasses = 'group relative';
  
  const classes = [
    baseClasses,
    stateClasses,
    hoverClasses,
    className
  ].filter(Boolean).join(' ');

  const linkContent = (
    <>
      {Icon && <Icon className="h-4 w-4" />}
      <span>{name}</span>
      {hasDropdown && (
        <ChevronDown 
          className={`h-4 w-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} 
        />
      )}
      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-200 group-hover:w-full" />
    </>
  );

  if (hasDropdown) {
    return (
      <button
        className={classes}
        onClick={onDropdownToggle}
        aria-expanded={dropdownOpen}
        aria-haspopup="true"
      >
        {linkContent}
      </button>
    );
  }

  return (
    <Link to={href} className={classes} onClick={onClick}>
      {linkContent}
    </Link>
  );
};

export default NavLink;
