import React, { useState, useEffect } from 'react';
import { User, ChevronDown, Settings, HelpCircle, LogOut } from 'lucide-react';
import { AdminUser, StudentUser, TeacherUser } from '../../../types/user';
import DashboardNav from '../../DashboardNav';
import ProfileModal from '../shared/ProfileModal';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: Array<{ id: string; label: string; icon: any }>;
  onLogout: () => void;
  admin?: AdminUser | null;
  profileModalOpen?: boolean;
  onProfileModalOpen?: (open: boolean) => void;
  onEditProfile?: (user: StudentUser | TeacherUser | AdminUser) => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  tabs,
  onLogout,
  admin,
  profileModalOpen = false,
  onProfileModalOpen,
  onEditProfile
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.profile-dropdown')) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <div className="pointer-events-none absolute -top-16 -left-28 h-88 w-88 bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute top-52 -right-32 h-80 w-80 bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 left-16 h-72 w-72 bg-secondary/10 blur-3xl" />
      
      {/* Header */}
      <div className="bg-surface border-b border-border shadow-theme-sm">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Admin Dashboard</h1>
              {admin && (
                <span className="text-gray-700 font-medium">Welcome, {admin.name}</span>
              )}
            </div>
            <div className="flex items-center gap-4 relative">
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="text-gray-700 hover:text-gray-900 bg-white/50 px-4 py-2 rounded-xl font-medium hover:bg-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                >
                  <User className="h-5 w-5" />
                  Profile
                  <ChevronDown className={`h-4 w-4 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileDropdownOpen && (
                  <div className="profile-dropdown absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50">
                    <button
                      onClick={() => {
                        onProfileModalOpen?.(true);
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      Profile Details
                    </button>
                    <button
                      onClick={() => {
                        alert('Help & Support\n\nFor assistance, please contact your system administrator.');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <HelpCircle className="h-4 w-4" />
                      Help
                    </button>
                    <hr className="my-2 border-gray-200" />
                    <button
                      onClick={() => {
                        onLogout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8 px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 relative">
          {/* Sidebar Navigation */}
          <DashboardNav
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={onTabChange}
            title="Management"
            theme={{
              primary: 'from-indigo-500 to-purple-500',
              secondary: 'from-indigo-100 to-purple-100',
              hover: 'from-indigo-100 to-purple-100',
              hoverSecondary: 'from-indigo-50 to-purple-50',
            }}
            localStorageKey="adminActiveTab"
            queryParamKey="tab"
          />

          {/* Main Content */}
          <div className="flex-1">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200 transition-all duration-300 hover:shadow-xl">
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {admin && (
        <ProfileModal
          isOpen={profileModalOpen || false}
          onClose={() => onProfileModalOpen?.(false)}
          user={admin}
          userType="admin"
          onEdit={onEditProfile}
        />
      )}
    </div>
  );
};

export default AdminLayout;
