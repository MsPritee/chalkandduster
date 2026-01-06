import React, { useEffect } from 'react';
import { Calendar, CheckCircle, TrendingUp } from 'lucide-react';
import { Course } from '../../../../types/entities';
import EmptyState from '../../../EmptyState';
import SkeletonLoader from '../../../SkeletonLoader';
import { useStudentData } from '../../../../hooks/useStudentData';

const AttendanceTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const { attendance, loading, refetchAttendance } = useStudentData();

  useEffect(() => {
    refetchAttendance(course.id);
  }, [course.id, refetchAttendance]);

  const courseAttendance = attendance.filter(record => record.courseId === course.id && record.studentId === studentId);

  if (loading) {
    return <SkeletonLoader variant="list" count={5} />;
  }

  const getAttendanceStats = () => {
    const total = courseAttendance.length;
    const present = courseAttendance.filter(r => r.status === 'present').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, percentage };
  };

  const stats = getAttendanceStats();

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Record</h3>

      {/* Attendance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 shadow-lg border border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-3 rounded-2xl">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-lg font-semibold text-blue-900">Total Classes</span>
          </div>
          <p className="text-3xl font-bold text-blue-700">{stats.total}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 shadow-lg border border-green-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-3 rounded-2xl">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-lg font-semibold text-green-900">Present</span>
          </div>
          <p className="text-3xl font-bold text-green-700">{stats.present}</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 shadow-lg border border-purple-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-purple-100 p-3 rounded-2xl">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-lg font-semibold text-purple-900">Attendance Rate</span>
          </div>
          <p className="text-3xl font-bold text-purple-700">{stats.percentage}%</p>
        </div>
      </div>

      {/* Attendance Records */}
      <div className="space-y-4">
        {courseAttendance.map((record) => (
          <div key={record.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-white via-gray-50 to-blue-50 border border-blue-100 rounded-2xl shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className={`w-4 h-4 rounded-full shadow-lg ${
                record.status === 'present' ? 'bg-gradient-to-r from-green-400 to-green-600' :
                record.status === 'absent' ? 'bg-gradient-to-r from-red-400 to-red-600' : 'bg-gradient-to-r from-yellow-400 to-yellow-600'
              }`} />
              <div>
                <p className="font-bold text-gray-900 text-lg">{record.date.toLocaleDateString()}</p>
                <p className="text-sm text-gray-600 capitalize bg-gray-100 px-2 py-1 rounded-full inline-block mt-1">{record.status}</p>
              </div>
            </div>
            {record.notes && (
              <p className="text-sm text-blue-700 bg-blue-100 px-3 py-2 rounded-xl shadow-sm">{record.notes}</p>
            )}
          </div>
        ))}

        {courseAttendance.length === 0 && (
          <EmptyState
            icon={Calendar}
            title="No attendance records"
            description="Attendance records will appear here once marked by your teacher"
            variant="minimal"
            className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-blue-200"
          />
        )}
      </div>
    </div>
  );
};

export default AttendanceTab;