import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { Course, Material, Assignment, Submission, Announcement, Attendance, Exam, ExamAttempt } from '../types/entities';
import { StudentUser } from '../types/user';

interface StudentDataState {
  student: StudentUser | null;
  courses: Course[];
  attendance: Attendance[];
  materials: Material[];
  assignments: Assignment[];
  submissions: Submission[];
  announcements: Announcement[];
  exams: Exam[];
  examAttempts: ExamAttempt[];
  loading: boolean;
  error: string | null;
}

interface StudentDataActions {
  refetch: () => Promise<void>;
  refetchCourses: () => Promise<void>;
  refetchAttendance: (courseId: string) => Promise<void>;
  refetchMaterials: (courseId: string) => Promise<void>;
  refetchAssignments: (courseId: string) => Promise<void>;
  refetchSubmissions: (courseId: string) => Promise<void>;
  refetchAnnouncements: (courseId: string) => Promise<void>;
  refetchExams: (courseId: string) => Promise<void>;
  refetchExamAttempts: (examId: string) => Promise<void>;
}

export const useStudentData = (): StudentDataState & StudentDataActions => {
  const navigate = useNavigate();
  const [state, setState] = useState<StudentDataState>({
    student: null,
    courses: [],
    attendance: [],
    materials: [],
    assignments: [],
    submissions: [],
    announcements: [],
    exams: [],
    examAttempts: [],
    loading: true,
    error: null
  });

  // Cache for storing fetched data
  const cache = useRef(new Map<string, any>());

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error, loading: false }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  }, []);

  // Authentication check
  const checkAuthentication = useCallback(() => {
    try {
      const isAuthenticated = localStorage.getItem('studentAuthenticated') === 'true';
      
      if (!isAuthenticated) {
        navigate('/student/login');
        return false;
      }

      const studentDataStr = localStorage.getItem('studentUser');
      
      if (!studentDataStr) {
        navigate('/student/login');
        return false;
      }

      const studentData = JSON.parse(studentDataStr);
      
      if (studentData.role !== 'student') {
        navigate('/');
        return false;
      }

      setState(prev => ({ ...prev, student: studentData }));
      return studentData;
    } catch (error) {
      console.error('Error in authentication check:', error);
      navigate('/student/login');
      return false;
    }
  }, [navigate]);

  // Load enrolled courses
  const loadCourses = useCallback(async (studentId: string) => {
    try {
      const cacheKey = `courses_${studentId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, courses: cache.current.get(cacheKey) }));
        return;
      }

      const coursesQuery = query(collection(db, "courses"));
      const coursesSnapshot = await getDocs(coursesQuery);
      const enrolledCourses: Course[] = [];
      
      coursesSnapshot.forEach((doc) => {
        const courseData = doc.data();
        // Check if student is enrolled in this course
        if (courseData.studentIds && courseData.studentIds.includes(studentId)) {
          enrolledCourses.push({
            id: doc.id,
            ...courseData,
            createdAt: courseData.createdAt && typeof courseData.createdAt.toDate === 'function' ? courseData.createdAt.toDate() : (courseData.createdAt ? new Date(courseData.createdAt) : new Date())
          } as Course);
        }
      });
      
      cache.current.set(cacheKey, enrolledCourses);
      setState(prev => ({ ...prev, courses: enrolledCourses }));
    } catch (error) {
      console.error("Error loading courses:", error);
      setError("Failed to load enrolled courses");
    }
  }, [setError]);

  // Load attendance records for a student in a course
  const loadAttendance = useCallback(async (courseId: string, studentId?: string) => {
    try {
      const currentStudentId = studentId || state.student?.id;
      if (!currentStudentId) return;
      
      const cacheKey = `attendance_${courseId}_${currentStudentId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, attendance: cache.current.get(cacheKey) }));
        return;
      }

      const attendanceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId),
        where("studentId", "==", currentStudentId)
      );
      
      const attendanceSnapshot = await getDocs(attendanceQuery);
      const attendanceData: Attendance[] = [];
      
      attendanceSnapshot.forEach((doc) => {
        const attendanceRecord = {
          id: doc.id,
          ...doc.data(),
          date: doc.data().date && typeof doc.data().date.toDate === 'function' ? doc.data().date.toDate() : new Date(doc.data().date),
          markedAt: doc.data().markedAt && typeof doc.data().markedAt.toDate === 'function' ? doc.data().markedAt.toDate() : new Date(doc.data().markedAt)
        } as Attendance;
        attendanceData.push(attendanceRecord);
      });
      
      // Sort by date client-side to avoid index requirement
      attendanceData.sort((a, b) => b.date.getTime() - a.date.getTime());
      
      cache.current.set(cacheKey, attendanceData);
      setState(prev => ({ ...prev, attendance: attendanceData }));
    } catch (error) {
      console.error("Error loading attendance:", error);
      setError("Failed to load attendance records");
    }
  }, [setError]);

  // Load materials for a course
  const loadMaterials = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `materials_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, materials: cache.current.get(cacheKey) }));
        return;
      }

      const materialsQuery = query(
        collection(db, "materials"),
        where("courseId", "==", courseId)
      );
      
      const materialsSnapshot = await getDocs(materialsQuery);
      const materialsData: Material[] = [];
      
      materialsSnapshot.forEach((doc) => {
        const material = {
          id: doc.id,
          ...doc.data(),
          uploadedAt: doc.data().uploadedAt && typeof doc.data().uploadedAt.toDate === 'function' ? doc.data().uploadedAt.toDate() : new Date(doc.data().uploadedAt)
        } as Material;
        materialsData.push(material);
      });
      
      // Sort by uploadedAt client-side to avoid index requirement
      materialsData.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
      
      cache.current.set(cacheKey, materialsData);
      setState(prev => ({ ...prev, materials: materialsData }));
    } catch (error) {
      console.error("Error loading materials:", error);
      setError("Failed to load materials");
    }
  }, [setError]);

  // Load assignments for a course
  const loadAssignments = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `assignments_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, assignments: cache.current.get(cacheKey) }));
        return;
      }

      const assignmentsQuery = query(
        collection(db, "assignments"),
        where("courseId", "==", courseId)
      );
      
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      const assignmentsData: Assignment[] = [];
      
      assignmentsSnapshot.forEach((doc) => {
        const assignment = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt),
          dueDate: doc.data().dueDate && typeof doc.data().dueDate.toDate === 'function' ? doc.data().dueDate.toDate() : new Date(doc.data().dueDate)
        } as Assignment;
        assignmentsData.push(assignment);
      });
      
      cache.current.set(cacheKey, assignmentsData);
      setState(prev => ({ ...prev, assignments: assignmentsData }));
    } catch (error) {
      console.error("Error loading assignments:", error);
      setError("Failed to load assignments");
    }
  }, [setError]);

  // Load submissions for a student in a course
  const loadSubmissions = useCallback(async (courseId: string, studentId?: string) => {
    try {
      const currentStudentId = studentId || state.student?.id;
      if (!currentStudentId) return;
      
      const cacheKey = `submissions_${courseId}_${currentStudentId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, submissions: cache.current.get(cacheKey) }));
        return;
      }

      // First get all assignments for this course
      const assignmentsQuery = query(
        collection(db, "assignments"),
        where("courseId", "==", courseId)
      );
      
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      const assignmentIds: string[] = [];
      
      assignmentsSnapshot.forEach((doc) => {
        assignmentIds.push(doc.id);
      });

      if (assignmentIds.length === 0) {
        setState(prev => ({ ...prev, submissions: [] }));
        return;
      }

      // Load this student's submissions for these assignments
      const submissionsQuery = query(
        collection(db, "submissions"),
        where("assignmentId", "in", assignmentIds),
        where("studentId", "==", currentStudentId)
      );
      
      const submissionsSnapshot = await getDocs(submissionsQuery);
      const submissionsData: Submission[] = [];
      
      submissionsSnapshot.forEach((doc) => {
        const submission = {
          id: doc.id,
          ...doc.data(),
          submittedAt: doc.data().submittedAt && typeof doc.data().submittedAt.toDate === 'function' ? doc.data().submittedAt.toDate() : new Date(doc.data().submittedAt)
        } as Submission;
        submissionsData.push(submission);
      });
      
      cache.current.set(cacheKey, submissionsData);
      setState(prev => ({ ...prev, submissions: submissionsData }));
    } catch (error) {
      console.error("Error loading submissions:", error);
      setError("Failed to load submissions");
    }
  }, [setError]);

  // Load announcements for a course
  const loadAnnouncements = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `announcements_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, announcements: cache.current.get(cacheKey) }));
        return;
      }

      // Load course-specific announcements
      const courseAnnouncementsQuery = query(
        collection(db, "announcements"),
        where("courseId", "==", courseId)
      );
      
      const courseAnnouncementsSnapshot = await getDocs(courseAnnouncementsQuery);
      const announcementsData: Announcement[] = [];
      
      courseAnnouncementsSnapshot.forEach((doc) => {
        const announcement = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt)
        } as Announcement;
        announcementsData.push(announcement);
      });

      // Also load general announcements (no courseId)
      const generalAnnouncementsQuery = query(
        collection(db, "announcements"),
        where("courseId", "==", "")
      );
      
      const generalAnnouncementsSnapshot = await getDocs(generalAnnouncementsQuery);
      generalAnnouncementsSnapshot.forEach((doc) => {
        const announcement = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt)
        } as Announcement;
        announcementsData.push(announcement);
      });
      
      cache.current.set(cacheKey, announcementsData);
      setState(prev => ({ ...prev, announcements: announcementsData }));
    } catch (error) {
      console.error("Error loading announcements:", error);
      setError("Failed to load announcements");
    }
  }, [setError]);

  // Load exams for a course
  const loadExams = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `exams_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, exams: cache.current.get(cacheKey) }));
        return;
      }

      const examsQuery = query(
        collection(db, "exams"),
        where("courseId", "==", courseId)
      );
      
      const examsSnapshot = await getDocs(examsQuery);
      const examsData: Exam[] = [];
      
      examsSnapshot.forEach((doc) => {
        const exam = {
          id: doc.id,
          ...doc.data(),
          startTime: doc.data().startTime && typeof doc.data().startTime.toDate === 'function' ? doc.data().startTime.toDate() : new Date(doc.data().startTime),
          endTime: doc.data().endTime && typeof doc.data().endTime.toDate === 'function' ? doc.data().endTime.toDate() : new Date(doc.data().endTime),
          lastModified: doc.data().lastModified && typeof doc.data().lastModified.toDate === 'function' ? doc.data().lastModified.toDate() : undefined
        } as Exam;
        examsData.push(exam);
      });
      
      cache.current.set(cacheKey, examsData);
      setState(prev => ({ ...prev, exams: examsData }));
    } catch (error) {
      console.error("Error loading exams:", error);
      setError("Failed to load exams");
    }
  }, [setError]);

  // Load exam attempts for a student
  const loadExamAttempts = useCallback(async (examId: string, studentId?: string) => {
    try {
      const currentStudentId = studentId || state.student?.id;
      if (!currentStudentId) return;
      
      const cacheKey = `examAttempts_${examId}_${currentStudentId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, examAttempts: cache.current.get(cacheKey) }));
        return;
      }

      const examAttemptsQuery = query(
        collection(db, "examAttempts"),
        where("examId", "==", examId),
        where("studentId", "==", currentStudentId)
      );
      
      const examAttemptsSnapshot = await getDocs(examAttemptsQuery);
      const examAttemptsData: ExamAttempt[] = [];
      
      examAttemptsSnapshot.forEach((doc) => {
        const examAttempt = {
          id: doc.id,
          ...doc.data(),
          startedAt: doc.data().startedAt && typeof doc.data().startedAt.toDate === 'function' ? doc.data().startedAt.toDate() : new Date(doc.data().startedAt),
          submittedAt: doc.data().submittedAt && typeof doc.data().submittedAt.toDate === 'function' ? doc.data().submittedAt.toDate() : new Date(doc.data().submittedAt)
        } as ExamAttempt;
        examAttemptsData.push(examAttempt);
      });
      
      cache.current.set(cacheKey, examAttemptsData);
      setState(prev => ({ ...prev, examAttempts: examAttemptsData }));
    } catch (error) {
      console.error("Error loading exam attempts:", error);
      setError("Failed to load exam attempts");
    }
  }, [setError]);

  // Main data loading function
  const loadStudentData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    const student = checkAuthentication();
    if (!student) {
      setLoading(false);
      return;
    }

    try {
      await loadCourses(student.id);
    } catch (error) {
      console.error("Error loading student data:", error);
      setError("Failed to load student data");
    } finally {
      setLoading(false);
    }
  }, [checkAuthentication, loadCourses, setLoading, setError]);

  // Refetch functions
  const refetch = useCallback(async () => {
    cache.current.clear(); // Clear cache on refetch
    await loadStudentData();
  }, [loadStudentData]);

  const refetchCourses = useCallback(async () => {
    const student = state.student;
    if (!student) return;
    cache.current.delete(`courses_${student.id}`);
    await loadCourses(student.id);
  }, [loadCourses]);

  const refetchAttendance = useCallback(async (courseId: string) => {
    const student = state.student;
    if (!student) return;
    cache.current.delete(`attendance_${courseId}_${student.id}`);
    await loadAttendance(courseId, student.id);
  }, [loadAttendance]);

  const refetchMaterials = useCallback(async (courseId: string) => {
    cache.current.delete(`materials_${courseId}`);
    await loadMaterials(courseId);
  }, [loadMaterials]);

  const refetchAssignments = useCallback(async (courseId: string) => {
    cache.current.delete(`assignments_${courseId}`);
    await loadAssignments(courseId);
  }, [loadAssignments]);

  const refetchSubmissions = useCallback(async (courseId: string) => {
    const student = state.student;
    if (!student) return;
    cache.current.delete(`submissions_${courseId}_${student.id}`);
    await loadSubmissions(courseId, student.id);
  }, [loadSubmissions]);

  const refetchAnnouncements = useCallback(async (courseId: string) => {
    cache.current.delete(`announcements_${courseId}`);
    await loadAnnouncements(courseId);
  }, [loadAnnouncements]);

  const refetchExams = useCallback(async (courseId: string) => {
    cache.current.delete(`exams_${courseId}`);
    await loadExams(courseId);
  }, [loadExams]);

  const refetchExamAttempts = useCallback(async (examId: string) => {
    const student = state.student;
    if (!student) return;
    cache.current.delete(`examAttempts_${examId}_${student.id}`);
    await loadExamAttempts(examId, student.id);
  }, [loadExamAttempts]);

  // Initial load
  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  return {
    ...state,
    refetch,
    refetchCourses,
    refetchAttendance,
    refetchMaterials,
    refetchAssignments,
    refetchSubmissions,
    refetchAnnouncements,
    refetchExams,
    refetchExamAttempts
  };
};
