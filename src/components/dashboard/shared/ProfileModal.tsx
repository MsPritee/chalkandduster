import React, { useState } from 'react';
import { User, Mail, Calendar, BookOpen, Award, Building, Edit } from 'lucide-react';
import { StudentUser, TeacherUser, AdminUser } from '../../../types/user';
import { Course } from '../../../types/entities';
import Modal from '../../Modal';
import ProfileEditForm from '../../forms/ProfileEditForm';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: StudentUser | TeacherUser | AdminUser | null;
  userType: 'student' | 'teacher' | 'admin';
  courses?: Course[];
  onEdit?: (user: StudentUser | TeacherUser | AdminUser) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  userType,
  courses = [],
  onEdit
}) => {
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  // Debug log to check if onEdit is being passed
  console.log('ProfileModal - onEdit prop:', !!onEdit, 'userType:', userType);

  const handleEditSave = (updatedUser: StudentUser | TeacherUser | AdminUser) => {
    if (onEdit) {
      onEdit(updatedUser);
    }
    setIsEditing(false);
    onClose();
  };

  const handleEditCancel = () => {
    setIsEditing(false);
  };

  const getRoleColor = () => {
    switch (userType) {
      case 'student':
        return 'from-blue-500 to-indigo-500';
      case 'teacher':
        return 'from-orange-500 to-red-500';
      case 'admin':
        return 'from-indigo-500 to-purple-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getRoleBadgeColor = () => {
    switch (userType) {
      case 'student':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'teacher':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'admin':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Profile" : "Profile Details"}
      size={isEditing ? "lg" : "md"}
      variant="gradient"
    >
      {isEditing ? (
        <ProfileEditForm
          user={user}
          userType={userType}
          onSave={handleEditSave}
          onCancel={handleEditCancel}
        />
      ) : (
        <div className="space-y-6">
          {/* Profile Header */}
          <div className="text-center relative pt-8">
            {onEdit && (
              <button
                onClick={() => {
                  console.log('Edit button clicked for user:', user);
                  setIsEditing(true);
                }}
                className="absolute top-4 right-4 bg-white hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 text-sm shadow-lg border border-gray-200 z-10"
              >
                <Edit className="h-4 w-4" />
                Edit Profile
              </button>
            )}
            <div className={`w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r ${getRoleColor()} flex items-center justify-center text-white text-3xl font-bold shadow-lg`}>
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{user.name || 'Unknown User'}</h3>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor()}`}>
              {userType.charAt(0).toUpperCase() + userType.slice(1)}
            </span>
          </div>

        {/* Basic Information */}
        <div className="bg-gray-50 rounded-xl p-6 space-y-4">
          <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <User className="h-5 w-5" />
            Basic Information
          </h4>
          
          <div className="grid grid-cols-1 gap-4">
            {user.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{user.email}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Member Since</p>
                <p className="font-medium text-gray-900">
                  {user.createdAt ? 
                    new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 
                    'Unknown'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Role-specific Information */}
        {userType === 'student' && (user as StudentUser).program && (
          <div className="bg-blue-50 rounded-xl p-6 space-y-4">
            <h4 className="text-lg font-semibold text-blue-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Academic Information
            </h4>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <p className="text-sm text-blue-600">Program</p>
                <p className="font-medium text-blue-900">{(user as StudentUser).program}</p>
              </div>
              
              {(user as StudentUser).year && (
                <div>
                  <p className="text-sm text-blue-600">Year</p>
                  <p className="font-medium text-blue-900">{(user as StudentUser).year}</p>
                </div>
              )}

              {(user as StudentUser).division && (
                <div>
                  <p className="text-sm text-blue-600">Division</p>
                  <p className="font-medium text-blue-900">{(user as StudentUser).division}</p>
                </div>
              )}

              {(user as StudentUser).rollNumber && (
                <div>
                  <p className="text-sm text-blue-600">Roll Number</p>
                  <p className="font-medium text-blue-900">{(user as StudentUser).rollNumber}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {userType === 'teacher' && (user as TeacherUser).departmentId && (
          <div className="bg-orange-50 rounded-xl p-6 space-y-4">
            <h4 className="text-lg font-semibold text-orange-900 flex items-center gap-2">
              <Building className="h-5 w-5" />
              Professional Information
            </h4>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <p className="text-sm text-orange-600">Department ID</p>
                <p className="font-medium text-orange-900">{(user as TeacherUser).departmentId}</p>
              </div>
              
              <div>
                <p className="text-sm text-orange-600">Assigned Courses</p>
                <p className="font-medium text-orange-900">
                  {(user as TeacherUser).assignedCourses?.length || 0} course(s) assigned
                </p>
              </div>
            </div>
          </div>
        )}

        {userType === 'admin' && (
          <div className="bg-indigo-50 rounded-xl p-6 space-y-4">
            <h4 className="text-lg font-semibold text-indigo-900 flex items-center gap-2">
              <Award className="h-5 w-5" />
              Administrative Information
            </h4>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <p className="text-sm text-indigo-600">Username</p>
                <p className="font-medium text-indigo-900">{(user as AdminUser).username || 'Not set'}</p>
              </div>

              <div>
                <p className="text-sm text-indigo-600">Role</p>
                <p className="font-medium text-indigo-900">System Administrator</p>
              </div>
            </div>
          </div>
        )}

        {/* Courses Information */}
        {courses.length > 0 && (
          <div className="bg-green-50 rounded-xl p-6 space-y-4">
            <h4 className="text-lg font-semibold text-green-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Enrolled Courses
            </h4>
            
            <div className="space-y-2">
              {courses.map((course) => (
                <div key={course.id} className="bg-white rounded-lg p-3 border border-green-200">
                  <p className="font-medium text-green-900">{course.name}</p>
                  <p className="text-sm text-green-600">{course.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      )}
    </Modal>
  );
};

export default ProfileModal;
