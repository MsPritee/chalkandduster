import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, BarChart3, Megaphone, Upload, Users, Building, GraduationCap } from 'lucide-react';
import { UserType } from '../../../types/user';
import { Department, Batch, Course } from '../../../types/entities';
import { useTabState } from '../../../hooks/useTabState';
import { useAdminData } from '../../../hooks/useAdminData';
import Button from '../../../components/global/ui/Button';
import SkeletonLoader from '../../../components/SkeletonLoader';
import Skeleton from '../../../components/Skeleton';
import Modal from '../../../components/Modal';
import CourseForm from '../../../components/forms/CourseForm';
import ExamForm from '../../../components/forms/ExamForm';
import UserForm from '../../../components/forms/UserForm';
import DepartmentForm from '../../../components/forms/DepartmentForm';
import BulkUserImportModal from '../../../components/forms/BulkUserImportModal';
import ExamsTab from '../tabs/admin/ExamsTab';
import UsersTab from '../tabs/admin/UsersTab';
import DepartmentsTab from '../tabs/admin/DepartmentsTab';
import BatchesTab from '../tabs/admin/BatchesTab';
import CoursesTab from '../tabs/admin/CoursesTab';
import ResourcesTab from '../tabs/admin/ResourcesTab';
import AnnouncementsTab from '../tabs/admin/AnnouncementsTab';
import AnalyticsTab from '../tabs/admin/AnalyticsTab';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
  explanation?: string;
}

interface Exam {
  id?: string;
  title: string;
  description: string;
  topic: string;
  courseId: string;
  questions: Question[];
  questionsToAsk: number;
  durationMinutes: number;
  startTime: Date;
  endTime: Date;
  maxAttempts: number;
  createdBy?: string;
  createdByName?: string;
  lastModified?: Date;
  randomize_questions?: boolean;
  enable_negative_marking?: boolean;
  negative_marks_per_question?: number;
  show_correct_answers?: boolean;
  assignedToAll?: boolean;
  assignedPrograms?: string[];
  assignedYears?: string[];
  assignedDivisions?: string[];
  assignedStudents?: string[];
}

type TabType = 'exams' | 'users' | 'departments' | 'batches' | 'courses' | 'resources' | 'announcements' | 'analytics';

interface AdminDashboardContainerProps {
  onLogout: () => void;
}

