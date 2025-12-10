// Department entity
export interface Department {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
}

// Batch entity
export interface Batch {
  id: string;
  name: string;
  departmentId: string;
  year: number;
  createdAt: Date;
}

// Course entity
export interface Course {
  id: string;
  name: string;
  description: string;
  departmentId: string;
  teacherId: string;
  studentIds: string[];

  // Student assignment criteria
  assignedToAll?: boolean;
  assignedYears?: string[]; // e.g., ["FY", "SY", "TY"]
  assignedDivisions?: string[]; // e.g., ["A", "B"]
  assignedStudents?: string[]; // Specific student IDs for optional courses

  createdAt: Date;
}

// Assignment entity
export interface Assignment {
  id: string;
  title: string;
  description: string;
  courseId: string;
  dueDate: Date;
  createdAt: Date;
  createdBy: string; // Teacher ID
}

// Submission entity
export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  submittedAt: Date;
  grade?: number;
  feedback?: string;
}

// Announcement entity
export interface Announcement {
  id: string;
  title: string;
  content: string;
  courseId?: string; // Optional - can be general or course-specific
  createdBy: string; // Admin or Teacher ID
  createdAt: Date;
}

// Question entity (for exams/quizzes)
export interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
  explanation?: string; // For showing correct answers after submission
}

// Exam entity
export interface Exam {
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
  randomize_questions?: boolean;
  enable_negative_marking?: boolean;
  negative_marks_per_question?: number;
  show_correct_answers?: boolean;
  createdBy?: string;
  createdByName?: string;
  lastModified?: Date;

  // Student assignment criteria
  assignedToAll?: boolean;
  assignedPrograms?: string[];
  assignedYears?: string[];
  assignedDivisions?: string[];
  assignedStudents?: string[];
}

// Exam attempt/result entity
export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  answers: number[]; // Array of selected answer indices
  score: number;
  startedAt: Date;
  submittedAt: Date;
  attemptNumber: number;
  questionsShown?: Question[]; // Questions shown to this student
  marksPerQuestion?: number[]; // Marks awarded for each question
  totalPossibleMarks?: number; // Total marks possible
}

// Material entity (for course materials)
export interface Material {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  type: 'note' | 'video' | 'file' | 'link';
  url?: string; // For links and videos
  fileName?: string; // For uploaded files
  fileSize?: number; // For uploaded files
  uploadedAt: Date;
  uploadedBy: string; // Teacher ID
}

// Attendance entity
export interface Attendance {
  id: string;
  courseId: string;
  studentId: string;
  date: Date; // Date of the class
  status: 'present' | 'absent' | 'late';
  markedBy: string; // Teacher ID
  markedAt: Date;
  notes?: string;
}