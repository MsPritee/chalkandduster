// Base user interface
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  createdAt: Date;
  active: boolean;
}

// Admin user interface
export interface AdminUser extends User {
  role: 'admin';
  username: string;
  password: string;
}

// Teacher user interface
export interface TeacherUser extends User {
  role: 'teacher';
  departmentId?: string;
  assignedCourses: string[]; // Array of course IDs
}

// Student user interface
export interface StudentUser extends User {
  role: 'student';
  departmentId?: string;
  batchId?: string;
  enrolledCourses: string[]; // Array of course IDs

  // Advanced categorization fields
  program: string; // e.g., "B.Sc IT", "B.Com", "BMS"
  year: string; // e.g., "FY", "SY", "TY" or "Grade 1", "Grade 2"
  division: string; // e.g., "A", "B", "C"
  rollNumber: string; // Enrollment/Roll number
  medium: string; // e.g., "English", "Marathi", "Hindi"
  specialization?: string; // Optional specialization/elective
}

// Union type for all user types
export type UserType = AdminUser | TeacherUser | StudentUser;