const AdminDashboardContainer: React.FC<AdminDashboardContainerProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useTabState<TabType>({
    defaultTab: 'exams',
    localStorageKey: 'adminActiveTab',
    queryParamKey: 'tab',
    validTabs: ['exams', 'users', 'departments', 'batches', 'courses', 'resources', 'announcements', 'analytics'],
  });

  // Use the custom hook for all data fetching and operations
  const {
    admin,
    users,
    departments,
    batches,
    courses,
    exams,
    loading,
    error,
    refetch,
    refetchUsers,
    refetchDepartments,
    refetchBatches,
    refetchCourses,
    refetchExams,
    getStatistics,
    exportUsers,
    exportCourses,
    exportExams,
    createUser,
    updateUser,
    deleteUser,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    createBatch,
    updateBatch,
    deleteBatch,
    createCourse,
    updateCourse,
    deleteCourse,
    createExam,
    updateExam,
    deleteExam
  } = useAdminData();

  // Modal states
  const [editingExam, setEditingExam] = useState<any>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [showBulkUserImport, setShowBulkUserImport] = useState(false);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  const logout = () => {
    localStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  // Handler functions for forms and modals
  const handleSaveExam = async (exam: any) => {
    try {
      if (exam.id) {
        await updateExam(exam);
      } else {
        await createExam(exam);
      }
      setEditingExam(null);
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error saving exam:", error);
      alert("Error saving exam. Please try again.");
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await deleteExam(examId);
      } catch (error) {
        console.error("Error deleting exam:", error);
        alert("Error deleting exam. Please try again.");
      }
    }
  };

  const handleSaveUser = async (user: UserType) => {
    try {
      if (user.id) {
        await updateUser(user);
      } else {
        await createUser(user);
      }
      setEditingUser(null);
      setShowUserForm(false);
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Error saving user. Please try again.");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(userId);
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("Error deleting user. Please try again.");
      }
    }
  };

  const handleSaveCourse = async (course: Course) => {
    try {
      if (course.id) {
        await updateCourse(course);
      } else {
        await createCourse(course);
      }
      setEditingCourse(null);
      setShowCourseForm(false);
    } catch (error) {
      console.error("Error saving course:", error);
      alert("Error saving course. Please try again.");
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (window.confirm("Are you sure you want to delete this course? This will also remove all associated materials, assignments, and exams.")) {
      try {
        await deleteCourse(courseId);
      } catch (error) {
        console.error("Error deleting course:", error);
        alert("Error deleting course. Please try again.");
      }
    }
  };

  const handleSaveDepartment = async (department: Department) => {
    try {
      if (department.id) {
        await updateDepartment(department);
      } else {
        await createDepartment(department);
      }
      setEditingDepartment(null);
      setShowDepartmentForm(false);
    } catch (error) {
      console.error("Error saving department:", error);
      alert("Error saving department. Please try again.");
    }
  };

  const handleDeleteDepartment = async (departmentId: string) => {
    if (window.confirm("Are you sure you want to delete this department? This will affect all associated users, courses, and batches.")) {
      try {
        await deleteDepartment(departmentId);
      } catch (error) {
        console.error("Error deleting department:", error);
        alert("Error deleting department. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 border border-gray-200 pb-20 sm:pb-24">
        <div className="mb-6 sm:mb-8">
          <Skeleton variant="rectangular" width="200px" height={32} className="mb-2" />
          <Skeleton variant="rectangular" width="300px" height={20} />
        </div>
        {activeTab === 'exams' && <SkeletonLoader variant="card" count={3} />}
        {activeTab === 'users' && <SkeletonLoader variant="list" count={5} />}
        {activeTab === 'departments' && <SkeletonLoader variant="card" count={3} />}
        {activeTab === 'courses' && <SkeletonLoader variant="card" count={3} />}
        {(activeTab === 'batches' || activeTab === 'resources' || activeTab === 'announcements' || activeTab === 'analytics') && (
          <SkeletonLoader variant="list" count={3} />
        )}
      </div>
    );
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
    { id: 'exams' as TabType, label: 'Exams', icon: BookOpen },
    { id: 'users' as TabType, label: 'Users', icon: Users },
    { id: 'departments' as TabType, label: 'Departments', icon: Building },
    { id: 'batches' as TabType, label: 'Batches', icon: GraduationCap },
    { id: 'courses' as TabType, label: 'Courses', icon: BookOpen },
    { id: 'resources' as TabType, label: 'Resources', icon: Upload },
    { id: 'announcements' as TabType, label: 'Announcements', icon: Megaphone },
    { id: 'analytics' as TabType, label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div>
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent capitalize">{activeTab}</h2>
          <p className="text-gray-700 mt-2 font-medium">Manage {activeTab} in your system</p>
        </div>
        {activeTab === 'courses' && (
          <Button
            onClick={() => setShowCourseForm(true)}
            variant="primary"
            size="md"
            icon={Plus}
            iconPosition="left"
          >
            Create Course
          </Button>
        )}
        {activeTab === 'departments' && (
          <Button
            onClick={() => setShowDepartmentForm(true)}
            variant="primary"
            size="md"
            icon={Plus}
            iconPosition="left"
          >
            Create Department
          </Button>
        )}
        {activeTab === 'exams' && (
          <Button
            onClick={() => setShowCreateForm(true)}
            variant="primary"
            size="md"
            icon={Plus}
            iconPosition="left"
          >
            Create Exam
          </Button>
        )}
        {activeTab === 'users' && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => setShowUserForm(true)}
              variant="primary"
              size="md"
              icon={Plus}
              iconPosition="left"
            >
              Add User
            </Button>
            <Button
              onClick={() => setShowBulkUserImport(true)}
              variant="primary"
              size="md"
              icon={Upload}
              iconPosition="left"
              className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
            >
              Bulk Import
            </Button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'exams' && <ExamsTab exams={exams} onEdit={setEditingExam} onDelete={handleDeleteExam} />}
      {activeTab === 'users' && <UsersTab users={users} onEdit={setEditingUser} onDelete={handleDeleteUser} />}
      {activeTab === 'departments' && <DepartmentsTab departments={departments} onEdit={setEditingDepartment} onDelete={handleDeleteDepartment} onCreate={() => setShowDepartmentForm(true)} />}
      {activeTab === 'batches' && <BatchesTab batches={batches} />}
      {activeTab === 'courses' && <CoursesTab courses={courses} onEdit={setEditingCourse} onDelete={handleDeleteCourse} onCreate={() => setShowCourseForm(true)} />}
      {activeTab === 'resources' && <ResourcesTab />}
      {activeTab === 'announcements' && <AnnouncementsTab />}
      {activeTab === 'analytics' && <AnalyticsTab />}

      {/* Modals */}
      {/* Exam Modal */}
      <Modal
        isOpen={showCreateForm || !!editingExam}
        onClose={() => {
          setShowCreateForm(false);
          setEditingExam(null);
        }}
        title={editingExam ? 'Edit Exam' : 'Create Exam'}
        size="lg"
      >
        <ExamForm
          exam={editingExam}
          onSave={handleSaveExam}
          onCancel={() => {
            setShowCreateForm(false);
            setEditingExam(null);
          }}
          courses={courses}
        />
      </Modal>

      {/* User Modal */}
      <Modal
        isOpen={showUserForm || !!editingUser}
        onClose={() => {
          setShowUserForm(false);
          setEditingUser(null);
        }}
        title={editingUser ? 'Edit User' : 'Add User'}
        size="md"
      >
        <UserForm
          user={editingUser}
          onSave={handleSaveUser}
          onCancel={() => {
            setShowUserForm(false);
            setEditingUser(null);
          }}
        />
      </Modal>

      {/* Bulk User Import Modal */}
      <Modal
        isOpen={showBulkUserImport}
        onClose={() => setShowBulkUserImport(false)}
        title="Bulk Import Users"
        size="lg"
      >
        <BulkUserImportModal
          onImport={async (event, format) => {
            // Handle bulk import logic here
            console.log('Bulk import:', format, event);
          }}
          onDownloadSample={(format) => {
            // Handle download sample logic here
            console.log('Download sample:', format);
          }}
          onCancel={() => setShowBulkUserImport(false)}
          error=""
          success=""
        />
      </Modal>

      {/* Course Modal */}
      <Modal
        isOpen={showCourseForm || !!editingCourse}
        onClose={() => {
          setShowCourseForm(false);
          setEditingCourse(null);
        }}
        title={editingCourse ? 'Edit Course' : 'Create Course'}
        size="md"
      >
        <CourseForm
          course={editingCourse}
          onSave={handleSaveCourse}
          onCancel={() => {
            setShowCourseForm(false);
            setEditingCourse(null);
          }}
        />
      </Modal>

      {/* Department Modal */}
      <Modal
        isOpen={showDepartmentForm || !!editingDepartment}
        onClose={() => {
          setShowDepartmentForm(false);
          setEditingDepartment(null);
        }}
        title={editingDepartment ? 'Edit Department' : 'Create Department'}
        size="md"
      >
        <DepartmentForm
          department={editingDepartment}
          onSave={handleSaveDepartment}
          onCancel={() => {
            setShowDepartmentForm(false);
            setEditingDepartment(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default AdminDashboardContainer;
