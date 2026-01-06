import React, { useState, useEffect } from 'react';
import { db } from "../../firebase.ts";
import { collection, getDocs } from "firebase/firestore";
import { UserType, TeacherUser, StudentUser } from '../../types/user';
import { Department, Batch } from '../../types/entities';

interface UserFormProps {
  user: UserType | null;
  onSave: (user: UserType) => void;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSave, onCancel }) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'student' as 'teacher' | 'student',
    departmentId: (user as TeacherUser | StudentUser)?.departmentId || '',
    batchId: (user as StudentUser)?.batchId || '',
    assignedCourses: (user as TeacherUser)?.assignedCourses || [],
    enrolledCourses: (user as StudentUser)?.enrolledCourses || [],
    active: user?.active ?? true,
    // Student categorization fields
    program: (user as StudentUser)?.program || '',
    year: (user as StudentUser)?.year || '',
    division: (user as StudentUser)?.division || '',
    rollNumber: (user as StudentUser)?.rollNumber || '',
    medium: (user as StudentUser)?.medium || '',
    specialization: (user as StudentUser)?.specialization || ''
  });

  useEffect(() => {
    loadDepartments();
    loadBatches();
  }, []);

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

  const loadBatches = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "batches"));
      const batchList: Batch[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        batchList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate()
        } as Batch);
      });
      setBatches(batchList);
    } catch (error) {
      console.error("Error loading batches:", error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Create user object based on role
    const userData: UserType = formData.role === 'teacher' ? {
      id: user?.id || '',
      name: formData.name,
      email: formData.email,
      role: 'teacher',
      createdAt: user?.createdAt || new Date(),
      active: formData.active,
      departmentId: formData.departmentId,
      assignedCourses: formData.assignedCourses
    } as TeacherUser : {
      id: user?.id || '',
      name: formData.name,
      email: formData.email,
      role: 'student',
      createdAt: user?.createdAt || new Date(),
      active: formData.active,
      departmentId: formData.departmentId,
      batchId: formData.batchId,
      enrolledCourses: formData.enrolledCourses,
      // Student categorization fields
      program: formData.program,
      year: formData.year,
      division: formData.division,
      rollNumber: formData.rollNumber,
      medium: formData.medium,
      ...(formData.specialization && { specialization: formData.specialization })
    } as StudentUser;

    // Add password for new users
    if (!user && formData.password) {
      (userData as any).password = formData.password;
    }

    onSave(userData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            required
          />
        </div>

        {!user && (
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              required
            />
          </div>
        )}

        <div className={user ? "sm:col-span-2" : ""}>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as 'teacher' | 'student' })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          >
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Department</label>
          <select
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          >
            <option value="">Select a department...</option>
            {departments.map(department => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>

        {formData.role === 'student' && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Batch</label>
            <select
              value={formData.batchId}
              onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            >
              <option value="">Select a batch...</option>
              {batches.map(batch => (
                <option key={batch.id} value={batch.id}>
                  {batch.name} ({batch.year})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Student Categorization Fields */}
      {formData.role === 'student' && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-blue-900 mb-4">Academic Information</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Program / Course *</label>
              <select
                value={formData.program}
                onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 transition-all"
                required
              >
                <option value="">Select Program</option>
                <option value="B.Sc IT">B.Sc IT</option>
                <option value="B.Sc CS">B.Sc CS</option>
                <option value="B.Com">B.Com</option>
                <option value="BMS">BMS</option>
                <option value="BA">BA</option>
                <option value="B.Sc">B.Sc</option>
                <option value="M.Sc">M.Sc</option>
                <option value="M.Com">M.Com</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Year *</label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 transition-all"
                required
              >
                <option value="">Select Year</option>
                <option value="FY">FY (First Year)</option>
                <option value="SY">SY (Second Year)</option>
                <option value="TY">TY (Third Year)</option>
                <option value="Grade 1">Grade 1</option>
                <option value="Grade 2">Grade 2</option>
                <option value="Grade 3">Grade 3</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Division / Section *</label>
              <select
                value={formData.division}
                onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 transition-all"
                required
              >
                <option value="">Select Division</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="E">E</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number / Enrollment No. *</label>
              <input
                type="text"
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                placeholder="e.g., 2021001"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medium *</label>
              <select
                value={formData.medium}
                onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                required
              >
                <option value="">Select Medium</option>
                <option value="English">English</option>
                <option value="Marathi">Marathi</option>
                <option value="Hindi">Hindi</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization (Optional)</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder="e.g., Finance, Marketing"
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <button
          type="submit"
          className="flex-1 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          {user ? 'Update User' : 'Add User'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all duration-200"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default UserForm;
