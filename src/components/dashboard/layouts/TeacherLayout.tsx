import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ChevronDown, Settings, HelpCircle, LogOut, User } from 'lucide-react';
import { TeacherUser, StudentUser, AdminUser } from '../../../types/user';
import DashboardNav from '../../DashboardNav';
import ProfileModal from '../shared/ProfileModal';
import { Course } from '../../../types/entities';

interface TeacherLayoutProps {
  children: React.ReactNode;
  teacher: TeacherUser | null;
  courses: Course[];
  selectedCourse: Course | null;
  onCourseChange: (course: Course | null) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: Array<{ id: string; label: string; icon: any }>;
  onLogout: () => void;
  profileModalOpen?: boolean;
  onProfileModalOpen?: (open: boolean) => void;
  onEditProfile?: (user: StudentUser | TeacherUser | AdminUser) => void;
}

const TeacherLayout: React.FC<TeacherLayoutProps> = ({
  children,
  teacher,
  courses,
  selectedCourse,
  onCourseChange,
  activeTab,
  onTabChange,
  tabs,
  onLogout,
  profileModalOpen = false,
  onProfileModalOpen,
  onEditProfile
}) => {
  const navigate = useNavigate();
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
    <div className="relative min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-red-50 overflow-hidden">
      <div className="pointer-events-none absolute -top-16 -left-24 h-80 w-80 bg-orange-300/25 blur-3xl" />
      <div className="pointer-events-none absolute top-48 -right-24 h-72 w-72 bg-rose-300/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 left-12 h-64 w-64 bg-amber-300/20 blur-3xl" />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-orange-50 to-red-50 shadow-xl border-b-2 border-orange-200">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent">Teacher Dashboard</h1>
              {teacher && (
                <span className="text-gray-700 font-medium">Welcome, {teacher.name}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-700 hover:text-gray-900 bg-white/50 px-4 py-2 rounded-xl font-medium hover:bg-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <Home className="h-5 w-5" />
                Home
              </button>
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
                        alert('Help & Support\n\nFor assistance, please contact your administrator.');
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
            title="Navigation"
            theme={{
              primary: 'from-orange-500 to-red-500',
              secondary: 'from-orange-100 to-red-100',
              hover: 'from-orange-100 to-red-100',
              hoverSecondary: 'from-orange-50 to-red-50',
            }}
            localStorageKey="teacherActiveTab"
            queryParamKey="tab"
          >
            {/* Course Selector */}
            {courses.length > 0 && (
              <div className="bg-gradient-to-br from-white via-red-50 to-pink-50 rounded-2xl shadow-xl p-6 border border-red-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">Select Course</h3>
                <select
                  value={selectedCourse?.id || ''}
                  onChange={(e) => {
                    const course = courses.find(c => c.id === e.target.value);
                    onCourseChange(course || null);
                  }}
                  className="w-full border border-red-200 rounded-xl px-4 py-3 text-sm font-medium bg-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </DashboardNav>

          {/* Main Content */}
          <div className="flex-1">
            <div className="max-w-4xl mx-auto bg-gradient-to-br from-white via-gray-50 to-orange-50 rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 border border-orange-100 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm pb-20 sm:pb-24">
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {teacher && (
        <ProfileModal
          isOpen={profileModalOpen || false}
          onClose={() => onProfileModalOpen?.(false)}
          user={teacher}
          userType="teacher"
          courses={courses}
          onEdit={onEditProfile}
        />
      )}
    </div>
  );
};

export default TeacherLayout;
