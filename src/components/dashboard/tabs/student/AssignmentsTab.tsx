import React, { useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { db } from "../../../../firebase.ts";
import { collection, addDoc } from "firebase/firestore";
import { Course, Submission } from '../../../../types/entities';
import EmptyState from '../../../EmptyState';
import SkeletonLoader from '../../../SkeletonLoader';
import AssignmentCard from './AssignmentCard';
import { useStudentData } from '../../../../hooks/useStudentData';

const AssignmentsTab: React.FC<{ course: Course; studentId: string }> = ({ course, studentId }) => {
  const { assignments, submissions, loading, refetchAssignments, refetchSubmissions } = useStudentData();

  useEffect(() => {
    refetchAssignments(course.id);
    refetchSubmissions(course.id);
  }, [course.id, refetchAssignments, refetchSubmissions]);

  const courseAssignments = assignments.filter(assignment => assignment.courseId === course.id);
  const courseSubmissions = submissions.filter(submission => 
    courseAssignments.some(assignment => assignment.id === submission.assignmentId)
  );
  const submissionMap = courseSubmissions.reduce((acc, submission) => {
    acc[submission.assignmentId] = submission;
    return acc;
  }, {} as { [assignmentId: string]: Submission });

  const submitAssignment = async (assignmentId: string, content: string) => {
    try {
      await addDoc(collection(db, "submissions"), {
        assignmentId,
        studentId,
        content,
        submittedAt: new Date()
      });
      refetchAssignments(course.id);
      refetchSubmissions(course.id);
    } catch (error) {
      console.error("Error submitting assignment:", error);
      alert("Error submitting assignment. Please try again.");
    }
  };

  if (loading) {
    return <SkeletonLoader variant="list" count={3} />;
  }

  return (
    <div className="pb-4">
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Assignments</h3>

      <div className="space-y-3 sm:space-y-4 lg:space-y-5">
        {courseAssignments.map((assignment) => (
          <AssignmentCard
            key={assignment.id}
            assignment={{ ...assignment, submission: submissionMap[assignment.id!] }}
            onSubmit={submitAssignment}
          />
        ))}

        {courseAssignments.length === 0 && (
          <EmptyState
            icon={CheckCircle}
            title="No assignments yet"
            description="Assignments will appear here when created by your teacher"
            variant="minimal"
            className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 border-green-200"
          />
        )}
      </div>
    </div>
  );
};

export default AssignmentsTab;