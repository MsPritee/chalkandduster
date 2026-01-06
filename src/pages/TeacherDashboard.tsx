import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Upload,
  FileText,
  Users,
  Calendar,
  Megaphone,
  CheckCircle
} from 'lucide-react';
import { Course } from '../types/entities';
import Loader from '../components/Loader';
import { useTabState } from '../hooks/useTabState';
import { useTeacherData } from '../hooks/useTeacherData';
import TeacherLayout from '../components/dashboard/layouts/TeacherLayout';
import TeacherDashboardContainer from '../components/dashboard/containers/TeacherDashboardContainer';

type TabType = 'courses' | 'materials' | 'assignments' | 'grading' | 'attendance' | 'students' | 'announcements';

const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useTabState<TabType>({
    defaultTab: 'courses',
    localStorageKey: 'teacherActiveTab',
    queryParamKey: 'tab',
    validTabs: ['courses', 'materials', 'assignments', 'grading', 'attendance', 'students', 'announcements'],
  });
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Use the custom hook for all data fetching
  const {
    teacher,
    courses,
    loading,
    error,
    refetch
  } = useTeacherData();

  // Set first course as selected when courses are loaded
  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0]);
    }
  }, [courses, selectedCourse]);

  const logout = () => {
    localStorage.removeItem('teacherAuthenticated');
    navigate('/teacher/login');
  };

  const handleEditProfile = (user: any) => {
    // For now, show an alert with the updated user data
    // In a real app, this would save to the database
    console.log('Saving updated profile:', user);
    alert(`Profile updated successfully!\n\nName: ${user.name}\nEmail: ${user.email}\nDepartment: ${user.departmentId || 'N/A'}\n\nIn a real application, this would save to the database.`);
  };

  if (loading) {
    return <Loader size="lg" message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-error mb-4">Error</h2>
          <p className="text-text-secondary mb-4">{error}</p>
          <button
            onClick={refetch}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'courses' as TabType, label: 'Courses', icon: BookOpen },
    { id: 'materials' as TabType, label: 'Materials', icon: Upload },
    { id: 'assignments' as TabType, label: 'Assignments', icon: FileText },
    { id: 'grading' as TabType, label: 'Grading', icon: CheckCircle },
    { id: 'attendance' as TabType, label: 'Attendance', icon: Calendar },
    { id: 'students' as TabType, label: 'Students', icon: Users },
    { id: 'announcements' as TabType, label: 'Announcements', icon: Megaphone },
  ];

  return (
    <TeacherLayout
      teacher={teacher}
      courses={courses}
      selectedCourse={selectedCourse}
      onCourseChange={setSelectedCourse}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabType)}
      tabs={tabs}
      onLogout={logout}
      profileModalOpen={profileModalOpen}
      onProfileModalOpen={setProfileModalOpen}
      onEditProfile={handleEditProfile}
    >
      <TeacherDashboardContainer onLogout={logout} />
    </TeacherLayout>
  );
};

export default TeacherDashboard;
