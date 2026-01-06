import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { Department, Batch, Course, Exam, ExamAttempt, Assignment, Submission, Attendance, Material, Announcement } from '../types/entities';
import { UserType, AdminUser } from '../types/user';
import * as XLSX from 'xlsx';
import { safeTimestampToDate, safeTimestampToDateOrNull, handleFirebaseError } from '../utils/firebaseErrorHandling';

interface AdminDataState {
  admin: AdminUser | null;
  users: UserType[];
  departments: Department[];
  batches: Batch[];
  courses: Course[];
  exams: Exam[];
  examAttempts: ExamAttempt[];
  assignments: Assignment[];
  submissions: Submission[];
  attendance: Attendance[];
  materials: Material[];
  announcements: Announcement[];
  loading: boolean;
  error: string | null;
}

interface AdminStatistics {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
  totalDepartments: number;
  totalBatches: number;
  totalCourses: number;
  totalExams: number;
  totalAssignments: number;
  totalSubmissions: number;
  averageGrade: number;
  attendanceRate: number;
}

interface AdminDataActions {
  refetch: () => Promise<void>;
  refetchUsers: () => Promise<void>;
  refetchDepartments: () => Promise<void>;
  refetchBatches: () => Promise<void>;
  refetchCourses: () => Promise<void>;
  refetchExams: () => Promise<void>;
  refetchExamAttempts: (examId: string) => Promise<void>;
  getStatistics: () => AdminStatistics;
  exportUsers: (format: 'csv' | 'excel') => void;
  exportCourses: (format: 'csv' | 'excel') => void;
  exportExams: (format: 'csv' | 'excel') => void;
  createUser: (user: Omit<UserType, 'id' | 'createdAt'>) => Promise<void>;
  updateUser: (user: UserType) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  createDepartment: (department: Omit<Department, 'id' | 'createdAt'>) => Promise<void>;
  updateDepartment: (department: Department) => Promise<void>;
  deleteDepartment: (departmentId: string) => Promise<void>;
  createBatch: (batch: Omit<Batch, 'id' | 'createdAt'>) => Promise<void>;
  updateBatch: (batch: Batch) => Promise<void>;
  deleteBatch: (batchId: string) => Promise<void>;
  createCourse: (course: Omit<Course, 'id' | 'createdAt'>) => Promise<void>;
  updateCourse: (course: Course) => Promise<void>;
  deleteCourse: (courseId: string) => Promise<void>;
  createExam: (exam: Omit<Exam, 'id'>) => Promise<void>;
  updateExam: (exam: Exam) => Promise<void>;
  deleteExam: (examId: string) => Promise<void>;
}

