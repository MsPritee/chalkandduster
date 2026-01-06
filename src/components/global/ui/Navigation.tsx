import React, { useState, useEffect, useRef } from 'react';
import { Play, BookOpen, BrainCircuit, Code, Terminal, FileText } from 'lucide-react';
import NavLink from './NavLink';
import Dropdown from '../Dropdown';
import Logo from '../Logo';

export interface NavigationItem {
  name: string;
  href: string;
  icon?: any;
  dropdown?: {
    name: string;
    href: string;
    icon: any;
    description?: string;
  }[];
}

export interface NavigationProps {
  items: NavigationItem[];
  logoSrc: string;
  logoAlt: string;
  logoTitle: string;
  logoSubtitle?: string;
  rightContent?: React.ReactNode;
  className?: string;
}

const Navigation: React.FC<NavigationProps> = ({
  items,
  logoSrc,
  logoAlt,
  logoTitle,
  logoSubtitle,
  rightContent,
  className = ''
}) => {
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleDropdownToggle = (itemName: string) => {
    setDropdownOpen(dropdownOpen === itemName ? null : itemName);
  };

  const closeDropdown = () => {
    setDropdownOpen(null);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <nav className={`w-full ${className}`} aria-label="Global">
      <div className="container-custom flex items-center justify-between py-4">
        {/* Logo */}
        <div className="flex lg:flex-1">
          <Logo 
            src={logoSrc}
            alt={logoAlt}
            title={logoTitle}
            subtitle={logoSubtitle}
          />
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex lg:items-center lg:flex-1 lg:justify-center lg:gap-x-8" ref={dropdownRef}>
          {items.map((item) => (
            <div key={item.name} className="relative">
              <NavLink
                name={item.name}
                href={item.href}
                hasDropdown={!!item.dropdown}
                dropdownOpen={dropdownOpen === item.name}
                onDropdownToggle={() => handleDropdownToggle(item.name)}
              />
              {item.dropdown && (
                <Dropdown
                  items={item.dropdown}
                  isOpen={dropdownOpen === item.name}
                  onClose={closeDropdown}
                />
              )}
            </div>
          ))}
        </div>

        {/* Right Content */}
        <div className="flex items-center gap-4">
          {rightContent}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
