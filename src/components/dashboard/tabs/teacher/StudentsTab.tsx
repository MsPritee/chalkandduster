import React, { useState, useEffect } from 'react';
import { Users, BarChart3, CheckCircle, Calendar, FileText } from 'lucide-react';
import { db } from "../../../../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Course, StudentUser } from '../../../types/entities';
import Loader from "../../../Loader";

interface StudentsTabProps {
  course: Course;
}

const StudentsTab: React.FC<StudentsTabProps> = ({ course }) => {
  const [students, setStudents] = useState<(StudentUser & { performance?: { averageGrade: number; attendanceRate: number; submissionsCount: number } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentsWithPerformance();
  }, [course.studentIds]);

  const loadStudentsWithPerformance = async () => {
    try {
      setLoading(true);
      if (course.studentIds.length === 0) {
        setStudents([]);
        return;
      }

      // Load student details with performance data
      const studentsData: (StudentUser & { performance?: { averageGrade: number; attendanceRate: number; submissionsCount: number } })[] = [];

      for (const studentId of course.studentIds) {
        const studentDoc = await getDocs(query(collection(db, "users"), where("id", "==", studentId)));
        if (!studentDoc.empty) {
          const studentData = studentDoc.docs[0].data();
          const student = {
            id: studentDoc.docs[0].id,
            ...studentData,
            createdAt: studentData.createdAt.toDate()
          } as StudentUser;

          // Calculate performance metrics
          const performance = await calculateStudentPerformance(studentId, course.id);
          studentsData.push({ ...student, performance });
        }
      }
      setStudents(studentsData);
    } catch (error) {
      console.error("Error loading students:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStudentPerformance = async (studentId: string, courseId: string) => {
    try {
      // Get submissions for this course's assignments
      const assignmentsQuery = query(
        collection(db, "assignments"),
        where("courseId", "==", courseId)
      );
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      const assignmentIds = assignmentsSnapshot.docs.map(doc => doc.id);

      let totalGrade = 0;
      let gradedCount = 0;
      let submissionsCount = 0;

      for (const assignmentId of assignmentIds) {
        const submissionQuery = query(
          collection(db, "submissions"),
          where("assignmentId", "==", assignmentId),
          where("studentId", "==", studentId)
        );
        const submissionSnapshot = await getDocs(submissionQuery);

        if (!submissionSnapshot.empty) {
          submissionsCount++;
          const submission = submissionSnapshot.docs[0].data();
          if (submission.grade !== undefined) {
            totalGrade += submission.grade;
            gradedCount++;
          }
        }
      }

      // Calculate attendance rate (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const attendanceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("studentId", "==", studentId),
        where("date", ">=", thirtyDaysAgo)
      );
      const attendanceSnapshot = await getDocs(attendanceQuery);

      const totalClasses = attendanceSnapshot.size;
      const presentClasses = attendanceSnapshot.docs.filter(doc => doc.data().status === 'present').length;
      const attendanceRate = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

      return {
        averageGrade: gradedCount > 0 ? totalGrade / gradedCount : 0,
        attendanceRate,
        submissionsCount
      };
    } catch (error) {
      console.error("Error calculating performance:", error);
      return { averageGrade: 0, attendanceRate: 0, submissionsCount: 0 };
    }
  };

  if (loading) {
    return <Loader size="sm" message="Loading students..." />;
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Enrolled Students ({students.length})</h3>
      <div className="space-y-6">
        {students.map((student) => (
          <div key={student.id} className="bg-gradient-to-r from-white via-red-50 to-pink-50 border border-red-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h4 className="font-bold text-gray-900 text-lg">{student.name}</h4>
                <p className="text-gray-700 text-sm font-medium">{student.email}</p>
                <p className="text-xs text-red-600 font-medium mt-2 bg-red-100 px-3 py-1 rounded-full inline-block">
                  Department: {student.departmentId || 'Not assigned'} | Batch: {student.batchId || 'Not assigned'}
                </p>
              </div>
              <button className="bg-indigo-500 text-white px-4 py-2 rounded-xl hover:bg-indigo-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                View Details
              </button>
            </div>

            {student.performance && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 shadow-lg border border-blue-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-100 p-2 rounded-xl">
                      <CheckCircle className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-lg font-semibold text-blue-900">Average Grade</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-700">
                    {student.performance.averageGrade.toFixed(1)}%
                  </p>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-4 shadow-lg border border-green-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-green-100 p-2 rounded-xl">
                      <Calendar className="h-5 w-5 text-green-600" />
                    </div>
                    <span className="text-lg font-semibold text-green-900">Attendance Rate</span>
                  </div>
                  <p className="text-2xl font-bold text-green-700">
                    {student.performance.attendanceRate.toFixed(1)}%
                  </p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4 shadow-lg border border-purple-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-purple-100 p-2 rounded-xl">
                      <FileText className="h-5 w-5 text-purple-600" />
                    </div>
                    <span className="text-lg font-semibold text-purple-900">Submissions</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-700">
                    {student.performance.submissionsCount}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}

        {students.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-gray-500">No students enrolled</h4>
            <p className="text-sm text-gray-400 mt-1">Students will appear here once enrolled</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentsTab;
