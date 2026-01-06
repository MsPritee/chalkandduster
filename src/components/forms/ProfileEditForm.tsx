import React, { useState, useEffect } from 'react';
import { db } from "../../firebase.ts";
import { collection, getDocs } from "firebase/firestore";
import { StudentUser, TeacherUser, AdminUser } from '../../types/user';
import { Department, Batch } from '../../types/entities';
import { ProfileService } from '../../services/profileService';

interface ProfileEditFormProps {
  user: StudentUser | TeacherUser | AdminUser | null;
  userType: 'student' | 'teacher' | 'admin';
  onSave: (user: StudentUser | TeacherUser | AdminUser) => void;
  onCancel: () => void;
}

const ProfileEditForm: React.FC<ProfileEditFormProps> = ({ user, userType, onSave, onCancel }) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    // Teacher specific fields
    departmentId: (user as TeacherUser)?.departmentId || '',
    assignedCourses: (user as TeacherUser)?.assignedCourses || [],
    // Student specific fields
    program: (user as StudentUser)?.program || '',
    year: (user as StudentUser)?.year || '',
    division: (user as StudentUser)?.division || '',
    rollNumber: (user as StudentUser)?.rollNumber || '',
    medium: (user as StudentUser)?.medium || '',
    specialization: (user as StudentUser)?.specialization || '',
    batchId: (user as StudentUser)?.batchId || '',
    enrolledCourses: (user as StudentUser)?.enrolledCourses || [],
    // Admin specific fields
    username: (user as AdminUser)?.username || ''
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    setIsLoading(true);

    // Prepare update data based on user type
    const updateData = {
      name: formData.name,
      email: formData.email,
      ...(userType === 'admin' && { username: formData.username }),
      ...(userType === 'teacher' && { 
        departmentId: formData.departmentId,
        assignedCourses: formData.assignedCourses 
      }),
      ...(userType === 'student' && { 
        program: formData.program,
        year: formData.year,
        division: formData.division,
        rollNumber: formData.rollNumber,
        medium: formData.medium,
        specialization: formData.specialization,
        batchId: formData.batchId,
        enrolledCourses: formData.enrolledCourses
      })
    };

    // Create updated user object
    let updatedUser: StudentUser | TeacherUser | AdminUser;
    
    if (userType === 'admin') {
      updatedUser = { ...user as AdminUser, ...updateData } as AdminUser;
    } else if (userType === 'teacher') {
      updatedUser = { ...user as TeacherUser, ...updateData } as TeacherUser;
    } else {
      updatedUser = { ...user as StudentUser, ...updateData } as StudentUser;
    }
    
    try {
      // Try to update database with fallback strategies
      const result = await ProfileService.updateProfileWithFallback(
        user.id,
        userType,
        updateData,
        updatedUser
      );

      console.log(`Profile update result: ${result.method} - ${result.message}`);
      
      // Show appropriate message based on update method
      if (result.method === 'direct') {
        alert('✅ Profile updated successfully in database!');
      } else if (result.method === 'queue') {
        alert('📤 Profile update submitted for processing. Changes will be reflected soon.');
      } else {
        alert('💾 Profile updated locally. Database update requires admin permissions.\n\nYour changes are visible immediately but will need admin approval to be saved permanently.');
      }
      
      onSave(updatedUser);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('❌ Error updating profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information - Common for all users */}
      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </div>

      {/* Admin Specific Fields */}
      {userType === 'admin' && (
        <div className="bg-indigo-50 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-indigo-900">Admin Information</h3>
          
          <div>
            <label className="block text-sm font-medium text-indigo-700 mb-2">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
        </div>
      )}

      {/* Teacher Specific Fields */}
      {userType === 'teacher' && (
        <div className="bg-orange-50 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-orange-900">Professional Information</h3>
          
          <div>
            <label className="block text-sm font-medium text-orange-700 mb-2">
              Department
            </label>
            <select
              name="departmentId"
              value={formData.departmentId}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              required
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Student Specific Fields */}
      {userType === 'student' && (
        <div className="bg-blue-50 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-blue-900">Academic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Program
              </label>
              <input
                type="text"
                name="program"
                value={formData.program}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Year
              </label>
              <input
                type="text"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Division
              </label>
              <input
                type="text"
                name="division"
                value={formData.division}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Roll Number
              </label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Medium
              </label>
              <input
                type="text"
                name="medium"
                value={formData.medium}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-2">
                Specialization
              </label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-700 mb-2">
              Batch
            </label>
            <select
              name="batchId"
              value={formData.batchId}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Batch (Optional)</option>
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Saving...
            </>
          ) : (
            'Save Changes'
          )}
        </button>
      </div>
    </form>
  );
};

export default ProfileEditForm;
