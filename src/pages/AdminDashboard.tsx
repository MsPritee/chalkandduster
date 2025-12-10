import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Save, X, Calendar, Clock, BookOpen, Sparkles, Database, PenTool, FileText, FileSpreadsheet, FileIcon, Users, Building, GraduationCap, ChevronRight, UserPlus, UserCheck, UserX, BarChart3, Megaphone, Upload, Download, HelpCircle, CheckCircle } from 'lucide-react';
import { db } from "../firebase.ts";
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where } from "firebase/firestore";
import { generateQuizQuestions, GeneratedQuestion } from '../services/ai';
import quizData from '../data/quizData';
import topicDetails from '../data/topicDetails';
import * as XLSX from 'xlsx';
import Loader from '../components/Loader';
import { UserType, TeacherUser, StudentUser } from '../types/user';
import { Department, Batch, Course } from '../types/entities';
import { assignStudentsToCourse } from '../services/courseAssignment';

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

  // Quiz settings
  randomize_questions?: boolean;
  enable_negative_marking?: boolean;
  negative_marks_per_question?: number;
  show_correct_answers?: boolean;

  // Student assignment criteria
  assignedToAll?: boolean; // If true, all students can take the exam
  assignedPrograms?: string[]; // Specific programs (e.g., ["B.Sc IT", "B.Com"])
  assignedYears?: string[]; // Specific years (e.g., ["FY", "SY"])
  assignedDivisions?: string[]; // Specific divisions (e.g., ["A", "B"])
  assignedStudents?: string[]; // Specific student IDs (optional override)
}

type TabType = 'exams' | 'users' | 'departments' | 'batches' | 'courses' | 'resources' | 'announcements' | 'analytics';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    return (localStorage.getItem('adminActiveTab') as TabType) || 'exams';
  });
  const [exams, setExams] = useState<Exam[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [showBulkUserImport, setShowBulkUserImport] = useState(false);
  const [bulkImportError, setBulkImportError] = useState('');
  const [bulkImportSuccess, setBulkImportSuccess] = useState('');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  useEffect(() => {
    // Check admin authentication
    const isAuthenticated = localStorage.getItem('adminAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/admin/login');
      return;
    }

    loadDataForTab(activeTab);
  }, [navigate, activeTab]);

  // Save active tab to localStorage
  useEffect(() => {
    localStorage.setItem('adminActiveTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadDataForTab = async (tab: TabType) => {
    setLoading(true);
    try {
      switch (tab) {
        case 'exams':
          await loadExams();
          break;
        case 'users':
          await loadUsers();
          break;
        case 'departments':
          await loadDepartments();
          break;
        case 'batches':
          await loadBatches();
          break;
        case 'courses':
          await loadCourses();
          break;
        default:
          setLoading(false);
      }
    } catch (error) {
      console.error(`Error loading ${tab}:`, error);
      setLoading(false);
    }
  };

  const loadExams = async () => {
    try {
      const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
      const adminId = adminUser.id;

      if (!adminId) {
        console.error("No admin user found");
        setLoading(false);
        return;
      }

      // Query exams created by this admin
      const q = query(
        collection(db, "exams"),
        where("createdBy", "==", adminId)
      );

      const querySnapshot = await getDocs(q);
      const examList: Exam[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        examList.push({
          id: doc.id,
          ...data,
          startTime: data.startTime.toDate(),
          endTime: data.endTime.toDate()
        } as Exam);
      });
      setExams(examList);
    } catch (error) {
      console.error("Error loading exams:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const userList: UserType[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        userList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate()
        } as UserType);
      });
      setUsers(userList);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "courses"));
      const courseList: Course[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        courseList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt && typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate() : new Date(data.createdAt || Date.now())
        } as Course);
      });
      setCourses(courseList);
    } catch (error) {
      console.error("Error loading courses:", error);
    } finally {
      setLoading(false);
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
    } finally {
      setLoading(false);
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
    } finally {
      setLoading(false);
    }
  };

  const saveExam = async (exam: Exam) => {
    try {
      const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
      const adminId = adminUser.id;

      if (!adminId) {
        alert("Admin authentication required");
        return;
      }

      const examData = {
        ...exam,
        startTime: exam.startTime,
        endTime: exam.endTime,
        createdBy: adminId,
        createdByName: adminUser.fullName,
        lastModified: new Date()
      };

      if (exam.id) {
        // Update existing
        await updateDoc(doc(db, "exams", exam.id), examData);
      } else {
        // Create new
        await addDoc(collection(db, "exams"), examData);
      }

      loadExams();
      setEditingExam(null);
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error saving exam:", error);
      alert("Error saving exam. Please try again.");
    }
  };

  const deleteExam = async (examId: string) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await deleteDoc(doc(db, "exams", examId));
        loadExams();
      } catch (error) {
        console.error("Error deleting exam:", error);
        alert("Error deleting exam. Please try again.");
      }
    }
  };

  const saveUser = async (user: UserType) => {
    try {
      const userData = {
        ...user,
        createdAt: user.createdAt || new Date()
      };

      if (user.id) {
        // Update existing
        await updateDoc(doc(db, "users", user.id), userData);
      } else {
        // Create new
        await addDoc(collection(db, "users"), userData);
      }

      loadUsers();
      setEditingUser(null);
      setShowUserForm(false);
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Error saving user. Please try again.");
    }
  };

  const deleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteDoc(doc(db, "users", userId));
        loadUsers();
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("Error deleting user. Please try again.");
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  // Bulk user import functions
  const downloadUserSampleFormat = (format: 'csv' | 'excel') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    const sampleData = [
      ['Name', 'Email', 'Role', 'Department ID (optional)', 'Batch ID (optional for students)', 'Password', 'Program (students only)', 'Year (students only)', 'Division (students only)', 'Roll Number (students only)', 'Medium (students only)', 'Specialization (optional)'],
      ['John Doe', 'john.doe@example.com', 'student', 'dept123', 'batch456', 'password123', 'B.Com', 'FY', 'A', '2021001', 'English', ''],
      ['Jane Smith', 'jane.smith@example.com', 'student', 'dept123', 'batch456', 'password123', 'BMS', 'SY', 'B', '2021002', 'English', 'Marketing'],
      ['Mike Johnson', 'mike.johnson@example.com', 'teacher', 'dept123', '', 'password123', '', '', '', '', '', ''],
      ['Admin User', 'admin@example.com', 'admin', '', '', 'adminpass', '', '', '', '', '', '']
    ];

    switch (format) {
      case 'csv':
        content = sampleData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        filename = 'sample_users.csv';
        mimeType = 'text/csv';
        break;

      case 'excel':
        const ws = XLSX.utils.aoa_to_sheet(sampleData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sample Users');
        XLSX.writeFile(wb, 'sample_users.xlsx');
        return;
    }

    if (content) {
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const parseUserCSV = (text: string): Omit<UserType, 'id' | 'createdAt'>[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const users: Omit<UserType, 'id' | 'createdAt'>[] = [];

    for (let i = 1; i < lines.length; i++) { // Skip header
      const cells = lines[i].split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      if (cells.length >= 6) {
        const [name, email, role, departmentId, batchId, password, program, year, division, rollNumber, medium, specialization] = cells;

        if (!name || !email || !role) continue;

        const userData: any = {
          name,
          email,
          role: role.toLowerCase(),
          active: true
        };

        // Add password for new users
        if (password) {
          userData.password = password;
        }

        // Add role-specific fields
        if (role.toLowerCase() === 'teacher') {
          if (departmentId) userData.departmentId = departmentId;
          userData.assignedCourses = [];
        } else if (role.toLowerCase() === 'student') {
          if (departmentId) userData.departmentId = departmentId;
          if (batchId) userData.batchId = batchId;
          userData.enrolledCourses = [];

          // Student categorization fields
          if (program) userData.program = program;
          if (year) userData.year = year;
          if (division) userData.division = division;
          if (rollNumber) userData.rollNumber = rollNumber;
          if (medium) userData.medium = medium;
          if (specialization) userData.specialization = specialization;
        }

        users.push(userData);
      }
    }
    return users;
  };

  const saveCourse = async (course: Course) => {
    try {
      const courseData = {
        ...course,
        createdAt: course.createdAt || new Date()
      };

      if (course.id) {
        // Update existing
        await updateDoc(doc(db, "courses", course.id), courseData);
      } else {
        // Create new
        await addDoc(collection(db, "courses"), courseData);
      }

      loadCourses();
      setEditingCourse(null);
      setShowCourseForm(false);
    } catch (error) {
      console.error("Error saving course:", error);
      alert("Error saving course. Please try again.");
    }
  };

  const deleteCourse = async (courseId: string) => {
    if (window.confirm("Are you sure you want to delete this course? This will also remove all associated materials, assignments, and exams.")) {
      try {
        await deleteDoc(doc(db, "courses", courseId));
        loadCourses();
      } catch (error) {
        console.error("Error deleting course:", error);
        alert("Error deleting course. Please try again.");
      }
    }
  };

  const saveDepartment = async (department: Department) => {
    try {
      const departmentData = {
        ...department,
        createdAt: department.createdAt || new Date()
      };

      if (department.id) {
        // Update existing
        await updateDoc(doc(db, "departments", department.id), departmentData);
      } else {
        // Create new
        await addDoc(collection(db, "departments"), departmentData);
      }

      loadDepartments();
      setEditingDepartment(null);
      setShowDepartmentForm(false);
    } catch (error) {
      console.error("Error saving department:", error);
      alert("Error saving department. Please try again.");
    }
  };

  const deleteDepartment = async (departmentId: string) => {
    if (window.confirm("Are you sure you want to delete this department? This will affect all associated users, courses, and batches.")) {
      try {
        await deleteDoc(doc(db, "departments", departmentId));
        loadDepartments();
      } catch (error) {
        console.error("Error deleting department:", error);
        alert("Error deleting department. Please try again.");
      }
    }
  };

  const handleUserFileImport = async (event: React.ChangeEvent<HTMLInputElement>, format: 'csv' | 'excel') => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBulkImportError('');
    setBulkImportSuccess('');

    try {
      let users: Omit<UserType, 'id' | 'createdAt'>[] = [];

      if (format === 'excel') {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const csvData = XLSX.utils.sheet_to_csv(worksheet);
        users = parseUserCSV(csvData);
      } else {
        const text = await file.text();
        users = parseUserCSV(text);
      }

      if (users.length === 0) {
        throw new Error('No valid users found in the file');
      }

      // Import users to Firestore
      let successCount = 0;
      let errorCount = 0;

      for (const userData of users) {
        try {
          await addDoc(collection(db, "users"), {
            ...userData,
            createdAt: new Date()
          });
          successCount++;
        } catch (error) {
          console.error('Error importing user:', userData.email, error);
          errorCount++;
        }
      }

      // Reload users list
      await loadUsers();

      setBulkImportSuccess(`Successfully imported ${successCount} users${errorCount > 0 ? ` (${errorCount} failed)` : ''}`);
      setShowBulkUserImport(false);

    } catch (error) {
      setBulkImportError(error instanceof Error ? error.message : 'Failed to import file');
    }

    // Reset file input
    event.target.value = '';
  };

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

  if (loading) {
    return <Loader size="lg" message={`Loading ${activeTab}...`} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-indigo-50 to-purple-50 shadow-xl border-b-2 border-indigo-200">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Admin Dashboard</h1>
              <p className="text-gray-600 font-medium">Manage your educational platform</p>
            </div>
            <button
              onClick={logout}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
            >
              <div className="h-5 w-5">🚪</div>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-gradient-to-br from-white via-indigo-50 to-purple-50 rounded-2xl shadow-2xl p-6 border border-indigo-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Management</h2>
              <nav className="space-y-3">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg transform scale-105'
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-indigo-100 hover:to-purple-100 hover:shadow-md'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                      <span className="font-semibold">{tab.label}</span>
                      {activeTab === tab.id && <ChevronRight className="h-5 w-5 ml-auto animate-pulse" />}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-gradient-to-br from-white via-gray-50 to-indigo-50 rounded-2xl shadow-2xl p-8 border border-indigo-100">
              {/* Tab Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent capitalize">{activeTab}</h2>
                  <p className="text-gray-700 mt-2 font-medium">Manage {activeTab} in your system</p>
                </div>
                {activeTab === 'courses' && (
                  <button
                    onClick={() => setShowCourseForm(true)}
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                  >
                    <Plus className="h-5 w-5" />
                    Create Course
                  </button>
                )}
                {activeTab === 'departments' && (
                  <button
                    onClick={() => setShowDepartmentForm(true)}
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                  >
                    <Plus className="h-5 w-5" />
                    Create Department
                  </button>
                )}
                {activeTab === 'exams' && (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                  >
                    <Plus className="h-5 w-5" />
                    Create Exam
                  </button>
                )}
                {activeTab === 'users' && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => setShowUserForm(true)}
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                    >
                      <Plus className="h-5 w-5" />
                      Add User
                    </button>
                    <button
                      onClick={() => setShowBulkUserImport(true)}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                    >
                      <Upload className="h-5 w-5" />
                      Bulk Import
                    </button>
                  </div>
                )}
              </div>

              {/* Tab Content */}
              {activeTab === 'exams' && <ExamsTab exams={exams} onEdit={setEditingExam} onDelete={deleteExam} />}
              {activeTab === 'users' && <UsersTab users={users} onEdit={setEditingUser} onDelete={deleteUser} />}
              {activeTab === 'departments' && <DepartmentsTab departments={departments} onEdit={setEditingDepartment} onDelete={deleteDepartment} onCreate={() => setShowDepartmentForm(true)} />}
              {activeTab === 'batches' && <BatchesTab batches={batches} />}
              {activeTab === 'courses' && <CoursesTab courses={courses} onEdit={setEditingCourse} onDelete={deleteCourse} onCreate={() => setShowCourseForm(true)} />}
              {activeTab === 'resources' && <ResourcesTab />}
              {activeTab === 'announcements' && <AnnouncementsTab />}
              {activeTab === 'analytics' && <AnalyticsTab />}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {(showCreateForm || editingExam) && (
        <ExamForm
          exam={editingExam}
          onSave={saveExam}
          onCancel={() => {
            setEditingExam(null);
            setShowCreateForm(false);
          }}
          courses={courses}
        />
      )}

      {(showUserForm || editingUser) && (
        <UserForm
          user={editingUser}
          onSave={saveUser}
          onCancel={() => {
            setEditingUser(null);
            setShowUserForm(false);
          }}
        />
      )}

      {showBulkUserImport && (
        <BulkUserImportModal
          onImport={handleUserFileImport}
          onDownloadSample={downloadUserSampleFormat}
          onCancel={() => setShowBulkUserImport(false)}
          error={bulkImportError}
          success={bulkImportSuccess}
        />
      )}

      {(showCourseForm || editingCourse) && (
        <CourseForm
          course={editingCourse}
          onSave={saveCourse}
          onCancel={() => {
            setEditingCourse(null);
            setShowCourseForm(false);
          }}
        />
      )}

      {(showDepartmentForm || editingDepartment) && (
        <DepartmentForm
          department={editingDepartment}
          onSave={saveDepartment}
          onCancel={() => {
            setEditingDepartment(null);
            setShowDepartmentForm(false);
          }}
        />
      )}
    </div>
  );
};

