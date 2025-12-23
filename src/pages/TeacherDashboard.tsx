import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Upload,
  FileText,
  Users,
  CheckCircle,
  Calendar,
  Megaphone,
  LogOut,
  Home,
  ChevronRight,
  Plus,
  Edit,
  Trash2,
  Eye,
  Download,
  Link as LinkIcon,
  Video,
  File,
  UserCheck,
  BarChart3,
  MessageSquare,
  X,
  Menu,
  PanelLeftOpen,
  PanelLeftClose
} from 'lucide-react';
import { db } from "../firebase.ts";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  limit
} from "firebase/firestore";
import { Course, Assignment, Submission, Announcement, Material, Attendance } from '../types/entities';
import { TeacherUser, StudentUser } from '../types/user';
import Loader from '../components/Loader';
import DashboardNav from '../components/DashboardNav';
import { useTabState } from '../hooks/useTabState';
import EmptyState from '../components/EmptyState';
import SkeletonLoader from '../components/SkeletonLoader';

type TabType = 'courses' | 'materials' | 'assignments' | 'grading' | 'attendance' | 'students' | 'announcements';

const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useTabState<TabType>({
    defaultTab: 'courses',
    localStorageKey: 'teacherActiveTab',
    queryParamKey: 'tab',
    validTabs: ['courses', 'materials', 'assignments', 'grading', 'attendance', 'students', 'announcements'],
  });
  const [teacher, setTeacher] = useState<TeacherUser | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useEffect(() => {
    // Check teacher authentication
    const isAuthenticated = localStorage.getItem('teacherAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/teacher/login');
      return;
    }

    const teacherData = JSON.parse(localStorage.getItem('teacherUser') || '{}');
    if (teacherData.role !== 'teacher') {
      navigate('/');
      return;
    }

    setTeacher(teacherData);
    loadTeacherData(teacherData.id);
  }, [navigate]);


  const loadTeacherData = async (teacherId: string) => {
    try {
      // Load assigned courses
      const coursesQuery = query(
        collection(db, "courses"),
        where("teacherId", "==", teacherId)
      );
      const coursesSnapshot = await getDocs(coursesQuery);
      const coursesData: Course[] = [];
      coursesSnapshot.forEach((doc) => {
        coursesData.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate()
        } as Course);
      });
      setCourses(coursesData);

      if (coursesData.length > 0) {
        setSelectedCourse(coursesData[0]);
      }
    } catch (error) {
      console.error("Error loading teacher data:", error);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('teacherAuthenticated');
    localStorage.removeItem('teacherUser');
    navigate('/');
  };

  if (loading) {
    return <Loader size="lg" message="Loading dashboard..." />;
  }

  const tabs = [
    { id: 'courses' as TabType, label: 'Courses', icon: BookOpen },
    { id: 'materials' as TabType, label: 'Materials', icon: Upload },
    { id: 'assignments' as TabType, label: 'Assignments', icon: FileText },
    { id: 'grading' as TabType, label: 'Grading', icon: CheckCircle },
    { id: 'attendance' as TabType, label: 'Attendance', icon: Calendar },
    { id: 'students' as TabType, label: 'Students', icon: Users },
    { id: 'announcements' as TabType, label: 'Announcements', icon: Megaphone },
  ];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-red-50 overflow-hidden">
      <div className="pointer-events-none absolute -top-16 -left-24 h-80 w-80 bg-orange-300/25 blur-3xl" />
      <div className="pointer-events-none absolute top-48 -right-24 h-72 w-72 bg-rose-300/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 left-12 h-64 w-64 bg-amber-300/20 blur-3xl" />
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-orange-50 to-red-50 shadow-xl border-b-2 border-orange-200">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row justify-between items-center py-6 px-4">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent">Teacher Dashboard</h1>
              {teacher && (
                <span className="text-gray-700 font-medium">Welcome, {teacher.name}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-700 hover:text-gray-900 bg-white/50 px-4 py-2 rounded-xl font-medium hover:bg-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <Home className="h-5 w-5" />
                Home
              </button>
              <button
                onClick={logout}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8 px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 relative">
          {/* Sidebar Navigation */}
          <DashboardNav
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            title="Navigation"
            theme={{
              primary: 'from-orange-500 to-red-500',
              secondary: 'from-orange-100 to-red-100',
              hover: 'from-orange-100 to-red-100',
              hoverSecondary: 'from-orange-50 to-red-50',
            }}
            localStorageKey="teacherActiveTab"
            queryParamKey="tab"
          >
            {/* Course Selector */}
            {courses.length > 0 && (
              <div className="bg-gradient-to-br from-white via-red-50 to-pink-50 rounded-2xl shadow-xl p-6 border border-red-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">Select Course</h3>
                <select
                  value={selectedCourse?.id || ''}
                  onChange={(e) => {
                    const course = courses.find(c => c.id === e.target.value);
                    setSelectedCourse(course || null);
                  }}
                  className="w-full border border-red-200 rounded-xl px-4 py-3 text-sm font-medium bg-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </DashboardNav>

          {/* Main Content */}
          <div className="flex-1">
            <div className="max-w-4xl mx-auto bg-gradient-to-br from-white via-gray-50 to-orange-50 rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 border border-orange-100 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm pb-20 sm:pb-24">
              {selectedCourse ? (
                <div>
                  <div className="mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent truncate" title={selectedCourse.name}>{selectedCourse.name}</h2>
                    <p className="text-gray-700 mt-1 sm:mt-2 text-sm sm:text-base font-medium line-clamp-2">{selectedCourse.description}</p>
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'courses' && <CoursesTab course={selectedCourse} />}
                  {activeTab === 'materials' && <MaterialsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
                  {activeTab === 'assignments' && <AssignmentsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
                  {activeTab === 'grading' && <GradingTab course={selectedCourse} />}
                  {activeTab === 'attendance' && <AttendanceTab course={selectedCourse} teacherId={teacher?.id || ''} />}
                  {activeTab === 'students' && <StudentsTab course={selectedCourse} />}
                  {activeTab === 'announcements' && <AnnouncementsTab course={selectedCourse} teacherId={teacher?.id || ''} />}
                </div>
              ) : (
                <div className="text-center py-16 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 rounded-2xl border-2 border-dashed border-orange-200">
                  <div className="animate-bounce">
                    <BookOpen className="h-20 w-20 text-orange-400 mx-auto mb-6" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">No courses assigned</h3>
                  <p className="text-gray-600 text-lg">You don't have any courses assigned yet. Contact admin for course assignments.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Tab Components will be implemented below
const CoursesTab: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Details</h3>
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

const MaterialsTab: React.FC<{ course: Course; teacherId: string }> = ({ course, teacherId }) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploading, setUploading] = useState(false);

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

  const handleUpload = async (materialData: Omit<Material, 'id' | 'uploadedAt'>) => {
    setUploading(true);
    try {
      await addDoc(collection(db, "materials"), {
        ...materialData,
        uploadedAt: new Date()
      });
      loadMaterials();
      setShowUploadForm(false);
    } catch (error) {
      console.error("Error uploading material:", error);
      alert("Error uploading material. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const deleteMaterial = async (materialId: string) => {
    if (window.confirm("Are you sure you want to delete this material?")) {
      try {
        await deleteDoc(doc(db, "materials", materialId));
        loadMaterials();
      } catch (error) {
        console.error("Error deleting material:", error);
        alert("Error deleting material. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Course Materials</h3>
        <button
          onClick={() => setShowUploadForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Upload Material
        </button>
      </div>

      {showUploadForm && (
        <MaterialUploadForm
          courseId={course.id}
          teacherId={teacherId}
          onUpload={handleUpload}
          onCancel={() => setShowUploadForm(false)}
          uploading={uploading}
        />
      )}

      <div className="space-y-4 sm:space-y-5 lg:space-y-6">
        {materials.map((material) => (
          <div key={material.id} className="bg-gradient-to-r from-white via-orange-50 to-red-50 border border-orange-100 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
                <div className={`p-2 sm:p-3 rounded-2xl flex-shrink-0 ${
                  material.type === 'video' ? 'bg-red-100 text-red-600' :
                  material.type === 'file' ? 'bg-blue-100 text-blue-600' :
                  material.type === 'link' ? 'bg-green-100 text-green-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  {material.type === 'video' && <Video className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'file' && <File className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'link' && <LinkIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'note' && <FileText className="h-5 w-5 sm:h-6 sm:w-6" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-gray-900 text-base sm:text-lg truncate" title={material.title}>{material.title}</h4>
                  {material.description && (
                    <p className="text-gray-700 text-xs sm:text-sm mt-1 sm:mt-2 leading-relaxed line-clamp-2">{material.description}</p>
                  )}
                  <p className="text-xs text-orange-600 font-medium mt-2 sm:mt-3 bg-orange-100 px-2 sm:px-3 py-1 rounded-full inline-block">
                    Uploaded {material.uploadedAt.toLocaleDateString()}
                  </p>
                  {material.fileName && (
                    <p className="text-xs text-gray-600 mt-2 bg-gray-100 px-2 py-1 rounded inline-block truncate max-w-full" title={material.fileName}>File: {material.fileName}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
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
                <button
                  onClick={() => deleteMaterial(material.id!)}
                  className="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {materials.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 rounded-2xl border-2 border-dashed border-orange-200">
            <div className="animate-pulse">
              <Upload className="h-16 w-16 text-orange-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">No materials uploaded yet</h4>
            <p className="text-gray-600 text-lg">Upload notes, videos, files, or links for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssignmentsTab: React.FC<{ course: Course; teacherId: string }> = ({ course, teacherId }) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadAssignments();
  }, [course.id]);

  const loadAssignments = async () => {
    try {
      const q = query(
        collection(db, "assignments"),
        where("courseId", "==", course.id),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const assignmentsData: Assignment[] = [];
      snapshot.forEach((doc) => {
        assignmentsData.push({
          id: doc.id,
          ...doc.data(),
          dueDate: doc.data().dueDate.toDate(),
          createdAt: doc.data().createdAt.toDate()
        } as Assignment);
      });
      setAssignments(assignmentsData);
    } catch (error) {
      console.error("Error loading assignments:", error);
    }
  };

  const handleCreateAssignment = async (assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'>) => {
    setCreating(true);
    try {
      await addDoc(collection(db, "assignments"), {
        ...assignmentData,
        createdBy: teacherId,
        createdAt: new Date()
      });
      loadAssignments();
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error creating assignment:", error);
      alert("Error creating assignment. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        await deleteDoc(doc(db, "assignments", assignmentId));
        loadAssignments();
      } catch (error) {
        console.error("Error deleting assignment:", error);
        alert("Error deleting assignment. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Assignments</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Assignment
        </button>
      </div>

      {showCreateForm && (
        <AssignmentForm
          courseId={course.id}
          onCreate={handleCreateAssignment}
          onCancel={() => setShowCreateForm(false)}
          creating={creating}
        />
      )}

      <div className="space-y-4">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium text-gray-900">{assignment.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{assignment.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Due: {assignment.dueDate.toLocaleDateString()} at {assignment.dueDate.toLocaleTimeString()}
                </p>
                <p className="text-xs text-gray-500">
                  Created: {assignment.createdAt.toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteAssignment(assignment.id!)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {assignments.length === 0 && (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-gray-500">No assignments created yet</h4>
            <p className="text-sm text-gray-400 mt-1">Create assignments for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

const GradingTab: React.FC<{ course: Course }> = ({ course }) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<(Submission & { studentName?: string })[]>([]);
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null);

  useEffect(() => {
    loadAssignments();
  }, [course.id]);

  useEffect(() => {
    if (selectedAssignment) {
      loadSubmissions(selectedAssignment.id!);
    }
  }, [selectedAssignment]);

  const loadAssignments = async () => {
    try {
      const q = query(
        collection(db, "assignments"),
        where("courseId", "==", course.id),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const assignmentsData: Assignment[] = [];
      snapshot.forEach((doc) => {
        assignmentsData.push({
          id: doc.id,
          ...doc.data(),
          dueDate: doc.data().dueDate.toDate(),
          createdAt: doc.data().createdAt.toDate()
        } as Assignment);
      });
      setAssignments(assignmentsData);
      if (assignmentsData.length > 0 && !selectedAssignment) {
        setSelectedAssignment(assignmentsData[0]);
      }
    } catch (error) {
      console.error("Error loading assignments:", error);
    }
  };

  const loadSubmissions = async (assignmentId: string) => {
    try {
      const q = query(
        collection(db, "submissions"),
        where("assignmentId", "==", assignmentId)
      );
      const snapshot = await getDocs(q);
      const submissionsData: (Submission & { studentName?: string })[] = [];

      for (const doc of snapshot.docs) {
        const submissionData = doc.data();
        // Get student name
        let studentName = 'Unknown Student';
        try {
          const studentDoc = await getDocs(query(collection(db, "users"), where("id", "==", submissionData.studentId)));
          if (!studentDoc.empty) {
            studentName = studentDoc.docs[0].data().name;
          }
        } catch (error) {
          console.error("Error fetching student name:", error);
        }

        submissionsData.push({
          id: doc.id,
          ...submissionData,
          submittedAt: submissionData.submittedAt.toDate(),
          studentName
        } as Submission & { studentName?: string });
      }

      setSubmissions(submissionsData);
    } catch (error) {
      console.error("Error loading submissions:", error);
    }
  };

  const handleGradeSubmission = async (submissionId: string, grade: number, feedback: string) => {
    try {
      await updateDoc(doc(db, "submissions", submissionId), {
        grade,
        feedback
      });
      // Reload submissions
      if (selectedAssignment) {
        loadSubmissions(selectedAssignment.id!);
      }
      setGradingSubmission(null);
    } catch (error) {
      console.error("Error grading submission:", error);
      alert("Error saving grade. Please try again.");
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Submissions</h3>

      {assignments.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Assignment</label>
          <select
            value={selectedAssignment?.id || ''}
            onChange={(e) => {
              const assignment = assignments.find(a => a.id === e.target.value);
              setSelectedAssignment(assignment || null);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {assignments.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title} (Due: {assignment.dueDate.toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedAssignment && (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <div key={submission.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-medium text-gray-900">{submission.studentName}</h4>
                  <p className="text-sm text-gray-600">
                    Submitted: {submission.submittedAt.toLocaleDateString()} at {submission.submittedAt.toLocaleTimeString()}
                  </p>
                  {submission.grade !== undefined && (
                    <p className="text-sm text-green-600 mt-1">Grade: {submission.grade}/100</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setGradingSubmission(submission.id!)}
                    className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-indigo-700"
                  >
                    {submission.grade !== undefined ? 'Update Grade' : 'Grade'}
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Submission:</h5>
                <p className="text-gray-900">{submission.content}</p>
              </div>

              {submission.feedback && (
                <div className="bg-blue-50 rounded-lg p-3 mt-3">
                  <h5 className="text-sm font-medium text-blue-700 mb-2">Feedback:</h5>
                  <p className="text-blue-900">{submission.feedback}</p>
                </div>
              )}

              {gradingSubmission === submission.id && (
                <GradeForm
                  submission={submission}
                  onGrade={handleGradeSubmission}
                  onCancel={() => setGradingSubmission(null)}
                />
              )}
            </div>
          ))}

          {submissions.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-gray-500">No submissions yet</h4>
              <p className="text-sm text-gray-400 mt-1">Students haven't submitted this assignment yet</p>
            </div>
          )}
        </div>
      )}

      {assignments.length === 0 && (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-gray-500">No assignments available</h4>
          <p className="text-sm text-gray-400 mt-1">Create assignments first to grade submissions</p>
        </div>
      )}
    </div>
  );
};

const AttendanceTab: React.FC<{ course: Course; teacherId: string }> = ({ course, teacherId }) => {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<{ [studentId: string]: Attendance }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadStudents();
  }, [course.studentIds]);

  useEffect(() => {
    if (selectedDate) {
      loadAttendanceForDate();
    }
  }, [selectedDate, students]);

  const loadStudents = async () => {
    try {
      if (course.studentIds.length === 0) return;

      const studentsData: StudentUser[] = [];
      for (const studentId of course.studentIds) {
        const studentDoc = await getDocs(query(collection(db, "users"), where("id", "==", studentId)));
        if (!studentDoc.empty) {
          const studentData = studentDoc.docs[0].data();
          studentsData.push({
            id: studentDoc.docs[0].id,
            ...studentData,
            createdAt: studentData.createdAt.toDate()
          } as StudentUser);
        }
      }
      setStudents(studentsData);
    } catch (error) {
      console.error("Error loading students:", error);
    }
  };

  const loadAttendanceForDate = async () => {
    try {
      const date = new Date(selectedDate);
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, "attendance"),
        where("courseId", "==", course.id),
        where("date", ">=", startOfDay),
        where("date", "<=", endOfDay)
      );

      const snapshot = await getDocs(q);
      const records: { [studentId: string]: Attendance } = {};

      snapshot.forEach((doc) => {
        const data = doc.data();
        records[data.studentId] = {
          id: doc.id,
          ...data,
          date: data.date.toDate(),
          markedAt: data.markedAt.toDate()
        } as Attendance;
      });

      setAttendanceRecords(records);
    } catch (error) {
      console.error("Error loading attendance:", error);
    }
  };

  const markAttendance = async (studentId: string, status: Attendance['status']) => {
    try {
      const existingRecord = attendanceRecords[studentId];

      if (existingRecord) {
        // Update existing
        await updateDoc(doc(db, "attendance", existingRecord.id!), {
          status,
          markedAt: new Date()
        });
      } else {
        // Create new
        await addDoc(collection(db, "attendance"), {
          courseId: course.id,
          studentId,
          date: new Date(selectedDate),
          status,
          markedBy: teacherId,
          markedAt: new Date()
        });
      }

      loadAttendanceForDate();
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert("Error marking attendance. Please try again.");
    }
  };

  const saveAllAttendance = async () => {
    setSaving(true);
    try {
      // This would save all attendance records at once
      // For now, just reload
      loadAttendanceForDate();
    } catch (error) {
      console.error("Error saving attendance:", error);
      alert("Error saving attendance. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Mark Attendance</h3>
        <button
          onClick={saveAllAttendance}
          disabled={saving}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save All'}
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
          max={new Date().toISOString().split('T')[0]}
        />
      </div>

      <div className="space-y-4">
        {students.map((student) => {
          const record = attendanceRecords[student.id];
          return (
            <div key={student.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{student.name}</h4>
                  <p className="text-sm text-gray-600">{student.email}</p>
                  {record && (
                    <p className="text-xs text-gray-500 mt-1">
                      Marked: {record.markedAt.toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {(['present', 'absent', 'late'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => markAttendance(student.id, status)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium capitalize ${
                        record?.status === status
                          ? status === 'present'
                            ? 'bg-green-100 text-green-800'
                            : status === 'absent'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {students.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-red-50 via-pink-50 to-purple-50 rounded-2xl border-2 border-dashed border-red-200">
            <div className="animate-pulse">
              <Users className="h-16 w-16 text-red-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">No students enrolled</h4>
            <p className="text-gray-600 text-lg">Students will appear here once enrolled in this course</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StudentsTab: React.FC<{ course: Course }> = ({ course }) => {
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

const AnnouncementsTab: React.FC<{ course: Course; teacherId: string }> = ({ course, teacherId }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [posting, setPosting] = useState(false);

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

  const handleCreateAnnouncement = async (announcementData: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => {
    setPosting(true);
    try {
      await addDoc(collection(db, "announcements"), {
        ...announcementData,
        createdBy: teacherId,
        createdAt: new Date()
      });
      loadAnnouncements();
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error creating announcement:", error);
      alert("Error posting announcement. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const deleteAnnouncement = async (announcementId: string) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        await deleteDoc(doc(db, "announcements", announcementId));
        loadAnnouncements();
      } catch (error) {
        console.error("Error deleting announcement:", error);
        alert("Error deleting announcement. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Course Announcements</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Post Announcement
        </button>
      </div>

      {showCreateForm && (
        <AnnouncementForm
          courseId={course.id}
          onCreate={handleCreateAnnouncement}
          onCancel={() => setShowCreateForm(false)}
          posting={posting}
        />
      )}

      <div className="space-y-4">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{announcement.title}</h4>
                <p className="text-gray-600 text-sm mt-1 whitespace-pre-wrap">{announcement.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Posted {announcement.createdAt.toLocaleDateString()} at {announcement.createdAt.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteAnnouncement(announcement.id!)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {announcements.length === 0 && (
          <div className="text-center py-8">
            <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-gray-500">No announcements yet</h4>
            <p className="text-sm text-gray-400 mt-1">Post important updates for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssignmentForm: React.FC<{
  courseId: string;
  onCreate: (assignment: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'>) => void;
  onCancel: () => void;
  creating: boolean;
}> = ({ courseId, onCreate, onCancel, creating }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.dueDate) return;

    const assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'> = {
      courseId,
      title: formData.title,
      description: formData.description,
      dueDate: new Date(formData.dueDate)
    };

    onCreate(assignmentData);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Create Assignment</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Due Date & Time</label>
          <input
            type="datetime-local"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            min={new Date().toISOString().slice(0, 16)}
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={creating || !formData.title.trim() || !formData.dueDate}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Assignment'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

const GradeForm: React.FC<{
  submission: Submission & { studentName?: string };
  onGrade: (submissionId: string, grade: number, feedback: string) => void;
  onCancel: () => void;
}> = ({ submission, onGrade, onCancel }) => {
  const [grade, setGrade] = useState(submission.grade || 0);
  const [feedback, setFeedback] = useState(submission.feedback || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (grade < 0 || grade > 100) {
      alert("Grade must be between 0 and 100");
      return;
    }
    onGrade(submission.id!, grade, feedback);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mt-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Grade Submission</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Grade (0-100)</label>
          <input
            type="number"
            value={grade}
            onChange={(e) => setGrade(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            min="0"
            max="100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Feedback</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24"
            placeholder="Provide constructive feedback..."
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700"
          >
            Save Grade
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

const AnnouncementForm: React.FC<{
  courseId: string;
  onCreate: (announcement: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => void;
  onCancel: () => void;
  posting: boolean;
}> = ({ courseId, onCreate, onCancel, posting }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    const announcementData: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'> = {
      title: formData.title,
      content: formData.content,
      courseId
    };

    onCreate(announcementData);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Post Announcement</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Announcement title..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32"
            placeholder="Write your announcement here..."
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={posting || !formData.title.trim() || !formData.content.trim()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {posting ? 'Posting...' : 'Post Announcement'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

const MaterialUploadForm: React.FC<{
  courseId: string;
  teacherId: string;
  onUpload: (material: Omit<Material, 'id' | 'uploadedAt'>) => void;
  onCancel: () => void;
  uploading: boolean;
}> = ({ courseId, teacherId, onUpload, onCancel, uploading }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'note' as Material['type'],
    url: '',
    fileName: '',
    fileSize: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const materialData: Omit<Material, 'id' | 'uploadedAt'> = {
      courseId,
      title: formData.title,
      description: formData.description || undefined,
      type: formData.type,
      uploadedBy: teacherId,
      ...(formData.type === 'link' || formData.type === 'video' ? { url: formData.url } : {}),
      ...(formData.type === 'file' ? { fileName: formData.fileName, fileSize: formData.fileSize } : {})
    };

    onUpload(materialData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({
        ...formData,
        fileName: file.name,
        fileSize: file.size
      });
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Upload Material</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as Material['type'] })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="note">Note/Text</option>
            <option value="video">Video</option>
            <option value="file">File</option>
            <option value="link">Link</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
          />
        </div>

        {(formData.type === 'video' || formData.type === 'link') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {formData.type === 'video' ? 'Video URL' : 'Link URL'}
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder={formData.type === 'video' ? 'https://youtube.com/watch?v=...' : 'https://example.com'}
              required
            />
          </div>
        )}

        {formData.type === 'file' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
              required
            />
            {formData.fileName && (
              <p className="text-sm text-gray-600 mt-1">Selected: {formData.fileName}</p>
            )}
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={uploading || !formData.title.trim()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherDashboard;