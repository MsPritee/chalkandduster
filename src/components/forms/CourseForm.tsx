import React, { useState, useEffect } from 'react';
import { db } from "../../firebase.ts";
import { collection, getDocs, query, where } from "firebase/firestore";
import { UserType, StudentUser } from '../../types/user';
import { Department, Course } from '../../types/entities';
import { assignStudentsToCourse } from '../../services/courseAssignment';
import Button from '../global/ui/Button';

interface CourseFormProps {
  course: Course | null;
  onSave: (course: Course) => void;
  onCancel: () => void;
}

const CourseForm: React.FC<CourseFormProps> = ({ course, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: course?.name || '',
    description: course?.description || '',
    departmentId: course?.departmentId || '',
    teacherId: course?.teacherId || '',
    studentIds: course?.studentIds || [],

    // Student assignment criteria
    assignedToAll: course?.assignedToAll || false,
    assignedYears: course?.assignedYears || [],
    assignedDivisions: course?.assignedDivisions || [],
    assignedStudents: course?.assignedStudents || []
  });

  const [teachers, setTeachers] = useState<UserType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [students, setStudents] = useState<StudentUser[]>([]);

  const loadStudents = async (departmentId: string) => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "student"), where("departmentId", "==", departmentId));
      const querySnapshot = await getDocs(q);
      const studentList: StudentUser[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        studentList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate()
        } as StudentUser);
      });
      setStudents(studentList);
    } catch (error) {
      console.error("Error loading students:", error);
    }
  };

  useEffect(() => {
    loadTeachers();
    loadDepartments();
  }, []);

  useEffect(() => {
    if (formData.departmentId) {
      loadStudents(formData.departmentId);
    } else {
      setStudents([]);
    }
  }, [formData.departmentId]);

  const loadTeachers = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "teacher"));
      const querySnapshot = await getDocs(q);
      const teacherList: UserType[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        teacherList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate()
        } as UserType);
      });
      setTeachers(teacherList);
    } catch (error) {
      console.error("Error loading teachers:", error);
    }
  };

  const loadDepartments = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "departments"));
      const departmentList: Department[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        departmentList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate()
        } as Department);
      });
      setDepartments(departmentList);
    } catch (error) {
      console.error("Error loading departments:", error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Create course object with criteria
    const courseData: Course = {
      id: course?.id || '',
      name: formData.name,
      description: formData.description,
      departmentId: formData.departmentId,
      teacherId: formData.teacherId,
      studentIds: [], // Will be populated below
      assignedToAll: formData.assignedToAll,
      assignedYears: formData.assignedYears,
      assignedDivisions: formData.assignedDivisions,
      assignedStudents: formData.assignedStudents,
      createdAt: course?.createdAt || new Date()
    };

    // Assign students based on criteria
    courseData.studentIds = assignStudentsToCourse(courseData, students);

    onSave(courseData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Course Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 h-24 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
          <select
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            required
          >
            <option value="">Select a department...</option>
            {departments.map(department => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Teacher</label>
          <select
            value={formData.teacherId}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            required
          >
            <option value="">Select a teacher...</option>
            {teachers.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Student Assignment Settings */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-green-900 mb-4">Student Assignment</h3>
        <p className="text-sm text-green-700 mb-4">
          Choose which students can enroll in this course. Leave empty to assign to all students.
        </p>

        <div className="space-y-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="assignToAll"
              checked={formData.assignedToAll || false}
              onChange={(e) => setFormData({ ...formData, assignedToAll: e.target.checked })}
              className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded-xl"
            />
            <label htmlFor="assignToAll" className="ml-3 block text-sm text-green-900 font-medium">
              Assign to ALL students in department
            </label>
          </div>

          {!formData.assignedToAll && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {/* Years */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Years</label>
                <div className="space-y-3">
                  {['FY', 'SY', 'TY'].map(year => (
                    <label key={year} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.assignedYears?.includes(year) || false}
                        onChange={(e) => {
                          const current = formData.assignedYears || [];
                          const updated = e.target.checked
                            ? [...current, year]
                            : current.filter(y => y !== year);
                          setFormData({ ...formData, assignedYears: updated });
                        }}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm font-medium">{year}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Divisions */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Divisions</label>
                <div className="space-y-3">
                  {['A', 'B', 'C', 'D', 'E'].map(division => (
                    <label key={division} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.assignedDivisions?.includes(division) || false}
                        onChange={(e) => {
                          const current = formData.assignedDivisions || [];
                          const updated = e.target.checked
                            ? [...current, division]
                            : current.filter(d => d !== division);
                          setFormData({ ...formData, assignedDivisions: updated });
                        }}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm font-medium">{division}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Specific Students */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Specific Students (Optional)</label>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {students.map(student => (
                    <label key={student.id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.assignedStudents?.includes(student.id) || false}
                        onChange={(e) => {
                          const current = formData.assignedStudents || [];
                          const updated = e.target.checked
                            ? [...current, student.id]
                            : current.filter(s => s !== student.id);
                          setFormData({ ...formData, assignedStudents: updated });
                        }}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm font-medium">{student.name} ({student.year})</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-green-100 border border-green-300 rounded-xl">
            <p className="text-sm text-green-800">
              <strong>Assignment Summary:</strong>{' '}
              {formData.assignedToAll
                ? 'All students in department can enroll'
                : `Assigned to students in: ${
                    [
                      formData.assignedYears?.length ? `${formData.assignedYears.join(', ')} years` : '',
                      formData.assignedDivisions?.length ? `${formData.assignedDivisions.join(', ')} divisions` : '',
                      formData.assignedStudents?.length ? `${formData.assignedStudents.length} specific students` : ''
                    ].filter(Boolean).join(', ') || 'No specific criteria selected'
                  }`
              }
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
        >
          {course ? 'Update Course' : 'Create Course'}
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          variant="secondary"
          size="lg"
          fullWidth
          className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default CourseForm;