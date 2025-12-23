import React, { useState } from 'react';
import { ChevronRight, Menu, X } from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface VerticalMenuProps {
  items: MenuItem[];
  activeItem: string;
  onItemClick: (id: string) => void;
  title?: string;
  className?: string;
}

const VerticalMenu: React.FC<VerticalMenuProps> = ({
  items,
  activeItem,
  onItemClick,
  title = "Navigation",
  className = ""
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobile = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const handleItemClick = (id: string) => {
    onItemClick(id);
    // Close mobile menu on item click
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleMobile}
          className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-3 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
        >
          {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <div className={`hidden lg:block fixed left-0 top-0 h-full bg-gradient-to-br from-white via-indigo-50 to-purple-50 shadow-2xl border-r-2 border-indigo-200 transition-all duration-300 z-30 ${isCollapsed ? 'w-20' : 'w-72'} ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-indigo-100">
          {!isCollapsed && (
            <h2 className="text-xl font-bold text-gray-900 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {title}
            </h2>
          )}
          <button
            onClick={toggleCollapse}
            className="text-indigo-600 hover:text-indigo-800 p-2 rounded-lg hover:bg-indigo-100 transition-all duration-200 transform hover:scale-110"
          >
            <ChevronRight className={`h-5 w-5 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100 hover:shadow-md'
                }`}
              >
                <Icon className={`h-6 w-6 flex-shrink-0 ${isActive ? 'text-white' : 'text-indigo-500 group-hover:text-indigo-600'}`} />
                {!isCollapsed && (
                  <>
                    <span className="font-semibold truncate">{item.label}</span>
                    {isActive && <ChevronRight className="h-5 w-5 ml-auto animate-pulse" />}
                  </>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden fixed left-0 top-0 h-full bg-gradient-to-br from-white via-indigo-50 to-purple-50 shadow-2xl border-r-2 border-indigo-200 transition-all duration-300 z-40 w-72 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-indigo-100">
          <h2 className="text-xl font-bold text-gray-900 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {title}
          </h2>
          <button
            onClick={toggleMobile}
            className="text-indigo-600 hover:text-indigo-800 p-2 rounded-lg hover:bg-indigo-100 transition-all duration-200 transform hover:scale-110"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg transform scale-105'
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100 hover:shadow-md'
                }`}
              >
                <Icon className={`h-6 w-6 ${isActive ? 'text-white' : 'text-indigo-500'}`} />
                <span className="font-semibold">{item.label}</span>
                {isActive && <ChevronRight className="h-5 w-5 ml-auto animate-pulse" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content Spacer for Desktop */}
      <div className={`hidden lg:block transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-72'}`} />
    </>
  );
};

export default VerticalMenu;