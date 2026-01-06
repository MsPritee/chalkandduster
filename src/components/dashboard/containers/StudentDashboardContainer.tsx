import React, { useState, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import { Course } from '../../../types/entities';
import Loader from '../../../components/Loader';
import { useStudentData } from '../../../hooks/useStudentData';
import CoursesTab from '../tabs/student/CoursesTab';
import MaterialsTab from '../tabs/student/MaterialsTab';
import AssignmentsTab from '../tabs/student/AssignmentsTab';
import ExamsTab from '../tabs/student/ExamsTab';
import AttendanceTab from '../tabs/student/AttendanceTab';
import AnnouncementsTab from '../tabs/student/AnnouncementsTab';
import ProgressTab from '../tabs/student/ProgressTab';

type TabType = 'courses' | 'materials' | 'assignments' | 'exams' | 'attendance' | 'announcements' | 'progress';

interface StudentDashboardContainerProps {
  activeTab: TabType;
}

const StudentDashboardContainer: React.FC<StudentDashboardContainerProps> = ({ 
  activeTab
}) => {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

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

  return (
    <div>
      {selectedCourse ? (
        <div>
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent truncate" title={selectedCourse.name}>{selectedCourse.name}</h2>
            <p className="text-gray-700 mt-1 sm:mt-2 text-sm sm:text-base font-medium line-clamp-2">{selectedCourse.description}</p>
          </div>

          {/* Tab Content */}
          {activeTab === 'courses' && <CoursesTab course={selectedCourse} />}
          {activeTab === 'materials' && <MaterialsTab course={selectedCourse} />}
          {activeTab === 'assignments' && <AssignmentsTab course={selectedCourse} studentId={student?.id || ''} />}
          {activeTab === 'exams' && <ExamsTab course={selectedCourse} student={student} />}
          {activeTab === 'attendance' && <AttendanceTab course={selectedCourse} studentId={student?.id || ''} />}
          {activeTab === 'announcements' && <AnnouncementsTab course={selectedCourse} />}
          {activeTab === 'progress' && <ProgressTab course={selectedCourse} studentId={student?.id || ''} />}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <div className="animate-bounce">
            <BookOpen className="h-20 w-20 text-blue-400 mx-auto mb-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">No courses enrolled</h3>
          <p className="text-gray-600 text-lg">You haven't been enrolled in any courses yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
};

export default StudentDashboardContainer;
