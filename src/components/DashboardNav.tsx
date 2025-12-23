import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, X, Menu, PanelLeftClose, PanelLeftOpen, LucideIcon } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface DashboardNavProps<T extends string = string> {
  tabs: TabItem[];
  activeTab: T;
  onTabChange: (tabId: T) => void;
  title?: string;
  theme?: {
    primary: string;
    secondary: string;
    hover: string;
    hoverSecondary: string;
  };
  localStorageKey?: string;
  queryParamKey?: string;
  children?: React.ReactNode; // For course selector or other sidebar content
}

function DashboardNav<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  title = 'Navigation',
  theme = {
    primary: 'from-indigo-500 to-purple-500',
    secondary: 'from-indigo-100 to-purple-100',
    hover: 'from-indigo-100 to-purple-100',
    hoverSecondary: 'from-indigo-50 to-purple-50',
  },
  localStorageKey,
  queryParamKey = 'tab',
  children,
}: DashboardNavProps<T>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isNavOpen, setIsNavOpen] = useState(() => 
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isDesktop, setIsDesktop] = useState(() => 
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Responsive nav visibility
  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      setIsNavOpen(desktop);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId as T);
    
    // Update URL query param
    const newParams = new URLSearchParams(searchParams);
    newParams.set(queryParamKey, tabId);
    setSearchParams(newParams, { replace: true });
    
    // Update localStorage as fallback
    if (localStorageKey) {
      localStorage.setItem(localStorageKey, tabId);
    }
    
    // Close nav on mobile after selection
    if (!isDesktop) {
      setIsNavOpen(false);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {!isDesktop && isNavOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile menu button */}
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <button
          onClick={() => setIsNavOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-gray-800 shadow-md hover:shadow-lg border border-gray-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Open navigation menu"
          aria-expanded={isNavOpen}
          aria-controls="dashboard-navigation"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          <span>Open menu</span>
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={`relative ${isDesktop ? (isNavOpen ? 'lg:w-72' : 'lg:w-0') : 'w-full'}`}>
        <div
          className={`fixed lg:static top-24 lg:top-0 left-0 z-40 lg:z-auto w-[280px] max-w-full transform transition-all duration-300 ${
            isNavOpen 
              ? 'translate-x-0 opacity-100' 
              : '-translate-x-full lg:-translate-x-full lg:opacity-0 lg:pointer-events-none'
          }`}
        >
          <div className={`bg-gradient-to-br from-white via-gray-50 to-gray-50 rounded-2xl shadow-2xl p-6 border border-gray-100`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold text-gray-900 bg-gradient-to-r ${theme.primary} bg-clip-text text-transparent`}>
                {title}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsNavOpen(!isNavOpen)}
                  className="hidden lg:flex items-center gap-2 rounded-full bg-white/80 text-gray-700 px-3 py-1 text-sm shadow hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  aria-label={isNavOpen ? 'Hide navigation menu' : 'Show navigation menu'}
                  aria-expanded={isNavOpen}
                  aria-controls="dashboard-navigation"
                >
                  {isNavOpen ? <PanelLeftClose className="h-4 w-4" aria-hidden="true" /> : <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />}
                  <span>{isNavOpen ? 'Hide' : 'Show'}</span>
                </button>
                <button
                  onClick={() => setIsNavOpen(false)}
                  className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/80 text-gray-700 shadow hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <nav id="dashboard-navigation" className="space-y-3" aria-label="Dashboard navigation">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      isActive
                        ? `bg-gradient-to-r ${theme.primary} text-white shadow-lg transform scale-105`
                        : `text-gray-700 hover:bg-gradient-to-r hover:${theme.hover} hover:shadow-md`
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="font-semibold">{tab.label}</span>
                    {isActive && <ChevronRight className="h-5 w-5 ml-auto animate-pulse" aria-hidden="true" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Additional sidebar content (e.g., course selector) */}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </>
  );
}

export default DashboardNav;

