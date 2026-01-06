import React, { useEffect, useState } from 'react';
import { CheckCircle, Award, Calendar } from 'lucide-react';
import { Course } from '../../../../types/entities';
import SkeletonLoader from '../../../SkeletonLoader';
import { useStudentData } from '../../../../hooks/useStudentData';

const ProgressTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const { assignments, submissions, attendance, exams, examAttempts, loading, refetchAssignments, refetchSubmissions, refetchAttendance, refetchExams } = useStudentData();

  const [progress, setProgress] = useState({
    assignmentsCompleted: 0,
    totalAssignments: 0,
    averageGrade: 0,
    attendanceRate: 0,
    examsCompleted: 0,
    totalExams: 0
  });

  useEffect(() => {
    refetchAssignments(course.id);
    refetchSubmissions(course.id);
    refetchAttendance(course.id);
    refetchExams(course.id);
  }, [course.id]);

  useEffect(() => {
    calculateProgress();
  }, [assignments, submissions, attendance, exams, examAttempts, course.id, studentId]);

  const calculateProgress = () => {
    try {
      // Filter data for current course and student
      const courseAssignments = assignments.filter(a => a.courseId === course.id);
      const courseSubmissions = submissions.filter(s => 
        courseAssignments.some(a => a.id === s.assignmentId)
      );
      const courseAttendance = attendance.filter(a => a.courseId === course.id && a.studentId === studentId);
      const courseExams = exams.filter(e => e.courseId === course.id);
      const courseExamAttempts = examAttempts.filter(ea => 
        courseExams.some(e => e.id === ea.examId)
      );

      // Calculate assignment progress
      const totalAssignments = courseAssignments.length;
      const completedAssignments = courseSubmissions.length;
      
      const gradedSubmissions = courseSubmissions.filter(s => s.grade !== undefined);
      const totalGrade = gradedSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0);
      const averageGrade = gradedSubmissions.length > 0 ? Math.round(totalGrade / gradedSubmissions.length) : 0;

      // Calculate attendance rate
      const totalClasses = courseAttendance.length;
      const presentClasses = courseAttendance.filter(a => a.status === 'present').length;
      const attendanceRate = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

      // Calculate exam progress
      const totalExams = courseExams.length;
      const completedExams = courseExamAttempts.length;

      setProgress({
        assignmentsCompleted: completedAssignments,
        totalAssignments,
        averageGrade,
        attendanceRate,
        examsCompleted: completedExams,
        totalExams
      });
    } catch (error) {
      console.error("Error calculating progress:", error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader variant="card" count={2} />
        <SkeletonLoader variant="list" count={3} />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Learning Progress</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-10">
        <div className="bg-gradient-to-br from-white via-green-50 to-emerald-50 border border-green-200 rounded-2xl p-8 shadow-xl hover:shadow-2xl hover:transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-green-100 p-4 rounded-2xl">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">Assignments</h4>
              <p className="text-sm text-gray-600 font-medium">Completed tasks</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-4">
            {progress.assignmentsCompleted}/{progress.totalAssignments}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
            <div
              className="bg-gradient-to-r from-green-400 to-green-600 h-3 rounded-full shadow-lg"
              style={{ width: `${progress.totalAssignments > 0 ? (progress.assignmentsCompleted / progress.totalAssignments) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 shadow-xl hover:shadow-2xl hover:transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-blue-100 p-4 rounded-2xl">
              <Award className="h-10 w-10 text-blue-600" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">Average Grade</h4>
              <p className="text-sm text-gray-600 font-medium">Performance score</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-4">
            {progress.averageGrade}%
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
            <div
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-3 rounded-full shadow-lg"
              style={{ width: `${progress.averageGrade}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-8 shadow-xl hover:shadow-2xl hover:transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-purple-100 p-4 rounded-2xl">
              <Calendar className="h-10 w-10 text-purple-600" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">Attendance</h4>
              <p className="text-sm text-gray-600 font-medium">Class participation</p>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-900 mb-4">
            {progress.attendanceRate}%
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
            <div
              className="bg-gradient-to-r from-purple-400 to-purple-600 h-3 rounded-full shadow-lg"
              style={{ width: `${progress.attendanceRate}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-white via-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-8 shadow-xl">
        <h4 className="text-2xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Exam Performance</h4>
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-700 font-semibold text-lg">Exams Completed</span>
          <span className="font-bold text-gray-900 text-xl bg-indigo-100 px-4 py-2 rounded-full">
            {progress.examsCompleted} of {progress.totalExams}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 mt-4 shadow-inner">
          <div
            className="bg-gradient-to-r from-indigo-400 to-purple-600 h-4 rounded-full shadow-lg"
            style={{ width: `${progress.totalExams > 0 ? (progress.examsCompleted / progress.totalExams) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProgressTab;