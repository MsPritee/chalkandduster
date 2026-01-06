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
import { Course } from '../../../types/entities';
import { TeacherUser } from '../../../types/user';
import Loader from '../../../components/Loader';
import { useTabState } from '../../../hooks/useTabState';
import { useTeacherData } from '../../../hooks/useTeacherData';
import CoursesTab from '../tabs/teacher/CoursesTab';
import MaterialsTab from '../tabs/teacher/MaterialsTab';
import AssignmentsTab from '../tabs/teacher/AssignmentsTab';
import GradingTab from '../tabs/teacher/GradingTab';
import AttendanceTab from '../tabs/teacher/AttendanceTab';
import StudentsTab from '../tabs/teacher/StudentsTab';
import AnnouncementsTab from '../tabs/teacher/AnnouncementsTab';

type TabType = 'courses' | 'materials' | 'assignments' | 'grading' | 'attendance' | 'students' | 'announcements';

interface TeacherDashboardContainerProps {
  onLogout: () => void;
}

const TeacherDashboardContainer: React.FC<TeacherDashboardContainerProps> = ({ onLogout }) => {
  const navigate = useNavigate();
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
    refetch,
    refetchCourses,
    refetchStudents,
    refetchAttendance,
    refetchMaterials,
    refetchAssignments,
    refetchSubmissions,
    refetchAnnouncements
  } = useTeacherData();

  // Set first course as selected when courses are loaded
  useEffect(() => {
    if (courses.length > 0 && !selectedCourse) {
      setSelectedCourse(courses[0]);
    }
  }, [courses, selectedCourse]);

  const logout = () => {
    localStorage.removeItem('teacherAuthenticated');
    localStorage.removeItem('teacherUser');
    navigate('/');
  };

  if (loading) {
    return <Loader size="lg" message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refetch}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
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
    <div>
      {selectedCourse ? (
        <div>
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent truncate" title={selectedCourse.name}>{selectedCourse.name}</h2>
            <p className="text-gray-700 mt-1 sm:mt-2 text-sm sm:text-base font-medium line-clamp-2">{selectedCourse.description}</p>
          </div>

          {/* Tab Content */}
          {activeTab === 'courses' && <CoursesTab course={selectedCourse} />}
          {activeTab === 'materials' && <MaterialsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
          {activeTab === 'assignments' && <AssignmentsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
          {activeTab === 'grading' && <GradingTab course={selectedCourse} />}
          {activeTab === 'attendance' && <AttendanceTab course={selectedCourse} teacherId={teacher?.id || ''} />}
          {activeTab === 'students' && <StudentsTab course={selectedCourse} />}
          {activeTab === 'announcements' && <AnnouncementsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
        </div>
      ) : (
        <div className="text-center py-16 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 rounded-2xl border-2 border-dashed border-orange-200">
          <div className="animate-bounce">
            <BookOpen className="h-20 w-20 text-orange-400 mx-auto mb-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">No courses assigned</h3>
          <p className="text-gray-600 text-lg mb-6">You don't have any courses assigned yet. Contact admin for course assignments.</p>
          
          <div className="bg-white/50 backdrop-blur-sm rounded-xl p-6 max-w-md mx-auto">
            <h4 className="font-semibold text-gray-800 mb-2">Next Steps:</h4>
            <ul className="text-left text-gray-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-orange-500 mt-1">•</span>
                Contact your administrator to get courses assigned
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-500 mt-1">•</span>
                Once assigned, courses will appear here automatically
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-500 mt-1">•</span>
                You can then manage materials, assignments, and student attendance
              </li>
            </ul>
          </div>
          
          <button
            onClick={() => navigate('/')}
            className="mt-6 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-200 shadow-lg"
          >
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboardContainer;
