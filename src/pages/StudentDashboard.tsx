import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  CheckCircle,
  Calendar,
  Megaphone,
  Award,
  TrendingUp
} from 'lucide-react';
import { Course } from '../types/entities';
import Loader from '../components/Loader';
import { useTabState } from '../hooks/useTabState';
import { useStudentData } from '../hooks/useStudentData';
import StudentLayout from '../components/dashboard/layouts/StudentLayout';
import StudentDashboardContainer from '../components/dashboard/containers/StudentDashboardContainer';

type TabType = 'courses' | 'materials' | 'assignments' | 'exams' | 'attendance' | 'announcements' | 'progress';

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useTabState<TabType>({
    defaultTab: 'courses',
    localStorageKey: 'studentActiveTab',
    queryParamKey: 'tab',
    validTabs: ['courses', 'materials', 'assignments', 'exams', 'attendance', 'announcements', 'progress'],
  });
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Use the custom hook for all data fetching
  const {
    student,
    courses,
    loading,
    error,
    refetch
  } = useStudentData();

  // Set first course as selected when courses are loaded
  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0]);
    }
  }, [courses, selectedCourse]);

  const logout = () => {
    localStorage.removeItem('studentAuthenticated');
    localStorage.removeItem('studentUser');
    navigate('/student/login');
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
    { id: 'courses' as TabType, label: 'My Courses', icon: BookOpen },
    { id: 'materials' as TabType, label: 'Materials', icon: FileText },
    { id: 'assignments' as TabType, label: 'Assignments', icon: CheckCircle },
    { id: 'exams' as TabType, label: 'Exams', icon: Award },
    { id: 'attendance' as TabType, label: 'Attendance', icon: Calendar },
    { id: 'announcements' as TabType, label: 'Announcements', icon: Megaphone },
    { id: 'progress' as TabType, label: 'Progress', icon: TrendingUp },
  ];

  return (
    <StudentLayout
      student={student}
      courses={courses}
      selectedCourse={selectedCourse}
      onCourseChange={setSelectedCourse}
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab as TabType)}
      tabs={tabs}
      onLogout={logout}
      profileModalOpen={profileModalOpen}
      onProfileModalOpen={setProfileModalOpen}
    >
      <StudentDashboardContainer 
        activeTab={activeTab}
      />
    </StudentLayout>
  );
};

export default StudentDashboard;


