import React, { useState, useEffect } from 'react';
import { User, ChevronDown, Settings, HelpCircle, LogOut } from 'lucide-react';
import { StudentUser, TeacherUser, AdminUser } from '../../../types/user';
import DashboardNav from '../../DashboardNav';
import ProfileModal from '../shared/ProfileModal';
import { Course } from '../../../types/entities';

interface StudentLayoutProps {
  children: React.ReactNode;
  student: StudentUser | null;
  courses: Course[];
  selectedCourse: Course | null;
  onCourseChange: (course: Course | null) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: Array<{ id: string; label: string; icon: any }>;
  onLogout: () => void;
  profileModalOpen: boolean;
  onProfileModalOpen: (open: boolean) => void;
  // onEditProfile?: (user: StudentUser | TeacherUser | AdminUser) => void;
}

const StudentLayout: React.FC<StudentLayoutProps> = ({
  children,
  student,
  courses,
  selectedCourse,
  onCourseChange,
  activeTab,
  onTabChange,
  tabs,
  onLogout,
  profileModalOpen,
  onProfileModalOpen,
  // onEditProfile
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
    <div className="relative min-h-screen bg-gray-50 overflow-hidden">
      <div className="pointer-events-none absolute -top-20 -left-32 h-80 w-80 bg-indigo-300/30 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -right-16 h-72 w-72 bg-blue-400/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-10 h-60 w-60 bg-purple-300/20 blur-3xl" />
      
      {/* Header */}
      <div className="bg-white shadow-md border-b border-gray-200">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Student Dashboard</h1>
              {student && (
                <span className="text-gray-700 font-medium">Welcome, {student.name}</span>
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
                        onProfileModalOpen(true);
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      Profile Details
                    </button>
                    <button
                      onClick={() => {
                        alert('Help & Support\n\nFor assistance, please contact your teacher or administrator.');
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
              primary: 'from-blue-500 to-indigo-500',
              secondary: 'from-blue-100 to-indigo-100',
              hover: 'from-blue-100 to-indigo-100',
              hoverSecondary: 'from-blue-50 to-indigo-50',
            }}
            localStorageKey="studentActiveTab"
            queryParamKey="tab"
          >
            {/* Course Selector */}
            {courses.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Select Course</h3>
                <select
                  value={selectedCourse?.id || ''}
                  onChange={(e) => {
                    const course = courses.find(c => c.id === e.target.value);
                    onCourseChange(course || null);
                  }}
                  className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-sm font-medium bg-white/50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-200 transition-all duration-300 hover:shadow-xl pb-20 sm:pb-24">
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {student && (
        <ProfileModal
          isOpen={profileModalOpen || false}
          onClose={() => onProfileModalOpen(false)}
          user={student}
          userType="student"
          courses={courses}
          // onEdit={onEditProfile}
        />
      )}
    </div>
  );
};

export default StudentLayout;