// Course Form Component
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
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-green-200">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {course ? 'Edit Course' : 'Create New Course'}
            </h3>
            <button
              onClick={onCancel}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Teacher</label>
                <select
                  value={formData.teacherId}
                  onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-green-900 mb-4">Student Assignment</h3>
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
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="assignToAll" className="ml-2 block text-sm text-green-900 font-medium">
                    Assign to ALL students in department
                  </label>
                </div>

                {!formData.assignedToAll && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    {/* Years */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Years</label>
                      <div className="space-y-2">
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
                            <span className="ml-2 text-sm">{year}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Divisions */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Divisions</label>
                      <div className="space-y-2">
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
                            <span className="ml-2 text-sm">{division}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Specific Students */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Specific Students (Optional)</label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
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
                            <span className="ml-2 text-sm">{student.name} ({student.year})</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg">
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

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                {course ? 'Update Course' : 'Create Course'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Tab Components
const ExamsTab: React.FC<{
  exams: Exam[];
  onEdit: (exam: Exam) => void;
  onDelete: (examId: string) => void;
}> = ({ exams, onEdit, onDelete }) => {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-2xl shadow-xl p-6 border border-indigo-100 hover:shadow-2xl hover:transform hover:scale-[1.02] transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{exam.title}</h3>
                <p className="text-gray-700 text-sm mb-3 leading-relaxed">{exam.description}</p>
                <p className="text-xs text-indigo-600 font-medium mb-4">Created by: {exam.createdByName || 'Unknown'}</p>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <BookOpen className="h-5 w-5 text-indigo-500" />
                    <span className="font-medium">{exam.questions.length} questions</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <Clock className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">{exam.durationMinutes} minutes</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <Calendar className="h-5 w-5 text-pink-500" />
                    <span className="font-medium">{exam.startTime.toLocaleDateString()} - {exam.endTime.toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onEdit(exam)}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Edit className="h-5 w-5" />
                Edit
              </button>
              <button
                onClick={() => exam.id && onDelete(exam.id)}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Trash2 className="h-5 w-5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {exams.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border-2 border-dashed border-indigo-200">
          <div className="animate-bounce">
            <BookOpen className="h-20 w-20 text-indigo-400 mx-auto mb-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">No exams created yet</h3>
          <p className="text-gray-600 mb-8 text-lg">Create your first exam to get started with your educational platform</p>
          <button
            onClick={() => {}}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-8 py-4 rounded-2xl font-bold hover:from-indigo-600 hover:to-purple-600 shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300"
          >
            Create First Exam
          </button>
        </div>
      )}
    </div>
  );
};

const UsersTab: React.FC<{
  users: UserType[];
  onEdit: (user: UserType) => void;
  onDelete: (userId: string) => void;
}> = ({ users, onEdit, onDelete }) => {
  return (
    <div>
      <div className="space-y-6">
        {users.map((user) => (
          <div key={user.id} className="bg-gradient-to-r from-white via-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                  user.role === 'admin' ? 'bg-gradient-to-br from-purple-400 to-purple-600 text-white' :
                  user.role === 'teacher' ? 'bg-gradient-to-br from-green-400 to-green-600 text-white' :
                  'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                }`}>
                  <span className="text-2xl">{user.role === 'admin' ? '👑' : user.role === 'teacher' ? '👨‍🏫' : '👨‍🎓'}</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{user.name}</h4>
                  <p className="text-gray-600 text-sm font-medium">{user.email}</p>
                  <p className="text-xs text-indigo-600 font-semibold capitalize bg-indigo-100 px-2 py-1 rounded-full inline-block mt-1">{user.role}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => onEdit(user)}
                  className="bg-blue-500 text-white p-3 rounded-xl hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Edit className="h-5 w-5" />
                </button>
                <button
                  onClick={() => user.id && onDelete(user.id)}
                  className="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border-2 border-dashed border-indigo-200">
            <div className="animate-pulse">
              <Users className="h-16 w-16 text-indigo-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">No users found</h4>
            <p className="text-gray-600 text-lg">Add teachers and students to get started with your platform</p>
          </div>
        )}
      </div>
    </div>
  );
};
// Departments Tab Component
const DepartmentsTab: React.FC<{
  departments: Department[];
  onEdit: (department: Department) => void;
  onDelete: (departmentId: string) => void;
  onCreate: () => void;
}> = ({ departments, onEdit, onDelete, onCreate }) => {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {departments.map((department) => (
          <div key={department.id} className="bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-2xl shadow-xl p-6 border border-green-100 hover:shadow-2xl hover:transform hover:scale-[1.02] transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{department.name}</h3>
                <p className="text-gray-700 text-sm mb-3 leading-relaxed">{department.description || 'No description provided'}</p>
                <p className="text-xs text-green-600 font-medium mb-4 bg-green-100 px-3 py-1 rounded-full inline-block">Created: {department.createdAt.toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onEdit(department)}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Edit className="h-5 w-5" />
                Edit
              </button>
              <button
                onClick={() => department.id && onDelete(department.id)}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Trash2 className="h-5 w-5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {departments.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl border-2 border-dashed border-green-200">
          <div className="animate-bounce">
            <Building className="h-20 w-20 text-green-400 mx-auto mb-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">No departments created yet</h3>
          <p className="text-gray-600 mb-8 text-lg">Create your first department to organize your educational structure</p>
          <button
            onClick={onCreate}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-2xl font-bold hover:from-green-600 hover:to-emerald-600 shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300"
          >
            Create First Department
          </button>
        </div>
      )}
    </div>
  );
};

const BatchesTab: React.FC<{ batches: Batch[] }> = ({ batches }) => (
  <div className="text-center py-8">
    <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-4" />
    <h4 className="text-gray-500">Batches Management</h4>
    <p className="text-sm text-gray-400 mt-1">Coming soon...</p>
  </div>
);

