import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  CheckCircle,
  Calendar,
  Megaphone,
  LogOut,
  Home,
  ChevronRight,
  Play,
  Download,
  Eye,
  Clock,
  Award,
  TrendingUp,
  User,
  ChevronDown,
  Settings,
  HelpCircle,
  X
} from 'lucide-react';
import { db } from "../firebase.ts";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  orderBy,
  limit
} from "firebase/firestore";
import { Course, Material, Assignment, Submission, Announcement, Attendance, Exam, ExamAttempt } from '../types/entities';
import { StudentUser } from '../types/user';
import Loader from '../components/Loader';

type TabType = 'courses' | 'materials' | 'assignments' | 'exams' | 'attendance' | 'announcements' | 'progress';

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    return (localStorage.getItem('studentActiveTab') as TabType) || 'courses';
  });
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    // Check student authentication
    const isAuthenticated = localStorage.getItem('studentAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/student/login');
      return;
    }

    const studentData = JSON.parse(localStorage.getItem('studentUser') || '{}');
    if (studentData.role !== 'student') {
      navigate('/');
      return;
    }

    setStudent(studentData);
    loadStudentData(studentData.id);
  }, [navigate]);

  // Save active tab to localStorage
  useEffect(() => {
    localStorage.setItem('studentActiveTab', activeTab);
  }, [activeTab]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.profile-dropdown')) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  const loadStudentData = async (studentId: string) => {
    try {
      // Load enrolled courses
      const coursesQuery = query(
        collection(db, "courses")
      );
      const coursesSnapshot = await getDocs(coursesQuery);
      const allCourses: Course[] = [];
      coursesSnapshot.forEach((doc) => {
        const courseData = doc.data();
        if (courseData.studentIds && courseData.studentIds.includes(studentId)) {
          allCourses.push({
            id: doc.id,
            ...courseData,
            createdAt: courseData.createdAt.toDate()
          } as Course);
        }
      });
      setCourses(allCourses);

      if (allCourses.length > 0) {
        setSelectedCourse(allCourses[0]);
      }
    } catch (error) {
      console.error("Error loading student data:", error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('studentAuthenticated');
    localStorage.removeItem('studentUser');
    navigate('/');
  };

  if (loading) {
    return <Loader size="lg" message="Loading dashboard..." />;
  }

  const tabs = [
    { id: 'courses' as TabType, label: 'My Courses', icon: BookOpen },
    { id: 'materials' as TabType, label: 'Materials', icon: FileText },
    { id: 'assignments' as TabType, label: 'Assignments', icon: CheckCircle },
    { id: 'exams' as TabType, label: 'Exams', icon: Award },
    { id: 'attendance' as TabType, label: 'Attendance', icon: Calendar },
    { id: 'announcements' as TabType, label: 'Announcements', icon: Megaphone },
    { id: 'progress' as TabType, label: 'Progress', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 shadow-xl border-b-2 border-blue-200">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">Student Dashboard</h1>
              {student && (
                <span className="text-gray-700 font-medium">Welcome, {student.name}</span>
              )}
            </div>
            <div className="flex items-center gap-4 relative">
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="text-gray-700 hover:text-gray-900 bg-white/50 px-4 py-2 rounded-xl font-medium hover:bg-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
                >
                  <User className="h-5 w-5" />
                  Profile
                  <ChevronDown className={`h-4 w-4 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileDropdownOpen && (
                  <div className="profile-dropdown absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50">
                    <button
                      onClick={() => {
                        setProfileModalOpen(true);
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      Profile Details
                    </button>
                    <button
                      onClick={() => {
                        alert('Help & Support\n\nFor assistance, please contact your teacher or administrator.');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <HelpCircle className="h-4 w-4" />
                      Help
                    </button>
                    <hr className="my-2 border-gray-200" />
                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 rounded-2xl shadow-2xl p-6 border border-blue-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Navigation</h2>
              <nav className="space-y-3">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105'
                          : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-100 hover:to-indigo-100 hover:shadow-md'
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

            {/* Course Selector */}
            {courses.length > 0 && (
              <div className="bg-gradient-to-br from-white via-indigo-50 to-purple-50 rounded-2xl shadow-xl p-6 mt-6 border border-indigo-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Select Course</h3>
                <select
                  value={selectedCourse?.id || ''}
                  onChange={(e) => {
                    const course = courses.find(c => c.id === e.target.value);
                    setSelectedCourse(course || null);
                  }}
                  className="w-full border border-indigo-200 rounded-xl px-4 py-3 text-sm font-medium bg-white/50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-gradient-to-br from-white via-gray-50 to-blue-50 rounded-2xl shadow-2xl p-8 border border-blue-100">
              {selectedCourse ? (
                <div>
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">{selectedCourse.name}</h2>
                    <p className="text-gray-700 mt-2 font-medium">{selectedCourse.description}</p>
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'courses' && <CoursesTab course={selectedCourse} />}
                  {activeTab === 'materials' && <MaterialsTab course={selectedCourse} />}
                  {activeTab === 'assignments' && <AssignmentsTab course={selectedCourse} studentId={student?.id || ''} />}
                  {activeTab === 'exams' && <ExamsTab course={selectedCourse} studentId={student?.id || ''} student={student} />}
                  {activeTab === 'attendance' && <AttendanceTab course={selectedCourse} studentId={student?.id || ''} />}
                  {activeTab === 'announcements' && <AnnouncementsTab course={selectedCourse} />}
                  {activeTab === 'progress' && <ProgressTab course={selectedCourse} studentId={student?.id || ''} />}
                </div>
              ) : (
                <div className="text-center py-16 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl border-2 border-dashed border-blue-200">
                  <div className="animate-bounce">
                    <BookOpen className="h-20 w-20 text-blue-400 mx-auto mb-6" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">No courses enrolled</h3>
                  <p className="text-gray-600 text-lg">You haven't been enrolled in any courses yet. Check back soon!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Modal */}
      {profileModalOpen && student && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <User className="h-8 w-8" />
                Student Profile Details
              </h2>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white/10 rounded-xl"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Basic Information */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email Address</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Roll Number</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.rollNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Role</label>
                    <p className="mt-1 text-gray-900 font-semibold capitalize">{student.role}</p>
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-600" />
                  Academic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Program</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.program}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Year</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.year}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Division</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.division}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Medium</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.medium}</p>
                  </div>
                  {student.specialization && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Specialization</label>
                      <p className="mt-1 text-gray-900 font-semibold">{student.specialization}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Information */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Settings className="h-5 w-5 text-purple-600" />
                  Additional Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Account Status</label>
                    <p className={`mt-1 font-semibold ${student.active ? 'text-green-700' : 'text-red-700'}`}>
                      {student.active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Member Since</label>
                    <p className="mt-1 text-gray-900 font-semibold">
                      {new Date(student.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Enrolled Courses</label>
                    <p className="mt-1 text-gray-900 font-semibold">{student.enrolledCourses?.length || 0} courses</p>
                  </div>
                  {student.batchId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Batch ID</label>
                      <p className="mt-1 text-gray-900 font-semibold">{student.batchId}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-8 py-4 rounded-b-2xl flex justify-end">
              <button
                onClick={() => setProfileModalOpen(false)}
                className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Tab Components will be implemented below
const CoursesTab: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Overview</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Course Name</label>
            <p className="mt-1 text-gray-900">{course.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <p className="mt-1 text-gray-900">{course.description}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Students Enrolled</label>
            <p className="mt-1 text-gray-900">{course.studentIds.length} students</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Created</label>
            <p className="mt-1 text-gray-900">{course.createdAt.toLocaleDateString()}</p>
          </div>
        </div>
      </div>

    </div>
  );
};

const MaterialsTab: React.FC<{ course: Course }> = ({ course }) => {
  const [materials, setMaterials] = useState<Material[]>([]);

  useEffect(() => {
    loadMaterials();
  }, [course.id]);

  const loadMaterials = async () => {
    try {
      const q = query(
        collection(db, "materials"),
        where("courseId", "==", course.id),
        orderBy("uploadedAt", "desc")
      );
      const snapshot = await getDocs(q);
      const materialsData: Material[] = [];
      snapshot.forEach((doc) => {
        materialsData.push({
          id: doc.id,
          ...doc.data(),
          uploadedAt: doc.data().uploadedAt.toDate()
        } as Material);
      });
      setMaterials(materialsData);
    } catch (error) {
      console.error("Error loading materials:", error);
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Materials</h3>

      <div className="space-y-6">
        {materials.map((material) => (
          <div key={material.id} className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-2xl ${
                material.type === 'video' ? 'bg-red-100 text-red-600' :
                material.type === 'file' ? 'bg-blue-100 text-blue-600' :
                material.type === 'link' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {material.type === 'video' && <Play className="h-6 w-6" />}
                {material.type === 'file' && <FileText className="h-6 w-6" />}
                {material.type === 'link' && <Eye className="h-6 w-6" />}
                {material.type === 'note' && <FileText className="h-6 w-6" />}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg">{material.title}</h4>
                {material.description && (
                  <p className="text-gray-700 text-sm mt-2 leading-relaxed">{material.description}</p>
                )}
                <p className="text-xs text-blue-600 font-medium mt-3 bg-blue-100 px-3 py-1 rounded-full inline-block">
                  Uploaded {material.uploadedAt.toLocaleDateString()}
                </p>
                {material.fileName && (
                  <p className="text-xs text-gray-600 mt-2 bg-gray-100 px-2 py-1 rounded inline-block">File: {material.fileName}</p>
                )}
              </div>
              {material.url && (
                <a
                  href={material.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-500 text-white p-3 rounded-xl hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Eye className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        ))}

        {materials.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl border-2 border-dashed border-blue-200">
            <div className="animate-pulse">
              <FileText className="h-16 w-16 text-blue-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">No materials available</h4>
            <p className="text-gray-600 text-lg">Materials will appear here when uploaded by your teacher</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssignmentsTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<{ [assignmentId: string]: Submission }>({});

  useEffect(() => {
    loadAssignments();
  }, [course.id, studentId]);

  const loadAssignments = async () => {
    try {
      const q = query(
        collection(db, "assignments"),
        where("courseId", "==", course.id),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const assignmentsData: Assignment[] = [];
      const submissionsData: { [assignmentId: string]: Submission } = {};

      for (const doc of snapshot.docs) {
        const assignmentData = doc.data();
        const assignment = {
          id: doc.id,
          ...assignmentData,
          dueDate: assignmentData.dueDate.toDate(),
          createdAt: assignmentData.createdAt.toDate()
        } as Assignment;

        assignmentsData.push(assignment);

        // Check if student has submitted
        const submissionQuery = query(
          collection(db, "submissions"),
          where("assignmentId", "==", doc.id),
          where("studentId", "==", studentId)
        );
        const submissionSnapshot = await getDocs(submissionQuery);
        if (!submissionSnapshot.empty) {
          const submissionData = submissionSnapshot.docs[0].data();
          submissionsData[doc.id] = {
            id: submissionSnapshot.docs[0].id,
            ...submissionData,
            submittedAt: submissionData.submittedAt.toDate()
          } as Submission;
        }
      }

      setAssignments(assignmentsData);
      setSubmissions(submissionsData);
    } catch (error) {
      console.error("Error loading assignments:", error);
    }
  };

  const submitAssignment = async (assignmentId: string, content: string) => {
    try {
      await addDoc(collection(db, "submissions"), {
        assignmentId,
        studentId,
        content,
        submittedAt: new Date()
      });
      loadAssignments();
    } catch (error) {
      console.error("Error submitting assignment:", error);
      alert("Error submitting assignment. Please try again.");
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Assignments</h3>

      <div className="space-y-4">
        {assignments.map((assignment) => (
          <AssignmentCard
            key={assignment.id}
            assignment={{ ...assignment, submission: submissions[assignment.id!] }}
            onSubmit={submitAssignment}
          />
        ))}

        {assignments.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl border-2 border-dashed border-green-200">
            <div className="animate-pulse">
              <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">No assignments yet</h4>
            <p className="text-gray-600 text-lg">Assignments will appear here when created by your teacher</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssignmentCard: React.FC<{
  assignment: Assignment & { submission?: Submission };
  onSubmit: (assignmentId: string, content: string) => void;
}> = ({ assignment, onSubmit }) => {
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submissionContent, setSubmissionContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionContent.trim()) {
      onSubmit(assignment.id!, submissionContent);
      setShowSubmitForm(false);
      setSubmissionContent('');
    }
  };

  const isOverdue = new Date() > assignment.dueDate;
  const isSubmitted = !!assignment.submission;

  return (
    <div className="bg-gradient-to-r from-white via-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <h4 className="font-bold text-gray-900 text-lg">{assignment.title}</h4>
          <p className="text-gray-700 text-sm mt-2 leading-relaxed">{assignment.description}</p>
          <div className="flex items-center gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2 bg-white/50 rounded-lg px-3 py-1">
              <Calendar className="h-5 w-5 text-blue-500" />
              <span className="font-medium text-gray-700">Due: {assignment.dueDate.toLocaleDateString()}</span>
            </div>
            {isOverdue && !isSubmitted && (
              <span className="bg-red-100 text-red-700 font-semibold px-3 py-1 rounded-full">Overdue</span>
            )}
            {isSubmitted && (
              <span className="bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full">Submitted</span>
            )}
          </div>
        </div>
        {!isSubmitted && (
          <button
            onClick={() => setShowSubmitForm(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
          >
            Submit
          </button>
        )}
      </div>

      {assignment.submission && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 shadow-inner">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 p-2 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-lg font-semibold text-green-900">Submitted</span>
          </div>
          <p className="text-sm text-green-800 leading-relaxed">{assignment.submission.content}</p>
          <p className="text-xs text-green-700 mt-2 font-medium bg-green-100 px-3 py-1 rounded-full inline-block">
            Submitted on {assignment.submission.submittedAt.toLocaleDateString()}
          </p>
          {assignment.submission.grade !== undefined && (
            <p className="text-sm font-bold text-green-800 mt-3 bg-green-200 px-3 py-1 rounded-full inline-block">
              Grade: {assignment.submission.grade}/100
            </p>
          )}
          {assignment.submission.feedback && (
            <div className="mt-4 p-3 bg-white rounded-xl border border-green-300 shadow-sm">
              <p className="text-sm font-semibold text-gray-700 mb-1">Feedback:</p>
              <p className="text-sm text-gray-900">{assignment.submission.feedback}</p>
            </div>
          )}
        </div>
      )}

      {showSubmitForm && (
        <form onSubmit={handleSubmit} className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 shadow-lg">
          <h5 className="font-bold text-gray-900 mb-4 text-lg">Submit Assignment</h5>
          <textarea
            value={submissionContent}
            onChange={(e) => setSubmissionContent(e.target.value)}
            placeholder="Enter your assignment submission..."
            className="w-full border border-blue-300 rounded-xl px-4 py-3 h-40 bg-white/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <div className="flex gap-3 mt-4">
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={() => setShowSubmitForm(false)}
              className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

  const ExamsTab: React.FC<{ course: Course; studentId: string; student: StudentUser | null }> = ({ course, studentId, student }) => {
    const navigate = useNavigate();
    const [exams, setExams] = useState<Exam[]>([]);
    const [attempts, setAttempts] = useState<{ [examId: string]: ExamAttempt[] }>({});

  useEffect(() => {
    loadExams();
  }, [course.id, studentId, student]);

  const loadExams = async () => {
    try {
      // Load exams for the selected course
      const q = query(
        collection(db, "exams"),
        where("courseId", "==", course.id)
      );
      const snapshot = await getDocs(q);

      const allExams: Exam[] = [];

      snapshot.forEach((doc) => {
        const examData = doc.data();
        allExams.push({
          id: doc.id,
          ...examData,
          startTime: examData.startTime.toDate(),
          endTime: examData.endTime.toDate()
        } as Exam);
      });

      // Load attempts for all exams first
      const attemptsData: { [examId: string]: ExamAttempt[] } = {};
      for (const exam of allExams) {
        const attemptQuery = query(
          collection(db, "examAttempts"),
          where("examId", "==", exam.id),
          where("studentId", "==", studentId)
        );
        const attemptSnapshot = await getDocs(attemptQuery);
        if (!attemptSnapshot.empty) {
          const attempts = attemptSnapshot.docs.map(attemptDoc => ({
            id: attemptDoc.id,
            ...attemptDoc.data(),
            startedAt: attemptDoc.data().startedAt.toDate(),
            submittedAt: attemptDoc.data().submittedAt.toDate()
          } as ExamAttempt));
          // Sort by attemptNumber descending in code to avoid index requirement
          attempts.sort((a, b) => b.attemptNumber - a.attemptNumber);
          attemptsData[exam.id!] = attempts;
        }
      }

      // Filter exams based on student's eligibility and assignment criteria
      const eligibleExams = allExams.filter(exam => {
        // Check if exam is within time range
        const now = new Date();
        const isActive = now >= exam.startTime && now <= exam.endTime;
        if (!isActive) return false;

        // Check assignment criteria
        if (!checkExamEligibility(student!, exam)) return false;

        // Check if student has reached max attempts
        const attemptsForExam = attemptsData[exam.id!] || [];
        const maxAttempts = exam.maxAttempts || 1;
        if (attemptsForExam.length >= maxAttempts) return false;

        return true;
      });

      setExams(eligibleExams);
      setAttempts(attemptsData);
    } catch (error) {
      console.error("Error loading exams:", error);
    }
  };

  // Function to check if student is eligible for exam based on assignment criteria
  const checkExamEligibility = (student: StudentUser | null, exam: Exam): boolean => {
    if (!student) {
      console.log('Student is null');
      return false;
    }

    console.log('Checking eligibility for exam:', exam.title, 'student:', student.name, 'program:', student.program);

    // If exam is assigned to all students (or not explicitly set to false), allow access
    if (exam.assignedToAll !== false) {
      console.log('Assigned to all, allowing');
      return true;
    }

    // Check if student is specifically assigned
    if (exam.assignedStudents && exam.assignedStudents.length > 0) {
      const isAssigned = exam.assignedStudents.includes(student.id || student.name?.toLowerCase().replace(/\s+/g, ''));
      console.log('Assigned students check:', isAssigned);
      return isAssigned;
    }

    // Check program criteria
    if (exam.assignedPrograms && exam.assignedPrograms.length > 0) {
      const studentProgram = (student.program || '').toLowerCase().trim();
      const programMatch = exam.assignedPrograms.some(p => p.toLowerCase().trim() === studentProgram);
      console.log('Program check:', exam.assignedPrograms, studentProgram, programMatch);
      if (!programMatch) {
        return false;
      }
    }

    // Check year criteria
    if (exam.assignedYears && exam.assignedYears.length > 0) {
      const studentYear = (student.year || '').toLowerCase().trim();
      const yearMatch = exam.assignedYears.some(y => y.toLowerCase().trim() === studentYear);
      console.log('Year check:', exam.assignedYears, studentYear, yearMatch);
      if (!yearMatch) {
        return false;
      }
    }

    // Check division criteria
    if (exam.assignedDivisions && exam.assignedDivisions.length > 0) {
      const studentDivision = (student.division || '').toLowerCase().trim();
      const divisionMatch = exam.assignedDivisions.some(d => d.toLowerCase().trim() === studentDivision);
      console.log('Division check:', exam.assignedDivisions, studentDivision, divisionMatch);
      if (!divisionMatch) {
        return false;
      }
    }

    // If we reach here, all criteria matched
    console.log('All criteria matched, allowing');
    return true;
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Exams</h3>

      <div className="space-y-6">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-gradient-to-r from-white via-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg">{exam.title}</h4>
                <p className="text-gray-700 text-sm mt-2 leading-relaxed">{exam.description}</p>
                <div className="flex items-center gap-6 mt-4 text-sm">
                  <div className="flex items-center gap-2 bg-white/50 rounded-lg px-3 py-2">
                    <Clock className="h-5 w-5 text-purple-500" />
                    <span className="font-medium text-gray-700">{exam.durationMinutes} minutes</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/50 rounded-lg px-3 py-2">
                    <Calendar className="h-5 w-5 text-pink-500" />
                    <span className="font-medium text-gray-700">{exam.startTime.toLocaleDateString()} - {exam.endTime.toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {attempts[exam.id!] && attempts[exam.id!].length > 0 ? (
                  <div className="text-right">
                    <div className="text-green-700 font-bold text-lg">
                      {attempts[exam.id!].length} Attempt{attempts[exam.id!].length > 1 ? 's' : ''}
                    </div>
                    <div className="text-sm text-gray-600 bg-green-100 px-2 py-1 rounded-full">
                      Best: {Math.max(...attempts[exam.id!].map(a => Math.round((a.score / (a.totalPossibleMarks || 1)) * 100)))}%
                    </div>
                    {exam.maxAttempts && exam.maxAttempts > attempts[exam.id!].length && (
                      <button
                        onClick={() => navigate(`/exam/${exam.id}`)}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-xs mt-2"
                      >
                        Retake
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => navigate(`/exam/${exam.id}`)}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
                  >
                    Take Exam
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {exams.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 rounded-2xl border-2 border-dashed border-purple-200">
            <div className="animate-pulse">
              <Award className="h-16 w-16 text-purple-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">No exams available</h4>
            <p className="text-gray-600 text-lg">Exams will appear here when scheduled by your teacher</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AttendanceTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);

  useEffect(() => {
    loadAttendance();
  }, [course.id, studentId]);

  const loadAttendance = async () => {
    try {
      const q = query(
        collection(db, "attendance"),
        where("courseId", "==", course.id),
        where("studentId", "==", studentId),
        orderBy("date", "desc")
      );
      const snapshot = await getDocs(q);
      const records: Attendance[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        records.push({
          id: doc.id,
          ...data,
          date: data.date.toDate(),
          markedAt: data.markedAt.toDate()
        } as Attendance);
      });
      setAttendanceRecords(records);
    } catch (error) {
      console.error("Error loading attendance:", error);
    }
  };

  const getAttendanceStats = () => {
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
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
        {attendanceRecords.map((record) => (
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

        {attendanceRecords.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl border-2 border-dashed border-blue-200">
            <div className="animate-pulse">
              <Calendar className="h-16 w-16 text-blue-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">No attendance records</h4>
            <p className="text-gray-600 text-lg">Attendance records will appear here once marked by your teacher</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AnnouncementsTab: React.FC<{ course: Course }> = ({ course }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    loadAnnouncements();
  }, [course.id]);

  const loadAnnouncements = async () => {
    try {
      const q = query(
        collection(db, "announcements"),
        where("courseId", "==", course.id),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const announcementsData: Announcement[] = [];
      snapshot.forEach((doc) => {
        announcementsData.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate()
        } as Announcement);
      });
      setAnnouncements(announcementsData);
    } catch (error) {
      console.error("Error loading announcements:", error);
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Announcements</h3>

      <div className="space-y-6">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="bg-gradient-to-r from-white via-yellow-50 to-orange-50 border border-yellow-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="bg-yellow-100 p-3 rounded-2xl">
                <Megaphone className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg">{announcement.title}</h4>
                <p className="text-gray-700 text-sm mt-2 leading-relaxed whitespace-pre-wrap">{announcement.content}</p>
                <p className="text-xs text-yellow-700 font-medium mt-3 bg-yellow-100 px-3 py-1 rounded-full inline-block">
                  Posted {announcement.createdAt.toLocaleDateString()} at {announcement.createdAt.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}

        {announcements.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-2xl border-2 border-dashed border-yellow-200">
            <div className="animate-pulse">
              <Megaphone className="h-16 w-16 text-yellow-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">No announcements yet</h4>
            <p className="text-gray-600 text-lg">Important updates from your teacher will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ProgressTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const [progress, setProgress] = useState({
    assignmentsCompleted: 0,
    totalAssignments: 0,
    averageGrade: 0,
    attendanceRate: 0,
    examsCompleted: 0,
    totalExams: 0
  });

  useEffect(() => {
    calculateProgress();
  }, [course.id, studentId]);

  const calculateProgress = async () => {
    try {
      // Calculate assignment progress
      const assignmentsQuery = query(
        collection(db, "assignments"),
        where("courseId", "==", course.id)
      );
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      const totalAssignments = assignmentsSnapshot.size;

      let completedAssignments = 0;
      let totalGrade = 0;
      let gradedCount = 0;

      for (const assignmentDoc of assignmentsSnapshot.docs) {
        const submissionQuery = query(
          collection(db, "submissions"),
          where("assignmentId", "==", assignmentDoc.id),
          where("studentId", "==", studentId)
        );
        const submissionSnapshot = await getDocs(submissionQuery);

        if (!submissionSnapshot.empty) {
          completedAssignments++;
          const submission = submissionSnapshot.docs[0].data();
          if (submission.grade !== undefined) {
            totalGrade += submission.grade;
            gradedCount++;
          }
        }
      }

      // Calculate attendance rate
      const attendanceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", course.id),
        where("studentId", "==", studentId)
      );
      const attendanceSnapshot = await getDocs(attendanceQuery);
      const totalClasses = attendanceSnapshot.size;
      const presentClasses = attendanceSnapshot.docs.filter(doc => doc.data().status === 'present').length;
      const attendanceRate = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

      // Calculate exam progress
      const examsQuery = query(collection(db, "exams"));
      const examsSnapshot = await getDocs(examsQuery);
      const totalExams = examsSnapshot.size;

      let completedExams = 0;
      for (const examDoc of examsSnapshot.docs) {
        const attemptQuery = query(
          collection(db, "examAttempts"),
          where("examId", "==", examDoc.id),
          where("studentId", "==", studentId)
        );
        const attemptSnapshot = await getDocs(attemptQuery);
        if (!attemptSnapshot.empty) {
          completedExams++;
        }
      }

      setProgress({
        assignmentsCompleted: completedAssignments,
        totalAssignments,
        averageGrade: gradedCount > 0 ? Math.round(totalGrade / gradedCount) : 0,
        attendanceRate,
        examsCompleted: completedExams,
        totalExams
      });
    } catch (error) {
      console.error("Error calculating progress:", error);
    }
  };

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

export default StudentDashboard;
