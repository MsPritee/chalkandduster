import React, { useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Clock, Calendar } from 'lucide-react';
import { Course, Exam, ExamAttempt } from '../../../../types/entities';
import { StudentUser } from '../../../../types/user';
import EmptyState from '../../../EmptyState';
import SkeletonLoader from '../../../SkeletonLoader';
import logger from '../../../../utils/logger';
import { useStudentData } from '../../../../hooks/useStudentData';

const ExamsTab: React.FC<{ course: Course; student: StudentUser | null }> = ({ course, student }) => {
  const navigate = useNavigate();
  const { exams, examAttempts, loading, refetchExams, refetchExamAttempts } = useStudentData();

  const checkExamEligibility = useCallback((student: StudentUser | null, exam: Exam): boolean => {
    if (!student) {
      logger.log('Student is null');
      return false;
    }

    logger.log('Checking eligibility for exam:', exam.title, 'student:', student.name, 'program:', student.program, 'year:', student.year, 'division:', student.division);

    // If exam is assigned to all students (or not explicitly set to false), allow access
    if (exam.assignedToAll !== false) {
      logger.log('Assigned to all, allowing');
      return true;
    }

    // Check if student is specifically assigned
    if (exam.assignedStudents && exam.assignedStudents.length > 0) {
      const isAssigned = exam.assignedStudents.includes(student.id || student.name?.toLowerCase().replace(/\s+/g, ''));
      logger.log('Assigned students check:', isAssigned);
      if (isAssigned) {
        return true; // If specifically assigned, allow regardless of other criteria
      }
    }

    // Check program criteria
    if (exam.assignedPrograms && exam.assignedPrograms.length > 0) {
      const studentProgram = (student.program || '').toLowerCase().trim();
      const programMatch = exam.assignedPrograms.some(p => p.toLowerCase().trim() === studentProgram);
      logger.log('Program check:', exam.assignedPrograms, studentProgram, programMatch);
      if (!programMatch) {
        return false;
      }
    }

    // Check year criteria
    if (exam.assignedYears && exam.assignedYears.length > 0) {
      const studentYear = (student.year || '').toLowerCase().trim();
      const yearMatch = exam.assignedYears.some(y => y.toLowerCase().trim() === studentYear);
      logger.log('Year check:', exam.assignedYears, studentYear, yearMatch);
      if (!yearMatch) {
        return false;
      }
    }

    // Check division criteria
    if (exam.assignedDivisions && exam.assignedDivisions.length > 0) {
      const studentDivision = (student.division || '').toLowerCase().trim();
      const divisionMatch = exam.assignedDivisions.some(d => d.toLowerCase().trim() === studentDivision);
      logger.log('Division check:', exam.assignedDivisions, studentDivision, divisionMatch);
      if (!divisionMatch) {
        return false;
      }
    }

    // If we reach here, all criteria matched
    logger.log('All criteria matched, allowing');
    return true;
  }, []);

  const courseExams = useMemo(() => exams.filter(exam => exam.courseId === course.id), [exams, course.id]);

  useEffect(() => {
    refetchExams(course.id);
  }, [course.id, refetchExams]);

  useEffect(() => {
    // Load exam attempts for each exam
    courseExams.forEach(exam => {
      if (exam.id) {
        refetchExamAttempts(exam.id);
      }
    });
  }, [courseExams, refetchExamAttempts]);

  const courseExamAttempts = useMemo(() => examAttempts.filter(attempt => 
    courseExams.some(exam => exam.id === attempt.examId)
  ), [examAttempts, courseExams]);

  const attemptsMap = useMemo(() => {
    const map = courseExamAttempts.reduce((acc, attempt) => {
      if (!acc[attempt.examId]) {
        acc[attempt.examId] = [];
      }
      acc[attempt.examId].push(attempt);
      return acc;
    }, {} as { [examId: string]: ExamAttempt[] });
    
    // Sort attempts by attemptNumber descending for each exam
    Object.keys(map).forEach(examId => {
      map[examId].sort((a, b) => b.attemptNumber - a.attemptNumber);
    });
    
    return map;
  }, [courseExamAttempts]);

  const eligibleExams = useMemo(() => {
    const filtered = courseExams.filter(exam => {
      // Check if exam is within time range
      const now = new Date();
      const isActive = now >= exam.startTime && now <= exam.endTime;
      if (!isActive) {
        logger.log(`Exam "${exam.title}" not active: ${exam.startTime} - ${exam.endTime}, current: ${now}`);
        return false;
      }

      // Check assignment criteria
      const isEligible = checkExamEligibility(student, exam);
      if (!isEligible) {
        logger.log(`Student "${student?.name}" not eligible for exam "${exam.title}"`);
        return false;
      }

      // Check if student has reached max attempts
      const attemptsForExam = attemptsMap[exam.id!] || [];
      const maxAttempts = exam.maxAttempts || 1;
      if (attemptsForExam.length >= maxAttempts) {
        logger.log(`Student "${student?.name}" reached max attempts for exam "${exam.title}": ${attemptsForExam.length}/${maxAttempts}`);
        return false;
      }

      logger.log(`Student "${student?.name}" eligible for exam "${exam.title}"`);
      return true;
    });
    
    logger.log(`Total course exams: ${courseExams.length}, Eligible exams: ${filtered.length}`);
    return filtered;
  }, [courseExams, student, attemptsMap, checkExamEligibility]);

  if (loading) {
    return <SkeletonLoader variant="list" count={3} />;
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Exams</h3>

      <div className="space-y-6">
        {eligibleExams.map((exam) => (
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
                {attemptsMap[exam.id!] && attemptsMap[exam.id!].length > 0 ? (
                  <div className="text-right">
                    <div className="text-green-700 font-bold text-lg">
                      {attemptsMap[exam.id!].length} Attempt{attemptsMap[exam.id!].length > 1 ? 's' : ''}
                    </div>
                    <div className="text-sm text-gray-600 bg-green-100 px-2 py-1 rounded-full">
                      Best: {Math.max(...attemptsMap[exam.id!].map(a => Math.round((a.score / (a.totalPossibleMarks || 1)) * 100)))}%
                    </div>
                    {exam.maxAttempts && exam.maxAttempts > attemptsMap[exam.id!].length && (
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

        {eligibleExams.length === 0 && (
          <EmptyState
            icon={Award}
            title="No exams available"
            description="Exams will appear here when scheduled by your teacher"
            variant="minimal"
            className="bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 border-purple-200"
          />
        )}
      </div>
    </div>
  );
};

export default ExamsTab;