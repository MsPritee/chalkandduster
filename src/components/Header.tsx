import { Link } from 'react-router-dom';
import { Menu, Play, BookOpen, BrainCircuit, X, ChevronDown } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import logo from '../Assets/Images/logo.png';
import ThemeToggle from './global/theme/ThemeToggle';
import { ThemeModal } from './global/theme/ThemeModal';
import { ThemeTrigger } from './global/theme/ThemeTrigger';
import { Button, Logo } from './global';

const navigationItems = [
  { name: 'Home', href: '/' },
  { 
    name: 'Learn', 
    href: '#',
    dropdown: [
      { name: 'Video Lessons', href: '/videos', icon: Play },
      { name: 'Study Notes', href: '/notes', icon: BookOpen },
      { name: 'Practice Quiz', href: '/quiz', icon: BrainCircuit }
    ]
  },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
  // { name: 'Theme', href: '/theme-settings' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState<string | null>(null);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDesktopDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const mobileMenuButton = (
    <div className="flex lg:hidden">
      <button
        type="button"
        className="inline-flex items-center justify-center p-2.5 text-text-secondary hover:text-text hover:bg-surface transition-colors rounded-lg"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <Menu className="h-6 w-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  return (
    <header id="navigation" className="bg-background border-b border-border/50 sticky top-0 z-40">
      <div className="container-custom">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Logo 
              src={logo}
              alt="Chalk and Duster Logo"
              title="Chalk and Duster"
              subtitle="Learn With Fun"
              neonBorder={true}
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:gap-8">
            {navigationItems.map((item) => (
              <div key={item.name} className="relative">
                {item.dropdown ? (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      className="text-sm font-semibold text-text hover:text-primary transition-colors flex items-center gap-1"
                      onClick={() => setDesktopDropdownOpen(!desktopDropdownOpen)}
                      aria-expanded={desktopDropdownOpen}
                      aria-haspopup="true"
                    >
                      {item.name}
                      <ChevronDown className={`h-4 w-4 transition-transform ${desktopDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {desktopDropdownOpen && (
                      <div className="absolute left-0 mt-2 w-48 rounded-lg shadow-lg bg-background border border-border z-[9999]">
                        <div className="py-1">
                          {item.dropdown.map((dropdownItem) => (
                            <Link
                              key={dropdownItem.name}
                              to={dropdownItem.href}
                              className="flex items-center px-4 py-2 text-sm text-text hover:bg-surface hover:text-primary transition-colors"
                              onClick={() => setDesktopDropdownOpen(false)}
                            >
                              <dropdownItem.icon className="h-4 w-4 mr-3" />
                              {dropdownItem.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.href}
                    className="text-sm font-semibold text-text hover:text-primary transition-colors"
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Right Content */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex lg:items-center">
              <ThemeTrigger onClick={() => setThemeModalOpen(true)} className="mr-8" />
            </div>
            <ThemeToggle />
            <div className="hidden lg:flex lg:items-center">
              <Button
                variant="minimal"
                icon={BrainCircuit}
                iconPosition="left"
                onClick={() => window.location.href = '/quiz'}
              >
                Start Learning
              </Button>
            </div>
            {mobileMenuButton}
          </div>
        </div>

        {/* Mobile Navigation - Collapsible */}
        <div className={`lg:hidden transition-all duration-300 ease-in-out overflow-hidden ${
          mobileMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="py-4 space-y-2 border-t border-border/50 mt-4">
            {navigationItems.map((item) => (
              <div key={item.name}>
                {item.dropdown ? (
                  <div className="space-y-2">
                    <button
                      onClick={() => setMobileDropdownOpen(mobileDropdownOpen === item.name ? null : item.name)}
                      className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 text-base font-medium text-text hover:bg-surface hover:text-primary transition-colors"
                    >
                      <span>{item.name}</span>
                      <svg 
                        className={`h-4 w-4 transition-transform duration-200 ${
                          mobileDropdownOpen === item.name ? 'rotate-180' : ''
                        }`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ease-out ${
                      mobileDropdownOpen === item.name ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                      <div className="space-y-1 pl-4">
                        {item.dropdown.map((dropdownItem) => (
                          <Link
                            key={dropdownItem.name}
                            to={dropdownItem.href}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium text-text hover:bg-surface hover:text-primary transition-colors"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <dropdownItem.icon className="h-5 w-5 text-text-secondary" />
                            {dropdownItem.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={item.href}
                    className="block rounded-lg px-3 py-2.5 text-base font-medium text-text hover:bg-surface hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
            
            {/* Mobile Extra Actions */}
            <div className="pt-4 border-t border-border/50 space-y-2">
              <ThemeTrigger 
                onClick={() => {
                  setThemeModalOpen(true);
                  setMobileMenuOpen(false);
                }} 
                variant="mobile"
              />
              <Button
                variant="primary"
                fullWidth
                icon={BrainCircuit}
                iconPosition="left"
                onClick={() => {
                  window.location.href = '/quiz';
                  setMobileMenuOpen(false);
                }}
              >
                Start Learning
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Theme Modal */}
      <ThemeModal isOpen={themeModalOpen} onClose={() => setThemeModalOpen(false)} />
    </header>
  );
}