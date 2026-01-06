import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, Users } from 'lucide-react';
import { db } from "../../../../firebase";
import { collection, query, where, getDocs, addDoc, updateDoc, doc } from "firebase/firestore";
import { Course, Attendance } from '../../../../types/entities';
import { StudentUser } from '../../../../types/user';
import Card from "../../../Card";

interface AttendanceTabProps {
  course: Course;
  teacherId: string;
}

const AttendanceTab: React.FC<AttendanceTabProps> = ({ course, teacherId }) => {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markingAttendance, setMarkingAttendance] = useState(false);

  useEffect(() => {
    loadData();
  }, [course.id, selectedDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load students for this course
      const studentsData: StudentUser[] = [];
      for (const studentId of course.studentIds) {
        const studentQuery = query(
          collection(db, "users"),
          where("id", "==", studentId)
        );
        const studentSnapshot = await getDocs(studentQuery);
        if (!studentSnapshot.empty) {
          const studentData = studentSnapshot.docs[0].data();
          studentsData.push({
            id: studentSnapshot.docs[0].id,
            ...studentData,
            createdAt: studentData.createdAt.toDate()
          } as StudentUser);
        }
      }
      setStudents(studentsData);

      // Load attendance records for selected date
      const attendanceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", course.id),
        where("date", "==", new Date(selectedDate))
      );
      const attendanceSnapshot = await getDocs(attendanceQuery);
      const records = attendanceSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date.toDate()
      })) as Attendance[];
      setAttendanceRecords(records);
    } catch (error) {
      console.error("Error loading attendance data:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (studentId: string, status: 'present' | 'absent' | 'late') => {
    try {
      setMarkingAttendance(true);
      
      // Check if attendance record already exists
      const existingRecord = attendanceRecords.find(
        record => record.studentId === studentId
      );

      if (existingRecord) {
        // Update existing record
        await updateDoc(doc(db, "attendance", existingRecord.id), {
          status,
          updatedAt: new Date()
        });
      } else {
        // Create new record
        await addDoc(collection(db, "attendance"), {
          courseId: course.id,
          studentId,
          date: new Date(selectedDate),
          status,
          markedBy: teacherId,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }

      await loadData();
    } catch (error) {
      console.error("Error marking attendance:", error);
    } finally {
      setMarkingAttendance(false);
    }
  };

  const getStudentAttendance = (studentId: string) => {
    return attendanceRecords.find(record => record.studentId === studentId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Attendance Management</h3>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-xl">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-green-900">Present</p>
              <p className="text-2xl font-bold text-green-700">
                {attendanceRecords.filter(r => r.status === 'present').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="flex items-center gap-3">
            <div className="bg-red-100 p-2 rounded-xl">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-red-900">Absent</p>
              <p className="text-2xl font-bold text-red-700">
                {attendanceRecords.filter(r => r.status === 'absent').length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 p-2 rounded-xl">
              <Calendar className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-yellow-900">Late</p>
              <p className="text-2xl font-bold text-yellow-700">
                {attendanceRecords.filter(r => r.status === 'late').length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        {students.map((student) => {
          const attendance = getStudentAttendance(student.id);
          return (
            <Card key={student.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{student.name}</h4>
                    <p className="text-sm text-gray-600">{student.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => markAttendance(student.id, 'present')}
                    disabled={markingAttendance}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      attendance?.status === 'present'
                        ? 'bg-green-600 text-white'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    onClick={() => markAttendance(student.id, 'late')}
                    disabled={markingAttendance}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      attendance?.status === 'late'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    }`}
                  >
                    Late
                  </button>
                  <button
                    onClick={() => markAttendance(student.id, 'absent')}
                    disabled={markingAttendance}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      attendance?.status === 'absent'
                        ? 'bg-red-600 text-white'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            </Card>
          );
        })}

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

export default AttendanceTab;