export const useAdminData = (): AdminDataState & AdminDataActions => {
  const navigate = useNavigate();
  const [state, setState] = useState<AdminDataState>({
    admin: null,
    users: [],
    departments: [],
    batches: [],
    courses: [],
    exams: [],
    examAttempts: [],
    assignments: [],
    submissions: [],
    attendance: [],
    materials: [],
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
      const isAuthenticated = localStorage.getItem('adminAuthenticated') === 'true';
      
      if (!isAuthenticated) {
        navigate('/admin/login');
        return false;
      }

      const adminDataStr = localStorage.getItem('adminUser');
      
      if (!adminDataStr) {
        navigate('/admin/login');
        return false;
      }

      const adminData = JSON.parse(adminDataStr);
      
      // Check if admin data has the expected structure from login
      if (!adminData.username || !adminData.fullName) {
        navigate('/admin/login');
        return false;
      }

      setState(prev => ({ ...prev, admin: adminData }));
      return adminData;
    } catch (error) {
      console.error('Error in authentication check:', error);
      navigate('/admin/login');
      return false;
    }
  }, [navigate]);

  // Load all users (including admins from admins collection)
  const loadUsers = useCallback(async () => {
    try {
      const cacheKey = 'users';
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, users: cache.current.get(cacheKey) }));
        return;
      }

      // Load regular users
      const usersQuerySnapshot = await getDocs(collection(db, "users"));
      const userList: UserType[] = [];
      
      usersQuerySnapshot.forEach((doc) => {
        const data = doc.data();
        userList.push({
          ...data,
          id: doc.id,
          createdAt: safeTimestampToDate(data.createdAt)
        } as UserType);
      });

      // Load admins from admins collection
      const adminsQuerySnapshot = await getDocs(collection(db, "admins"));
      
      adminsQuerySnapshot.forEach((doc) => {
        const data = doc.data();
        userList.push({
          id: doc.id,
          name: data.fullName,
          email: data.email,
          role: 'admin' as const,
          username: data.username,
          password: data.password,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          active: data.active ?? true
        } as AdminUser);
      });
      
      cache.current.set(cacheKey, userList);
      setState(prev => ({ ...prev, users: userList }));
    } catch (error) {
      console.error("Error loading users:", error);
      setError(handleFirebaseError(error, "loadUsers"));
    }
  }, [setError]);

  // Load departments
  const loadDepartments = useCallback(async () => {
    try {
      const cacheKey = 'departments';
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, departments: cache.current.get(cacheKey) }));
        return;
      }

      const querySnapshot = await getDocs(collection(db, "departments"));
      const departmentList: Department[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        departmentList.push({
          ...data,
          id: doc.id,
          createdAt: safeTimestampToDate(data.createdAt)
        } as Department);
      });
      
      cache.current.set(cacheKey, departmentList);
      setState(prev => ({ ...prev, departments: departmentList }));
    } catch (error) {
      console.error("Error loading departments:", error);
      setError("Failed to load departments");
    }
  }, [setError]);

  // Load batches
  const loadBatches = useCallback(async () => {
    try {
      const cacheKey = 'batches';
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, batches: cache.current.get(cacheKey) }));
        return;
      }

      const querySnapshot = await getDocs(collection(db, "batches"));
      const batchList: Batch[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        batchList.push({
          ...data,
          id: doc.id,
          createdAt: safeTimestampToDate(data.createdAt)
        } as Batch);
      });
      
      cache.current.set(cacheKey, batchList);
      setState(prev => ({ ...prev, batches: batchList }));
    } catch (error) {
      console.error("Error loading batches:", error);
      setError("Failed to load batches");
    }
  }, [setError]);

  // Load courses
  const loadCourses = useCallback(async () => {
    try {
      const cacheKey = 'courses';
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, courses: cache.current.get(cacheKey) }));
        return;
      }

      const querySnapshot = await getDocs(collection(db, "courses"));
      const courseList: Course[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        courseList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt && typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : new Date())
        } as Course);
      });
      
      cache.current.set(cacheKey, courseList);
      setState(prev => ({ ...prev, courses: courseList }));
    } catch (error) {
      console.error("Error loading courses:", error);
      setError("Failed to load courses");
    }
  }, [setError]);

  // Load exams created by this admin
  const loadExams = useCallback(async () => {
    try {
      if (!state.admin) {
        console.log('🔍 loadExams: No admin found, skipping');
        return;
      }
      
      console.log('🔍 loadExams: Loading exams for admin:', state.admin.id);
      const cacheKey = `exams_${state.admin.id}`;
      if (cache.current.has(cacheKey)) {
        console.log('🔍 loadExams: Using cached data');
        setState(prev => ({ ...prev, exams: cache.current.get(cacheKey) }));
        return;
      }

      const q = query(
        collection(db, "exams"),
        where("createdBy", "==", state.admin.id)
      );

      const querySnapshot = await getDocs(q);
      const examsData: Exam[] = [];
      
      querySnapshot.forEach((doc) => {
        const exam = {
          id: doc.id,
          ...doc.data(),
          startTime: safeTimestampToDate(doc.data().startTime),
          endTime: safeTimestampToDate(doc.data().endTime),
          lastModified: safeTimestampToDateOrNull(doc.data().lastModified)
        } as Exam;
        examsData.push(exam);
      });
      
      // Sort by startTime client-side to avoid index requirement
      examsData.sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

      cache.current.set(cacheKey, examsData);
      setState(prev => ({ ...prev, exams: examsData }));
      console.log(`✅ loadExams: Loaded ${examsData.length} exams`);
    } catch (error) {
      console.error("Error loading exams:", error);
      setError("Failed to load exams");
    }
  }, [state.admin, setError]);

  // Load exam attempts for an exam
  const loadExamAttempts = useCallback(async (examId: string) => {
    try {
      const cacheKey = `examAttempts_${examId}`;
      if (cache.current.has(cacheKey)) {
        setState(prev => ({ ...prev, examAttempts: cache.current.get(cacheKey) }));
        return;
      }

      const examAttemptsQuery = query(
        collection(db, "examAttempts"),
        where("examId", "==", examId)
      );
      
      const examAttemptsSnapshot = await getDocs(examAttemptsQuery);
      const examAttemptsData: ExamAttempt[] = [];
      
      examAttemptsSnapshot.forEach((doc) => {
        const examAttempt = {
          id: doc.id,
          ...doc.data(),
          startedAt: safeTimestampToDate(doc.data().startedAt),
          submittedAt: safeTimestampToDate(doc.data().submittedAt)
        } as ExamAttempt;
        examAttemptsData.push(examAttempt);
      });
      
      // Sort by submittedAt client-side to avoid index requirement
      examAttemptsData.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
      
      cache.current.set(cacheKey, examAttemptsData);
      setState(prev => ({ ...prev, examAttempts: examAttemptsData }));
    } catch (error) {
      console.error("Error loading exam attempts:", error);
      setError("Failed to load exam attempts");
    }
  }, [setError]);

  // Calculate statistics
  const getStatistics = useCallback((): AdminStatistics => {
    const totalUsers = state.users.length;
    const totalStudents = state.users.filter(u => u.role === 'student').length;
    const totalTeachers = state.users.filter(u => u.role === 'teacher').length;
    const totalAdmins = state.users.filter(u => u.role === 'admin').length;
    const totalDepartments = state.departments.length;
    const totalBatches = state.batches.length;
    const totalCourses = state.courses.length;
    const totalExams = state.exams.length;
    const totalAssignments = state.assignments.length;
    const totalSubmissions = state.submissions.length;

    // Calculate average grade from submissions
    const gradedSubmissions = state.submissions.filter(s => s.grade !== undefined);
    const averageGrade = gradedSubmissions.length > 0 
      ? gradedSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0) / gradedSubmissions.length 
      : 0;

    // Calculate attendance rate
    const totalAttendanceRecords = state.attendance.length;
    const presentRecords = state.attendance.filter(a => a.status === 'present').length;
    const attendanceRate = totalAttendanceRecords > 0 ? (presentRecords / totalAttendanceRecords) * 100 : 0;

    return {
      totalUsers,
      totalStudents,
      totalTeachers,
      totalAdmins,
      totalDepartments,
      totalBatches,
      totalCourses,
      totalExams,
      totalAssignments,
      totalSubmissions,
      averageGrade,
      attendanceRate
    };
  }, [state]);

  // Export functions
  const exportUsers = useCallback((format: 'csv' | 'excel') => {
    const data = state.users.map(user => ({
      ID: user.id,
      Name: user.name,
      Email: user.email,
      Role: user.role,
      Department: (user as any).departmentId || '',
      Batch: (user as any).batchId || '',
      Program: (user as any).program || '',
      Year: (user as any).year || '',
      Division: (user as any).division || '',
      RollNumber: (user as any).rollNumber || '',
      Medium: (user as any).medium || '',
      Active: user.active ? 'Yes' : 'No',
      CreatedAt: user.createdAt.toLocaleDateString()
    }));

    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Users');
      XLSX.writeFile(wb, 'users_export.xlsx');
    } else {
      const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(data));
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'users_export.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    }
  }, [state.users]);

  const exportCourses = useCallback((format: 'csv' | 'excel') => {
    const data = state.courses.map(course => ({
      ID: course.id,
      Name: course.name,
      Description: course.description,
      Department: course.departmentId,
      Teacher: course.teacherId,
      Students: course.studentIds.length,
      CreatedAt: course.createdAt.toLocaleDateString()
    }));

    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Courses');
      XLSX.writeFile(wb, 'courses_export.xlsx');
    } else {
      const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(data));
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'courses_export.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    }
  }, [state.courses]);

  const exportExams = useCallback((format: 'csv' | 'excel') => {
    const data = state.exams.map(exam => ({
      ID: exam.id,
      Title: exam.title,
      Description: exam.description,
      Topic: exam.topic,
      Course: exam.courseId,
      Questions: exam.questions.length,
      Duration: exam.durationMinutes,
      StartTime: exam.startTime.toLocaleString(),
      EndTime: exam.endTime.toLocaleString(),
      MaxAttempts: exam.maxAttempts,
      CreatedAt: exam.createdByName || 'Unknown'
    }));

    if (format === 'excel') {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Exams');
      XLSX.writeFile(wb, 'exams_export.xlsx');
    } else {
      const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(data));
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'exams_export.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    }
  }, [state.exams]);

  // CRUD operations
  const createUser = useCallback(async (user: Omit<UserType, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, "users"), {
        ...user,
        createdAt: new Date()
      });
      cache.current.delete('users');
      await loadUsers();
    } catch (error) {
      console.error("Error creating user:", error);
      setError("Failed to create user");
      throw error;
    }
  }, [loadUsers, setError]);

  const updateUser = useCallback(async (user: UserType) => {
    try {
      await updateDoc(doc(db, "users", user.id), user as any);
      cache.current.delete('users');
      await loadUsers();
    } catch (error) {
      console.error("Error updating user:", error);
      setError("Failed to update user");
      throw error;
    }
  }, [loadUsers, setError]);

  const deleteUser = useCallback(async (userId: string) => {
    try {
      await deleteDoc(doc(db, "users", userId));
      cache.current.delete('users');
      await loadUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("Failed to delete user");
      throw error;
    }
  }, [loadUsers, setError]);

  const createDepartment = useCallback(async (department: Omit<Department, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, "departments"), {
        ...department,
        createdAt: new Date()
      });
      cache.current.delete('departments');
      await loadDepartments();
    } catch (error) {
      console.error("Error creating department:", error);
      setError("Failed to create department");
      throw error;
    }
  }, [loadDepartments, setError]);

  const updateDepartment = useCallback(async (department: Department) => {
    try {
      await updateDoc(doc(db, "departments", department.id), department as any);
      cache.current.delete('departments');
      await loadDepartments();
    } catch (error) {
      console.error("Error updating department:", error);
      setError("Failed to update department");
      throw error;
    }
  }, [loadDepartments, setError]);

  const deleteDepartment = useCallback(async (departmentId: string) => {
    try {
      await deleteDoc(doc(db, "departments", departmentId));
      cache.current.delete('departments');
      await loadDepartments();
    } catch (error) {
      console.error("Error deleting department:", error);
      setError("Failed to delete department");
      throw error;
    }
  }, [loadDepartments, setError]);

  const createBatch = useCallback(async (batch: Omit<Batch, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, "batches"), {
        ...batch,
        createdAt: new Date()
      });
      cache.current.delete('batches');
      await loadBatches();
    } catch (error) {
      console.error("Error creating batch:", error);
      setError("Failed to create batch");
      throw error;
    }
  }, [loadBatches, setError]);

  const updateBatch = useCallback(async (batch: Batch) => {
    try {
      await updateDoc(doc(db, "batches", batch.id), batch as any);
      cache.current.delete('batches');
      await loadBatches();
    } catch (error) {
      console.error("Error updating batch:", error);
      setError("Failed to update batch");
      throw error;
    }
  }, [loadBatches, setError]);

  const deleteBatch = useCallback(async (batchId: string) => {
    try {
      await deleteDoc(doc(db, "batches", batchId));
      cache.current.delete('batches');
      await loadBatches();
    } catch (error) {
      console.error("Error deleting batch:", error);
      setError("Failed to delete batch");
      throw error;
    }
  }, [loadBatches, setError]);

  const createCourse = useCallback(async (course: Omit<Course, 'id' | 'createdAt'>) => {
    try {
      await addDoc(collection(db, "courses"), {
        ...course,
        createdAt: new Date()
      });
      cache.current.delete('courses');
      await loadCourses();
    } catch (error) {
      console.error("Error creating course:", error);
      setError("Failed to create course");
      throw error;
    }
  }, [loadCourses, setError]);

  const updateCourse = useCallback(async (course: Course) => {
    try {
      await updateDoc(doc(db, "courses", course.id), course as any);
      cache.current.delete('courses');
      await loadCourses();
    } catch (error) {
      console.error("Error updating course:", error);
      setError("Failed to update course");
      throw error;
    }
  }, [loadCourses, setError]);

  const deleteCourse = useCallback(async (courseId: string) => {
    try {
      await deleteDoc(doc(db, "courses", courseId));
      cache.current.delete('courses');
      await loadCourses();
    } catch (error) {
      console.error("Error deleting course:", error);
      setError("Failed to delete course");
      throw error;
    }
  }, [loadCourses, setError]);

  const createExam = useCallback(async (exam: Omit<Exam, 'id'>) => {
    try {
      if (!state.admin) throw new Error('Admin not authenticated');
      
      await addDoc(collection(db, "exams"), {
        ...exam,
        createdBy: state.admin.id,
        createdByName: state.admin.name || 'Admin',
        lastModified: new Date()
      });
      cache.current.delete(`exams_${state.admin.id}`);
      await loadExams();
    } catch (error) {
      console.error("Error creating exam:", error);
      setError("Failed to create exam");
      throw error;
    }
  }, [state.admin, loadExams, setError]);

  const updateExam = useCallback(async (exam: Exam) => {
    try {
      if (!exam.id) {
        throw new Error('Exam ID is required for update');
      }
      await updateDoc(doc(db, "exams", exam.id), {
        ...exam,
        lastModified: new Date()
      } as any);
      if (state.admin) {
        cache.current.delete(`exams_${state.admin.id}`);
        await loadExams();
      }
    } catch (error) {
      console.error("Error updating exam:", error);
      setError("Failed to update exam");
      throw error;
    }
  }, [state.admin, loadExams, setError]);

  const deleteExam = useCallback(async (examId: string) => {
    try {
      await deleteDoc(doc(db, "exams", examId));
      if (state.admin) {
        cache.current.delete(`exams_${state.admin.id}`);
        await loadExams();
      }
    } catch (error) {
      console.error("Error deleting exam:", error);
      setError("Failed to delete exam");
      throw error;
    }
  }, [state.admin, loadExams, setError]);

  // Main data loading function
  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    const admin = checkAuthentication();
    if (!admin) {
      setLoading(false);
      return;
    }

    try {
      await Promise.all([
        loadUsers(),
        loadDepartments(),
        loadBatches(),
        loadCourses()
      ]);
    } catch (error) {
      console.error("Error loading admin data:", error);
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [checkAuthentication, loadUsers, loadDepartments, loadBatches, loadCourses, setLoading, setError]);

  // Refetch functions
  const refetch = useCallback(async () => {
    cache.current.clear(); // Clear cache on refetch
    await loadAdminData();
  }, [loadAdminData]);

  const refetchUsers = useCallback(async () => {
    cache.current.delete('users');
    await loadUsers();
  }, [loadUsers]);

  const refetchDepartments = useCallback(async () => {
    cache.current.delete('departments');
    await loadDepartments();
  }, [loadDepartments]);

  const refetchBatches = useCallback(async () => {
    cache.current.delete('batches');
    await loadBatches();
  }, [loadBatches]);

  const refetchCourses = useCallback(async () => {
    cache.current.delete('courses');
    await loadCourses();
  }, [loadCourses]);

  const refetchExams = useCallback(async () => {
    if (state.admin) {
      cache.current.delete(`exams_${state.admin.id}`);
      await loadExams();
    }
  }, [state.admin, loadExams]);

  const refetchExamAttempts = useCallback(async (examId: string) => {
    cache.current.delete(`examAttempts_${examId}`);
    await loadExamAttempts(examId);
  }, [loadExamAttempts]);

  // Initial load
  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Load exams when admin state changes
  useEffect(() => {
    console.log('🔍 useEffect: Admin state changed:', state.admin?.id);
    if (state.admin) {
      console.log('🔍 useEffect: Triggering loadExams for admin:', state.admin.id);
      loadExams();
    }
  }, [state.admin, loadExams]);

  return {
    ...state,
    refetch,
    refetchUsers,
    refetchDepartments,
    refetchBatches,
    refetchCourses,
    refetchExams,
    refetchExamAttempts,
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
  };
};