const CoursesTab: React.FC<{
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (courseId: string) => void;
  onCreate: () => void;
}> = ({ courses, onEdit, onDelete, onCreate }) => {
  const [teachers, setTeachers] = useState<{ [id: string]: string }>({});

  useEffect(() => {
    loadTeachers();
  }, [courses]);

  const loadTeachers = async () => {
    try {
      const teacherIds = [...new Set(courses.map(c => c.teacherId).filter(Boolean))];
      if (teacherIds.length === 0) return;

      const teachersData: { [id: string]: string } = {};
      for (const teacherId of teacherIds) {
        const teacherDoc = await getDocs(query(collection(db, "users"), where("id", "==", teacherId)));
        if (!teacherDoc.empty) {
          teachersData[teacherId] = teacherDoc.docs[0].data().name;
        }
      }
      setTeachers(teachersData);
    } catch (error) {
      console.error("Error loading teachers:", error);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {courses.map((course) => (
          <div key={course.id} className="bg-gradient-to-br from-white via-purple-50 to-pink-50 rounded-2xl shadow-xl p-6 border border-purple-100 hover:shadow-2xl hover:transform hover:scale-[1.02] transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{course.name}</h3>
                <p className="text-gray-700 text-sm mb-3 leading-relaxed">{course.description}</p>
                <p className="text-xs text-purple-600 font-medium mb-4 bg-purple-100 px-3 py-1 rounded-full inline-block">Created: {course.createdAt.toLocaleDateString()}</p>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <Users className="h-5 w-5 text-purple-500" />
                    <span className="font-medium">{course.studentIds.length} students enrolled</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <UserCheck className="h-5 w-5 text-pink-500" />
                    <span className="font-medium">Teacher: {teachers[course.teacherId] || course.teacherId || 'Not assigned'}</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white/50 rounded-lg p-2">
                    <BookOpen className="h-5 w-5 text-indigo-500" />
                    <span className="font-medium">
                      {course.assignedToAll
                        ? 'All students'
                        : `Assigned: ${[
                            course.assignedYears?.length ? `${course.assignedYears.join(', ')}` : '',
                            course.assignedDivisions?.length ? `${course.assignedDivisions.join(', ')}` : '',
                            course.assignedStudents?.length ? `${course.assignedStudents.length} specific` : ''
                          ].filter(Boolean).join(', ') || 'No criteria'}`
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onEdit(course)}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Edit className="h-5 w-5" />
                Edit
              </button>
              <button
                onClick={() => course.id && onDelete(course.id)}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Trash2 className="h-5 w-5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 rounded-2xl border-2 border-dashed border-purple-200">
          <div className="animate-bounce">
            <BookOpen className="h-20 w-20 text-purple-400 mx-auto mb-6" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">No courses created yet</h3>
          <p className="text-gray-600 mb-8 text-lg">Create your first course to start building your curriculum</p>
          <button
            onClick={onCreate}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-bold hover:from-purple-600 hover:to-pink-600 shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300"
          >
            Create First Course
          </button>
        </div>
      )}
    </div>
  );
};

const ResourcesTab: React.FC = () => (
  <div className="text-center py-8">
    <Upload className="h-12 w-12 text-gray-300 mx-auto mb-4" />
    <h4 className="text-gray-500">Global Resources</h4>
    <p className="text-sm text-gray-400 mt-1">Coming soon...</p>
  </div>
);

const AnnouncementsTab: React.FC = () => (
  <div className="text-center py-8">
    <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
    <h4 className="text-gray-500">System Announcements</h4>
    <p className="text-sm text-gray-400 mt-1">Coming soon...</p>
  </div>
);

const AnalyticsTab: React.FC = () => {
  const [examAttempts, setExamAttempts] = useState<any[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState<string>('all');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0]
  });
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<any>(null);
  const [showAttemptDetails, setShowAttemptDetails] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedExam, dateRange]);

  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      // Load exam attempts
      const attemptsSnapshot = await getDocs(collection(db, "examAttempts"));
      const attempts = attemptsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        submittedAt: doc.data().submittedAt?.toDate() || new Date(doc.data().submittedAt?.seconds * 1000),
        startedAt: doc.data().startedAt?.toDate() || new Date(doc.data().startedAt?.seconds * 1000)
      }));

      // Load exams
      const examsSnapshot = await getDocs(collection(db, "exams"));
      const examsData: Exam[] = examsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        startTime: doc.data().startTime?.toDate() || new Date(),
        endTime: doc.data().endTime?.toDate() || new Date()
      } as Exam));

      setExamAttempts(attempts);
      setExams(examsData);

      // Filter attempts based on selected criteria
      let filteredAttempts = attempts;

      if (selectedExam !== 'all') {
        filteredAttempts = filteredAttempts.filter(attempt => attempt.examId === selectedExam);
      }

      if (dateRange.start && dateRange.end) {
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        endDate.setHours(23, 59, 59, 999); // Include the entire end date

        filteredAttempts = filteredAttempts.filter(attempt => {
          const attemptDate = attempt.submittedAt;
          return attemptDate >= startDate && attemptDate <= endDate;
        });
      }

      // Calculate analytics
      const analytics = calculateAnalytics(filteredAttempts, examsData);
      setAnalyticsData(analytics);

    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = (attempts: any[], examsData: Exam[]) => {
    if (attempts.length === 0) {
      return {
        totalAttempts: 0,
        totalExams: examsData.length,
        averageScore: 0,
        passRate: 0,
        examStats: [],
        studentStats: [],
        scoreDistribution: { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 }
      };
    }

    // Overall statistics
    const totalAttempts = attempts.length;
    const averageScore = attempts.reduce((sum, a) => sum + (a.score || 0), 0) / totalAttempts;
    const passRate = (attempts.filter(a => (a.score || 0) >= 40).length / totalAttempts) * 100;

    // Score distribution
    const scoreDistribution = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
    attempts.forEach(attempt => {
      const score = attempt.score || 0;
      if (score <= 20) scoreDistribution['0-20']++;
      else if (score <= 40) scoreDistribution['21-40']++;
      else if (score <= 60) scoreDistribution['41-60']++;
      else if (score <= 80) scoreDistribution['61-80']++;
      else scoreDistribution['81-100']++;
    });

    // Exam-wise statistics
    const examStats = examsData.map(exam => {
      const examAttempts = attempts.filter(a => a.examId === exam.id);
      if (examAttempts.length === 0) return null;

      const avgScore = examAttempts.reduce((sum, a) => sum + (a.score || 0), 0) / examAttempts.length;
      const passCount = examAttempts.filter(a => (a.score || 0) >= 40).length;
      const passRate = (passCount / examAttempts.length) * 100;

      return {
        examId: exam.id,
        examTitle: exam.title,
        attempts: examAttempts.length,
        averageScore: avgScore,
        passRate: passRate,
        highestScore: Math.max(...examAttempts.map(a => a.score || 0)),
        lowestScore: Math.min(...examAttempts.map(a => a.score || 0))
      };
    }).filter(Boolean);

    // Student performance statistics
    const studentMap = new Map();
    attempts.forEach(attempt => {
      const studentId = attempt.studentId;
      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          studentId,
          studentName: attempt.studentName,
          studentClass: attempt.studentClass,
          attempts: [],
          totalScore: 0,
          examsTaken: new Set()
        });
      }
      const student = studentMap.get(studentId);
      student.attempts.push(attempt);
      student.totalScore += attempt.score || 0;
      student.examsTaken.add(attempt.examId);
    });

    const studentStats = Array.from(studentMap.values()).map(student => ({
      ...student,
      examsTaken: student.examsTaken.size,
      averageScore: student.totalScore / student.attempts.length,
      totalAttempts: student.attempts.length
    })).sort((a, b) => b.averageScore - a.averageScore);

    return {
      totalAttempts,
      totalExams: examsData.length,
      averageScore,
      passRate,
      examStats,
      studentStats: studentStats.slice(0, 20), // Top 20 students
      scoreDistribution
    };
  };

  const viewExamDetails = async (examId: string) => {
    try {
      // Get exam details
      const examDoc = await getDocs(query(collection(db, "exams"), where("__name__", "==", examId)));
      const examData = examDoc.docs[0]?.data();

      // Get all attempts for this exam
      const attemptsSnapshot = await getDocs(query(collection(db, "examAttempts"), where("examId", "==", examId)));
      const attempts = attemptsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        submittedAt: doc.data().submittedAt?.toDate() || new Date(doc.data().submittedAt?.seconds * 1000),
        startedAt: doc.data().startedAt?.toDate() || new Date(doc.data().startedAt?.seconds * 1000)
      }));

      setSelectedAttempt({
        exam: { id: examId, ...examData },
        attempts: attempts
      });
      setShowAttemptDetails(true);
    } catch (error) {
      console.error("Error loading exam details:", error);
    }
  };

  const exportAnalytics = () => {
    if (!analyticsData) return;

    const data = [
      ['Analytics Report'],
      ['Generated on', new Date().toLocaleString()],
      ['Date Range', `${dateRange.start} to ${dateRange.end}`],
      [''],
      ['Overall Statistics'],
      ['Total Exam Attempts', analyticsData.totalAttempts],
      ['Total Exams', analyticsData.totalExams],
      ['Average Score', analyticsData.averageScore.toFixed(2) + '%'],
      ['Pass Rate (≥40%)', analyticsData.passRate.toFixed(2) + '%'],
      [''],
      ['Score Distribution'],
      ['Score Range', 'Count', 'Percentage'],
      ...Object.entries(analyticsData.scoreDistribution).map(([range, count]) => [
        range,
        count,
        ((count as number / analyticsData.totalAttempts) * 100).toFixed(2) + '%'
      ]),
      [''],
      ['Exam-wise Statistics'],
      ['Exam Title', 'Attempts', 'Avg Score', 'Pass Rate', 'Highest', 'Lowest'],
      ...analyticsData.examStats.map((exam: any) => [
        exam.examTitle,
        exam.attempts,
        exam.averageScore.toFixed(2) + '%',
        exam.passRate.toFixed(2) + '%',
        exam.highestScore.toFixed(2),
        exam.lowestScore.toFixed(2)
      ]),
      [''],
      ['Top Students'],
      ['Student Name', 'Class', 'Exams Taken', 'Total Attempts', 'Avg Score'],
      ...analyticsData.studentStats.slice(0, 10).map((student: any) => [
        student.studentName,
        student.studentClass,
        student.examsTaken,
        student.totalAttempts,
        student.averageScore.toFixed(2) + '%'
      ])
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Analytics Report');
    XLSX.writeFile(wb, `exam_analytics_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading) {
    return <Loader size="lg" message="Loading analytics data..." />;
  }

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">All Exams</option>
              {exams.map(exam => (
                <option key={exam.id} value={exam.id}>{exam.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={exportAnalytics}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Overview Statistics */}
      {analyticsData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Total Attempts</p>
                  <p className="text-2xl font-bold text-blue-900">{analyticsData.totalAttempts}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 text-sm font-medium">Average Score</p>
                  <p className="text-2xl font-bold text-green-900">{analyticsData.averageScore.toFixed(1)}%</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-500" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">Pass Rate</p>
                  <p className="text-2xl font-bold text-purple-900">{analyticsData.passRate.toFixed(1)}%</p>
                </div>
                <CheckCircle className="h-8 w-8 text-purple-500" />
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 text-sm font-medium">Total Exams</p>
                  <p className="text-2xl font-bold text-orange-900">{analyticsData.totalExams}</p>
                </div>
                <BookOpen className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>

          {/* Score Distribution Chart */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Distribution</h3>
            <div className="space-y-3">
              {Object.entries(analyticsData.scoreDistribution).map(([range, count]) => {
                const percentage = analyticsData.totalAttempts > 0 ? ((count as number) / analyticsData.totalAttempts) * 100 : 0;
                return (
                  <div key={range} className="flex items-center gap-4">
                    <div className="w-16 text-sm font-medium text-gray-700">{range}%</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-indigo-600 h-4 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="w-12 text-sm text-gray-600 text-right">{count as number}</div>
                    <div className="w-12 text-sm text-gray-600 text-right">({percentage.toFixed(1)}%)</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Exam-wise Analysis */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Exam-wise Analysis</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attempts</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Highest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lowest</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analyticsData.examStats.map((exam: any) => (
                    <tr key={exam.examId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{exam.examTitle}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.attempts}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.averageScore.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.passRate.toFixed(1)}%</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{exam.highestScore.toFixed(1)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{exam.lowestScore.toFixed(1)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => viewExamDetails(exam.examId)}
                          className="text-indigo-600 hover:text-indigo-900 font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {analyticsData.examStats.length === 0 && (
              <p className="text-center text-gray-500 py-8">No exam data available for the selected filters.</p>
            )}
          </div>

          {/* Top Students */}
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Students</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exams Taken</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analyticsData.studentStats.slice(0, 10).map((student: any, index: number) => (
                    <tr key={student.studentId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.studentName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.studentClass}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.examsTaken}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">{student.averageScore.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {analyticsData.studentStats.length === 0 && (
              <p className="text-center text-gray-500 py-8">No student data available for the selected filters.</p>
            )}
          </div>
        </>
      )}

      {analyticsData && analyticsData.totalAttempts === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 rounded-2xl border-2 border-dashed border-indigo-200">
          <BarChart3 className="h-20 w-20 text-indigo-400 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">No Exam Attempts Found</h3>
          <p className="text-gray-600 mb-8 text-lg">No exam attempts match the selected filters. Try adjusting your date range or exam selection.</p>
        </div>
      )}

      {/* Exam Details Modal */}
      {showAttemptDetails && selectedAttempt && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-white via-indigo-50 to-purple-50 rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto border border-indigo-200">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {selectedAttempt.exam.title}
                  </h2>
                  <p className="text-gray-600 mt-2">{selectedAttempt.exam.description}</p>
                </div>
                <button
                  onClick={() => setShowAttemptDetails(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Exam Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium">Total Attempts</div>
                  <div className="text-2xl font-bold text-blue-900">{selectedAttempt.attempts.length}</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium">Average Score</div>
                  <div className="text-2xl font-bold text-green-900">
                    {selectedAttempt.attempts.length > 0
                      ? (selectedAttempt.attempts.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / selectedAttempt.attempts.length).toFixed(1)
                      : 0}%
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <div className="text-purple-600 text-sm font-medium">Pass Rate</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {selectedAttempt.attempts.length > 0
                      ? ((selectedAttempt.attempts.filter((a: any) => (a.score || 0) >= 40).length / selectedAttempt.attempts.length) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="text-orange-600 text-sm font-medium">Highest Score</div>
                  <div className="text-2xl font-bold text-orange-900">
                    {selectedAttempt.attempts.length > 0
                      ? Math.max(...selectedAttempt.attempts.map((a: any) => a.score || 0)).toFixed(1)
                      : 0}
                  </div>
                </div>
              </div>

              {/* Attempts Table */}
              <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Student Attempts</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Spent</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedAttempt.attempts
                        .sort((a: any, b: any) => b.score - a.score)
                        .map((attempt: any) => (
                        <tr key={attempt.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {attempt.studentName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.studentClass}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <span className={(attempt.score || 0) >= 40 ? 'text-green-600' : 'text-red-600'}>
                              {attempt.score?.toFixed(1) || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.percentage?.toFixed(1) || 0}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              (attempt.score || 0) >= 40
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {(attempt.score || 0) >= 40 ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.submittedAt?.toLocaleDateString()} {attempt.submittedAt?.toLocaleTimeString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {attempt.timeSpentSeconds ? `${Math.floor(attempt.timeSpentSeconds / 60)}:${(attempt.timeSpentSeconds % 60).toString().padStart(2, '0')}` : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {selectedAttempt.attempts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No attempts found for this exam.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// User Form Component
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
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-blue-200">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {user ? 'Edit User' : 'Add New User'}
            </h3>
            <button
              onClick={onCancel}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            {!user && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
            )}

            <div className={user ? "sm:col-span-2" : ""}>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'teacher' | 'student' })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="teacher">Teacher</option>
                <option value="student">Student</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Batch</label>
                <select
                  value={formData.batchId}
                  onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
            <div className="col-span-2">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-md font-medium text-blue-900 mb-3">Academic Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Program / Course *</label>
                    <select
                      value={formData.program}
                      onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                    <select
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Division / Section *</label>
                    <select
                      value={formData.division}
                      onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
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
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              {user ? 'Update User' : 'Add User'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancel
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
interface ExamFormProps {
  exam: Exam | null;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
  courses: Course[];
}

const ExamForm: React.FC<ExamFormProps> = ({ exam, onSave, onCancel, courses: propCourses }) => {
  const [formData, setFormData] = useState<Exam>(
    exam || {
      title: '',
      description: '',
      topic: '',
      courseId: '',
      questions: [],
      questionsToAsk: 10,
      durationMinutes: 60,
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      maxAttempts: 1,
      randomize_questions: false,
      enable_negative_marking: false,
      negative_marks_per_question: 0,
      show_correct_answers: false,
      // Student assignment criteria
      assignedToAll: true, // Default to all students
      assignedPrograms: [],
      assignedYears: [],
      assignedDivisions: [],
      assignedStudents: []
    }
  );

  const [courses, setCourses] = useState<Course[]>(propCourses);
  const [showQuestionMethod, setShowQuestionMethod] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showAIOptions, setShowAIOptions] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [importError, setImportError] = useState('');
  const [aiConfig, setAiConfig] = useState({
    topic: '',
    level: 'basic',
    count: 10
  });

  useEffect(() => {
    setCourses(propCourses);
  }, [propCourses]);


  // Get available topics from topicDetails
  const availableTopics = Object.keys(topicDetails);
  const hasMatchingTopic = availableTopics.includes(formData.topic);
  const hasQuizData = quizData.quizzes.some(q => q.topic === formData.topic);

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswerIndex: 0,
        level: 'basic'
      }]
    });
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updatedQuestions = [...formData.questions];
    if (field === 'options') {
      updatedQuestions[index][field] = value;
    } else {
      (updatedQuestions[index] as any)[field] = value;
    }
    setFormData({ ...formData, questions: updatedQuestions });
  };

  const removeQuestion = (index: number) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index)
    });
  };

  const handleTopicChange = (topic: string) => {
    setFormData({ ...formData, topic });
    setShowQuestionMethod(availableTopics.includes(topic));
  };

  const generateQuestionsFromSample = () => {
    const quiz = quizData.quizzes.find(q => q.topic === formData.topic);
    if (quiz) {
      const selectedQuestions = quiz.questions.slice(0, 10); // Take first 10 questions
      setFormData({
        ...formData,
        questions: selectedQuestions.map(q => ({
          questionText: q.questionText,
          options: q.options,
          correctAnswerIndex: q.correctAnswerIndex,
          level: q.level || 'basic'
        }))
      });
    }
    setShowQuestionMethod(false);
  };

  const generateQuestionsWithAI = () => {
    // Initialize AI config with current topic
    setAiConfig({
      topic: formData.topic,
      level: 'basic',
      count: 10
    });
    setShowQuestionMethod(false);
    setShowAIOptions(true);
  };

  const confirmAIGeneration = async () => {
    setGeneratingQuestions(true);
    setGenerationError('');
    setShowAIOptions(false);

    try {
      const generatedQuestions = await generateQuizQuestions(aiConfig.topic, aiConfig.count, aiConfig.level);
      setFormData({
        ...formData,
        questions: generatedQuestions
      });
    } catch (error) {
      console.error('AI generation failed:', error);
      setGenerationError('AI generation failed. Using sample questions instead.');
      // Fallback to sample questions
      generateQuestionsFromSample();
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const createQuestionsManually = () => {
    setShowQuestionMethod(false);
    setShowBulkImport(true);
  };

  const downloadSampleFormat = (format: 'csv' | 'excel' | 'text') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    const sampleData = [
      ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer (A/B/C/D)', 'Level', 'Explanation'],
      ['What is the capital of France?', 'London', 'Paris', 'Berlin', 'Madrid', 'B', 'basic', 'Paris is the capital and most populous city of France.'],
      ['Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 'basic', 'Mars appears red due to iron oxide (rust) on its surface.'],
      ['What is 2 + 2?', '3', '4', '5', '6', 'B', 'basic', 'Basic arithmetic: 2 + 2 = 4']
    ];

    switch (format) {
      case 'csv':
        content = sampleData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        filename = 'sample_questions.csv';
        mimeType = 'text/csv';
        break;

      case 'excel':
        // Create Excel file
        const ws = XLSX.utils.aoa_to_sheet(sampleData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sample Questions');
        XLSX.writeFile(wb, 'sample_questions.xlsx');
        return; // XLSX.writeFile handles download

      case 'text':
        content = sampleData.map((row, index) =>
          index === 0 ? row.join('|') :
          `${row[0]}|${row[1]}|${row[2]}|${row[3]}|${row[4]}|${row[5]}|${row[6]}|${row[7] || ''}`
        ).join('\n');
        filename = 'sample_questions.txt';
        mimeType = 'text/plain';
        break;
    }

    if (content) {
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const parseCSV = (text: string): Question[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const questions: Question[] = [];

    for (let i = 1; i < lines.length; i++) { // Skip header
      const cells = lines[i].split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      if (cells.length >= 6) {
        const correctAnswerMap: { [key: string]: number } = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const correctIndex = correctAnswerMap[cells[5].toUpperCase()] || 0;

        questions.push({
          questionText: cells[0],
          options: [cells[1], cells[2], cells[3], cells[4]],
          correctAnswerIndex: correctIndex,
          level: (cells[6] as any) || 'basic',
          explanation: cells[7] || undefined
        });
      }
    }
    return questions;
  };

  const parseText = (text: string): Question[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const questions: Question[] = [];

    for (const line of lines) {
      const cells = line.split('|').map(cell => cell.trim());
      if (cells.length >= 6) {
        const correctAnswerMap: { [key: string]: number } = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const correctIndex = correctAnswerMap[cells[5].toUpperCase()] || 0;

        questions.push({
          questionText: cells[0],
          options: [cells[1], cells[2], cells[3], cells[4]],
          correctAnswerIndex: correctIndex,
          level: (cells[6] as any) || 'basic',
          explanation: cells[7] || undefined
        });
      }
    }
    return questions;
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>, format: 'csv' | 'excel' | 'text') => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError('');

    try {
      let questions: Question[] = [];

      if (format === 'excel') {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const csvData = XLSX.utils.sheet_to_csv(worksheet);
        questions = parseCSV(csvData);
      } else {
        const text = await file.text();
        if (format === 'csv') {
          questions = parseCSV(text);
        } else if (format === 'text') {
          questions = parseText(text);
        }
      }

      if (questions.length === 0) {
        throw new Error('No valid questions found in the file');
      }

      setFormData({
        ...formData,
        questions: questions
      });
      setShowBulkImport(false);

    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import file');
    }

    // Reset file input
    event.target.value = '';
  };

  const startManualCreation = () => {
    setFormData({
      ...formData,
      questions: [{
        questionText: '',
        options: ['', '', '', ''],
        correctAnswerIndex: 0,
        level: 'basic'
      }]
    });
    setShowBulkImport(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    onSave(formData);
  };

  // Allow manual topic entry if not in suggestions
  const handleTopicInputChange = (value: string) => {
    setFormData({ ...formData, topic: value });
    setShowQuestionMethod(availableTopics.includes(value));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-indigo-50 to-purple-50 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-indigo-200">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              {exam ? 'Edit Exam' : 'Create New Exam'}
            </h2>
            <button
              onClick={onCancel}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
             <input
               type="text"
               value={formData.title}
               onChange={(e) => setFormData({ ...formData, title: e.target.value })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               required
             />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
             <select
               value={formData.courseId}
               onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               required
             >
               <option value="">Select a course...</option>
               {courses.map(course => (
                 <option key={course.id} value={course.id}>
                   {course.name}
                 </option>
               ))}
             </select>
           </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
             <div className="space-y-2">
               <select
                 value={formData.topic}
                 onChange={(e) => handleTopicChange(e.target.value)}
                 className="w-full border border-gray-300 rounded-lg px-3 py-2"
               >
                 <option value="">Select from existing topics...</option>
                 {availableTopics.map(topic => (
                   <option key={topic} value={topic}>
                     {topicDetails[topic].title} ({topicDetails[topic].category})
                   </option>
                 ))}
               </select>

               <div className="text-center text-gray-500 text-sm">or</div>

               <input
                 type="text"
                 value={formData.topic}
                 onChange={(e) => handleTopicInputChange(e.target.value)}
                 placeholder="Enter custom topic..."
                 className="w-full border border-gray-300 rounded-lg px-3 py-2"
                 required
               />
             </div>

             {hasMatchingTopic && (
               <p className="text-sm text-green-600 mt-1">
                 ✓ Topic found in database - you can generate questions automatically
               </p>
             )}
           </div>
         </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
             <input
               type="number"
               value={formData.durationMinutes}
               onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               min="1"
               required
             />
           </div>

           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Questions to Ask (per student)</label>
             <input
               type="number"
               value={formData.questionsToAsk}
               onChange={(e) => setFormData({ ...formData, questionsToAsk: Number(e.target.value) })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               min="1"
               max={formData.questions.length || 50}
               required
             />
             <p className="text-sm text-gray-500 mt-1">
               Number of questions each student will receive (randomly selected from question pool)
             </p>
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Max Attempts</label>
             <input
               type="number"
               value={formData.maxAttempts}
               onChange={(e) => setFormData({ ...formData, maxAttempts: Number(e.target.value) })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               min="1"
               required
             />
             <p className="text-sm text-gray-500 mt-1">
               Maximum number of attempts allowed per student
             </p>
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
             <input
               type="datetime-local"
               value={formData.startTime.toISOString().slice(0, 16)}
               onChange={(e) => setFormData({ ...formData, startTime: new Date(e.target.value) })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               required
             />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
             <input
               type="datetime-local"
               value={formData.endTime.toISOString().slice(0, 16)}
               onChange={(e) => setFormData({ ...formData, endTime: new Date(e.target.value) })}
               className="w-full border border-gray-300 rounded-lg px-3 py-2"
               required
             />
           </div>
         </div>

         {/* Student Assignment Settings */}
         <div className="bg-green-50 border border-green-200 rounded-lg p-6">
           <h3 className="text-lg font-medium text-green-900 mb-4">Student Assignment</h3>
           <p className="text-sm text-green-700 mb-4">
             Choose which students can take this exam. Leave empty to assign to all students.
           </p>

           <div className="space-y-4">
             <div className="flex items-center">
               <input
                 type="checkbox"
                 id="assignToAll"
                 checked={formData.assignedToAll || false}
                 onChange={(e) => setFormData({ ...formData, assignedToAll: e.target.checked })}
                 className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
               />
               <label htmlFor="assignToAll" className="ml-2 block text-sm text-green-900 font-medium">
                 Assign to ALL students
               </label>
             </div>

             {!formData.assignedToAll && (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                 {/* Programs */}
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Programs</label>
                   <div className="space-y-2 max-h-32 overflow-y-auto">
                     {['B.Sc IT', 'B.Sc CS', 'B.Com', 'BMS', 'BA', 'B.Sc', 'M.Sc', 'M.Com', 'Other'].map(program => (
                       <label key={program} className="flex items-center">
                         <input
                           type="checkbox"
                           checked={formData.assignedPrograms?.includes(program) || false}
                           onChange={(e) => {
                             const current = formData.assignedPrograms || [];
                             const updated = e.target.checked
                               ? [...current, program]
                               : current.filter(p => p !== program);
                             setFormData({ ...formData, assignedPrograms: updated });
                           }}
                           className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                         />
                         <span className="ml-2 text-sm">{program}</span>
                       </label>
                     ))}
                   </div>
                 </div>

                 {/* Years */}
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Years</label>
                   <div className="space-y-2">
                     {['FY', 'SY', 'TY', 'Grade 1', 'Grade 2', 'Grade 3'].map(year => (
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
                         <span className="ml-2 text-sm">{year}</span>
                       </label>
                     ))}
                   </div>
                 </div>

                 {/* Divisions */}
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Divisions</label>
                   <div className="space-y-2">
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
                         <span className="ml-2 text-sm">{division}</span>
                       </label>
                     ))}
                   </div>
                 </div>
               </div>
             )}

             <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg">
               <p className="text-sm text-green-800">
                 <strong>Assignment Summary:</strong>{' '}
                 {formData.assignedToAll
                   ? 'All students can take this exam'
                   : `Assigned to students in: ${
                       [
                         formData.assignedPrograms?.length ? `${formData.assignedPrograms.join(', ')} programs` : '',
                         formData.assignedYears?.length ? `${formData.assignedYears.join(', ')} years` : '',
                         formData.assignedDivisions?.length ? `${formData.assignedDivisions.join(', ')} divisions` : ''
                       ].filter(Boolean).join(', ') || 'No specific criteria selected'
                     }`
                 }
               </p>
             </div>
           </div>
         </div>

         {/* Advanced Quiz Settings */}
         <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
           <h3 className="text-lg font-medium text-gray-900 mb-4">Advanced Quiz Settings</h3>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-4">
               <div className="flex items-center">
                 <input
                   type="checkbox"
                   id="randomize_questions"
                   checked={formData.randomize_questions || false}
                   onChange={(e) => setFormData({ ...formData, randomize_questions: e.target.checked })}
                   className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                 />
                 <label htmlFor="randomize_questions" className="ml-2 block text-sm text-gray-900">
                   Randomize Question Order
                 </label>
               </div>
               <p className="text-sm text-gray-500 ml-6">
                 Shuffle question order differently for each student
               </p>

               <div className="flex items-center">
                 <input
                   type="checkbox"
                   id="show_correct_answers"
                   checked={formData.show_correct_answers || false}
                   onChange={(e) => setFormData({ ...formData, show_correct_answers: e.target.checked })}
                   className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                 />
                 <label htmlFor="show_correct_answers" className="ml-2 block text-sm text-gray-900">
                   Show Correct Answers After Submission
                 </label>
               </div>
               <p className="text-sm text-gray-500 ml-6">
                 Display correct answers and explanations after student completes the quiz
               </p>
             </div>

             <div className="space-y-4">
               <div className="flex items-center">
                 <input
                   type="checkbox"
                   id="enable_negative_marking"
                   checked={formData.enable_negative_marking || false}
                   onChange={(e) => setFormData({ ...formData, enable_negative_marking: e.target.checked })}
                   className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                 />
                 <label htmlFor="enable_negative_marking" className="ml-2 block text-sm text-gray-900">
                   Enable Negative Marking
                 </label>
               </div>
               <p className="text-sm text-gray-500 ml-6">
                 Deduct marks for incorrect MCQ answers
               </p>

               {formData.enable_negative_marking && (
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                     Negative Marks per Question
                   </label>
                   <input
                     type="number"
                     value={formData.negative_marks_per_question || 0}
                     onChange={(e) => setFormData({ ...formData, negative_marks_per_question: Number(e.target.value) })}
                     className="w-full border border-gray-300 rounded-lg px-3 py-2"
                     min="0"
                     step="0.1"
                     placeholder="e.g., 0.25"
                   />
                   <p className="text-sm text-gray-500 mt-1">
                     Marks to deduct for each incorrect MCQ answer
                   </p>
                 </div>
               )}
             </div>
           </div>
         </div>

        {/* Question Generation Method Selection */}
        {showQuestionMethod && formData.questions.length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Choose Question Generation Method</h3>
            <p className="text-gray-600 mb-4">
              Topic "{formData.topic}" found in database. How would you like to generate questions?
            </p>

            {generationError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {generationError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hasQuizData && (
                <button
                  type="button"
                  onClick={generateQuestionsFromSample}
                  className="bg-green-600 text-white p-4 rounded-lg font-medium hover:bg-green-700 flex flex-col items-center gap-2"
                >
                  <Database className="h-8 w-8" />
                  <span>Use Sample Data</span>
                  <span className="text-sm opacity-90">From existing quiz questions</span>
                </button>
              )}

              <button
                type="button"
                onClick={generateQuestionsWithAI}
                className="bg-purple-600 text-white p-4 rounded-lg font-medium hover:bg-purple-700 flex flex-col items-center gap-2"
              >
                <Sparkles className="h-8 w-8" />
                <span>AI Generation</span>
                <span className="text-sm opacity-90">Configure & Generate with Gemini AI</span>
              </button>

              <button
                type="button"
                onClick={createQuestionsManually}
                className="bg-gray-600 text-white p-4 rounded-lg font-medium hover:bg-gray-700 flex flex-col items-center gap-2"
              >
                <PenTool className="h-8 w-8" />
                <span>Create Manually</span>
                <span className="text-sm opacity-90">Build questions yourself</span>
              </button>
            </div>
          </div>
        )}

        {/* AI Generation Options */}
        {showAIOptions && (
          <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 rounded-3xl shadow-2xl p-8 max-w-lg w-full mx-4 border border-purple-200">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent mb-6">AI Question Generation Settings</h3>

              <div className="space-y-4">
                {/* Topic Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                  <select
                    value={aiConfig.topic}
                    onChange={(e) => setAiConfig({ ...aiConfig, topic: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    required
                  >
                    <option value="">Select a topic...</option>
                    {availableTopics.map(topic => (
                      <option key={topic} value={topic}>
                        {topicDetails[topic].title} ({topicDetails[topic].category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty Level</label>
                  <select
                    value={aiConfig.level}
                    onChange={(e) => setAiConfig({ ...aiConfig, level: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="basic">Basic/Beginner</option>
                    <option value="moderate">Moderate</option>
                    <option value="semi-moderate">Semi-Moderate</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                {/* Number of Questions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
                  <select
                    value={aiConfig.count}
                    onChange={(e) => setAiConfig({ ...aiConfig, count: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value={5}>5 questions</option>
                    <option value={10}>10 questions</option>
                    <option value={15}>15 questions</option>
                    <option value={20}>20 questions</option>
                    <option value={25}>25 questions</option>
                    <option value={30}>30 questions</option>
                  </select>
                </div>
              </div>

              {generationError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mt-4">
                  {generationError}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAIOptions(false)}
                  className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAIGeneration}
                  disabled={generatingQuestions || !aiConfig.topic}
                  className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
                >
                  {generatingQuestions ? 'Generating...' : 'Generate Questions'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Import Options */}
        {showBulkImport && formData.questions.length === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bulk Import Questions</h3>
            <p className="text-gray-600 mb-4">
              Import multiple questions at once using your preferred format. Download sample files to see the required format.
            </p>

            {importError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {importError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* CSV Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <h4 className="font-medium text-gray-900">CSV Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('csv')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">Comma-separated values format</p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => handleFileImport(e, 'csv')}
                  className="w-full text-sm"
                />
              </div>

              {/* Excel Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium text-gray-900">Excel Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('excel')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">.xlsx or .xls spreadsheet format</p>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileImport(e, 'excel')}
                  className="w-full text-sm"
                />
              </div>

              {/* Text Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileIcon className="h-5 w-5 text-gray-600" />
                    <h4 className="font-medium text-gray-900">Text Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('text')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">Pipe-separated text format</p>
                <input
                  type="file"
                  accept=".txt"
                  onChange={(e) => handleFileImport(e, 'text')}
                  className="w-full text-sm"
                />
              </div>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={startManualCreation}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
              >
                Or Create Questions Manually
              </button>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Questions ({formData.questions.length})</h3>
            <button
              type="button"
              onClick={addQuestion}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Question
            </button>
          </div>

          <div className="space-y-4">
            {formData.questions.map((question, qIndex) => (
              <div key={qIndex} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">Question {qIndex + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
                    <input
                      type="text"
                      value={question.questionText}
                      onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2 mb-2">
                        <input
                          type="radio"
                          name={`correct-${qIndex}`}
                          checked={question.correctAnswerIndex === oIndex}
                          onChange={() => updateQuestion(qIndex, 'correctAnswerIndex', oIndex)}
                          className="text-indigo-600"
                        />
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...question.options];
                            newOptions[oIndex] = e.target.value;
                            updateQuestion(qIndex, 'options', newOptions);
                          }}
                          placeholder={`Option ${oIndex + 1}`}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Explanation (Optional)
                    </label>
                    <textarea
                      value={question.explanation || ''}
                      onChange={(e) => updateQuestion(qIndex, 'explanation', e.target.value)}
                      placeholder="Provide an explanation for the correct answer..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      This will be shown to students after they complete the quiz (if enabled)
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {exam ? 'Update Exam' : 'Create Exam'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
        </div>
      </div>
    </div>
  );
};

// Department Form Component
interface DepartmentFormProps {
  department: Department | null;
  onSave: (department: Department) => void;
  onCancel: () => void;
}

const DepartmentForm: React.FC<DepartmentFormProps> = ({ department, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: department?.name || '',
    description: department?.description || ''
  });
  const [showGuide, setShowGuide] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const departmentData: Department = {
      id: department?.id || '',
      name: formData.name,
      description: formData.description || undefined,
      createdAt: department?.createdAt || new Date()
    };

    onSave(departmentData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-green-200">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {department ? 'Edit Department' : 'Create New Department'}
            </h3>
            <div className="flex gap-3">
              <button
                onClick={() => setShowGuide(true)}
                className="bg-blue-100 hover:bg-blue-200 text-blue-600 hover:text-blue-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
                title="Data Entry Guide"
              >
                <HelpCircle className="h-6 w-6" />
              </button>
              <button
                onClick={onCancel}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g., Computer Science, Mathematics, Physics"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">Enter the full name of the department</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Brief description of the department's focus and offerings..."
                />
                <p className="text-sm text-gray-500 mt-1">Provide a short description of what this department offers</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                {department ? 'Update Department' : 'Create Department'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto border border-blue-200">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">Department Data Entry Guide</h3>
                <button
                  onClick={() => setShowGuide(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Department Name</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Use full, official department names</li>
                    <li>• Examples: "Computer Science", "Mathematics", "Physics", "Chemistry"</li>
                    <li>• Avoid abbreviations unless they're standard (e.g., "CS" for "Computer Science")</li>
                    <li>• Keep names consistent across the system</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Provide a brief overview of the department</li>
                    <li>• Mention key subjects or specializations</li>
                    <li>• Keep it under 200 characters for best display</li>
                    <li>• This field is optional but recommended</li>
                  </ul>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <h4 className="font-medium text-blue-900 mb-1">Important Notes</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Department names must be unique</li>
                    <li>• Changes to department names may affect existing users and courses</li>
                    <li>• Consider using consistent naming conventions</li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowGuide(false)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Bulk User Import Modal Component
interface BulkUserImportModalProps {
  onImport: (event: React.ChangeEvent<HTMLInputElement>, format: 'csv' | 'excel') => Promise<void>;
  onDownloadSample: (format: 'csv' | 'excel') => void;
  onCancel: () => void;
  error: string;
  success: string;
}

const BulkUserImportModal: React.FC<BulkUserImportModalProps> = ({
  onImport,
  onDownloadSample,
  onCancel,
  error,
  success
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-purple-50 to-pink-50 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-purple-200">
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">Bulk Import Users</h3>
            <button
              onClick={onCancel}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 p-3 rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-110"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

        <div className="space-y-6">
          <div>
            <p className="text-gray-600 mb-4">
              Import multiple users at once using CSV or Excel files. Download sample files to see the required format.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 mb-4">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {/* CSV Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <h4 className="font-medium text-gray-900">CSV Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDownloadSample('csv')}
                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                  >
                    <Download className="h-4 w-4" />
                    Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">Comma-separated values format</p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => onImport(e, 'csv')}
                  className="w-full text-sm"
                />
              </div>

              {/* Excel Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium text-gray-900">Excel Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDownloadSample('excel')}
                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                  >
                    <Download className="h-4 w-4" />
                    Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">.xlsx or .xls spreadsheet format</p>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => onImport(e, 'excel')}
                  className="w-full text-sm"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Required Columns:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li><strong>Name</strong> - Full name of the user</li>
                <li><strong>Email</strong> - Email address</li>
                <li><strong>Role</strong> - 'student', 'teacher', or 'admin'</li>
                <li><strong>Department ID</strong> - Optional, for teachers and students</li>
                <li><strong>Batch ID</strong> - Optional, for students only</li>
                <li><strong>Password</strong> - Required for new users</li>
                <li><strong>Program</strong> - Required for students (e.g., B.Com, BMS)</li>
                <li><strong>Year</strong> - Required for students (FY, SY, TY)</li>
                <li><strong>Division</strong> - Required for students (A, B, C)</li>
                <li><strong>Roll Number</strong> - Required for students</li>
                <li><strong>Medium</strong> - Required for students (English, Marathi, Hindi)</li>
                <li><strong>Specialization</strong> - Optional for students</li>
              </ul>
              <p className="text-xs text-blue-700 mt-2">
                Note: Student-specific fields are only required when Role = 'student'
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Close
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;