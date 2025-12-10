import { Course } from '../types/entities';
import { StudentUser } from '../types/user';

/**
 * Assigns students to a course based on the course's assignment criteria.
 * @param course The course with assignment criteria
 * @param students List of all students in the department
 * @returns Array of student IDs that should be assigned to the course
 */
export function assignStudentsToCourse(course: Course, students: StudentUser[]): string[] {
  // If assigned to all students in department
  if (course.assignedToAll) {
    return students.map(student => student.id);
  }

  let assignedStudentIds: string[] = [];

  // Start with specifically assigned students (for optional courses)
  if (course.assignedStudents) {
    assignedStudentIds = [...course.assignedStudents];
  }

  // Filter students based on criteria
  const filteredStudents = students.filter(student => {
    // Check year criteria
    if (course.assignedYears && course.assignedYears.length > 0) {
      if (!course.assignedYears.includes(student.year)) {
        return false;
      }
    }

    // Check division criteria
    if (course.assignedDivisions && course.assignedDivisions.length > 0) {
      if (!course.assignedDivisions.includes(student.division)) {
        return false;
      }
    }

    return true;
  });

  // Add filtered students
  assignedStudentIds.push(...filteredStudents.map(student => student.id));

  // Remove duplicates and return
  return [...new Set(assignedStudentIds)];
}