import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import { Course, Material, Assignment, Submission, Attendance, Announcement } from '../types/entities';
import { TeacherUser } from '../types/user';

interface TeacherDataState {
  teacher: TeacherUser | null;
  courses: Course[];
  students: any[];
  attendance: Attendance[];
  materials: Material[];
  assignments: Assignment[];
  submissions: Submission[];
  announcements: Announcement[];
  loading: boolean;
  error: string | null;
}

interface TeacherDataActions {
  refetch: () => Promise<void>;
  refetchCourses: () => Promise<void>;
  refetchStudents: (courseId: string) => Promise<void>;
  refetchAttendance: (courseId: string) => Promise<void>;
  refetchMaterials: (courseId: string) => Promise<void>;
  refetchAssignments: (courseId: string) => Promise<void>;
  refetchSubmissions: (courseId: string) => Promise<void>;
  refetchAnnouncements: (courseId: string) => Promise<void>;
}

export const useTeacherData = (): TeacherDataState & TeacherDataActions => {
  const navigate = useNavigate();
  const [state, setState] = useState<TeacherDataState>({
    teacher: null,
    courses: [],
    students: [],
    attendance: [],
    materials: [],
    assignments: [],
    submissions: [],
    announcements: [],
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
      const isAuthenticated = localStorage.getItem('teacherAuthenticated') === 'true';
      
      if (!isAuthenticated) {
        navigate('/teacher/login');
        return false;
      }

      const teacherDataStr = localStorage.getItem('teacherUser');
      
      if (!teacherDataStr) {
        navigate('/teacher/login');
        return false;
      }

      const teacherData = JSON.parse(teacherDataStr);
      
      if (teacherData.role !== 'teacher') {
        navigate('/');
        return false;
      }

      setState(prev => ({ ...prev, teacher: teacherData }));
      return teacherData;
    } catch (error) {
      console.error('Error in authentication check:', error);
      navigate('/teacher/login');
      return false;
    }
  }, [navigate]);

  // Load teacher courses
  const loadCourses = useCallback(async (teacherId: string) => {
    try {
      const cacheKey = `courses_${teacherId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, courses: cache.current.get(cacheKey) }));
        return;
      }

      const coursesQuery = query(
        collection(db, "courses"),
        where("teacherId", "==", teacherId)
      );
      
      const coursesSnapshot = await getDocs(coursesQuery);
      const coursesData: Course[] = [];
      
      coursesSnapshot.forEach((doc) => {
        const courseData = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt)
        } as Course;
        coursesData.push(courseData);
      });
      
      // Sort by createdAt client-side to avoid index requirement
      coursesData.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      cache.current.set(cacheKey, coursesData);
      setState(prev => ({ ...prev, courses: coursesData }));
    } catch (error) {
      console.error("Error loading courses:", error);
      setError("Failed to load courses");
    }
  }, [setError]);

  // Load students for a course
  const loadStudents = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `students_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, students: cache.current.get(cacheKey) }));
        return;
      }

      // Get course details to find student IDs
      const courseDoc = await getDoc(doc(db, "courses", courseId));
      if (!courseDoc.exists()) {
        setError("Course not found");
        return;
      }

      const courseData = courseDoc.data();
      const studentIds = courseData.studentIds || [];

      if (studentIds.length === 0) {
        setState(prev => ({ ...prev, students: [] }));
        return;
      }

      // Load student details
      const studentsQuery = query(
        collection(db, "users"),
        where("role", "==", "student")
      );
      
      const studentsSnapshot = await getDocs(studentsQuery);
      const studentsData: any[] = [];
      
      studentsSnapshot.forEach((doc) => {
        const studentData = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt)
        };
        
        // Only include students enrolled in this course
        if (studentIds.includes(doc.id)) {
          studentsData.push(studentData);
        }
      });
      
      cache.current.set(cacheKey, studentsData);
      setState(prev => ({ ...prev, students: studentsData }));
    } catch (error) {
      console.error("Error loading students:", error);
      setError("Failed to load students");
    }
  }, [setError]);

  // Load attendance for a course
  const loadAttendance = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `attendance_${courseId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, attendance: cache.current.get(cacheKey) }));
        return;
      }

      const attendanceQuery = query(
        collection(db, "attendance"),
        where("courseId", "==", courseId)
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
          dueDate: doc.data().dueDate && typeof doc.data().dueDate.toDate === 'function' ? doc.data().dueDate.toDate() : null
        } as Assignment;
        assignmentsData.push(assignment);
      });
      
      // Sort by createdAt client-side to avoid index requirement
      assignmentsData.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      cache.current.set(cacheKey, assignmentsData);
      setState(prev => ({ ...prev, assignments: assignmentsData }));
    } catch (error) {
      console.error("Error loading assignments:", error);
      setError("Failed to load assignments");
    }
  }, [setError]);

  // Load submissions for a course
  const loadSubmissions = useCallback(async (courseId: string) => {
    try {
      const cacheKey = `submissions_${courseId}`;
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

      // Load submissions for these assignments
      const submissionsQuery = query(
        collection(db, "submissions"),
        where("assignmentId", "in", assignmentIds)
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
      
      // Sort by submittedAt client-side to avoid index requirement
      submissionsData.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
      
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

      const announcementsQuery = query(
        collection(db, "announcements"),
        where("courseId", "==", courseId)
      );
      
      const announcementsSnapshot = await getDocs(announcementsQuery);
      const announcementsData: Announcement[] = [];
      
      announcementsSnapshot.forEach((doc) => {
        const announcement = {
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt && typeof doc.data().createdAt.toDate === 'function' ? doc.data().createdAt.toDate() : new Date(doc.data().createdAt)
        } as Announcement;
        announcementsData.push(announcement);
      });
      
      // Sort by createdAt client-side to avoid index requirement
      announcementsData.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      cache.current.set(cacheKey, announcementsData);
      setState(prev => ({ ...prev, announcements: announcementsData }));
    } catch (error) {
      console.error("Error loading announcements:", error);
      setError("Failed to load announcements");
    }
  }, [setError]);

  // Main data loading function
  const loadTeacherData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    const teacher = checkAuthentication();
    if (!teacher) {
      setLoading(false);
      return;
    }

    try {
      await loadCourses(teacher.id);
    } catch (error) {
      console.error("Error loading teacher data:", error);
      setError("Failed to load teacher data");
    } finally {
      setLoading(false);
    }
  }, [checkAuthentication, loadCourses, setLoading, setError]);

  // Refetch functions
  const refetch = useCallback(async () => {
    cache.current.clear(); // Clear cache on refetch
    await loadTeacherData();
  }, [loadTeacherData]);

  const refetchCourses = useCallback(async () => {
    if (!state.teacher) return;
    cache.current.delete(`courses_${state.teacher.id}`);
    await loadCourses(state.teacher.id);
  }, [state.teacher, loadCourses]);

  const refetchStudents = useCallback(async (courseId: string) => {
    cache.current.delete(`students_${courseId}`);
    await loadStudents(courseId);
  }, [loadStudents]);

  const refetchAttendance = useCallback(async (courseId: string) => {
    cache.current.delete(`attendance_${courseId}`);
    await loadAttendance(courseId);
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
    cache.current.delete(`submissions_${courseId}`);
    await loadSubmissions(courseId);
  }, [loadSubmissions]);

  const refetchAnnouncements = useCallback(async (courseId: string) => {
    cache.current.delete(`announcements_${courseId}`);
    await loadAnnouncements(courseId);
  }, [loadAnnouncements]);

  // Initial load
  useEffect(() => {
    loadTeacherData();
  }, [loadTeacherData]);

  return {
    ...state,
    refetch,
    refetchCourses,
    refetchStudents,
    refetchAttendance,
    refetchMaterials,
    refetchAssignments,
    refetchSubmissions,
    refetchAnnouncements
  };
};
