import React, { useEffect, useState } from 'react';
import { CheckCircle, FileText } from 'lucide-react';
import { db } from "../../../../firebase";
import { updateDoc, doc } from "firebase/firestore";
import { Course, Assignment } from '../../../../types/entities';
import GradeForm from "../../../forms/GradeForm";
import { useTeacherData } from '../../../../hooks/useTeacherData';

interface GradingTabProps {
  course: Course;
}

const GradingTab: React.FC<GradingTabProps> = ({ course }) => {
  const { assignments, submissions, refetchAssignments, refetchSubmissions } = useTeacherData();
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null);

  useEffect(() => {
    refetchAssignments(course.id);
  }, [course.id, refetchAssignments]);

  const courseAssignments = assignments.filter(assignment => assignment.courseId === course.id);

  useEffect(() => {
    if (selectedAssignment) {
      refetchSubmissions(course.id);
    }
  }, [selectedAssignment, course.id, refetchSubmissions]);

  const courseSubmissions = submissions.filter(submission => 
    courseAssignments.some(assignment => assignment.id === submission.assignmentId)
  );

  // Set initial selected assignment
  useEffect(() => {
    if (courseAssignments.length > 0 && !selectedAssignment) {
      setSelectedAssignment(courseAssignments[0]);
    }
  }, [courseAssignments, selectedAssignment]);

  const handleGradeSubmission = async (submissionId: string, grade: number, feedback: string) => {
    try {
      await updateDoc(doc(db, "submissions", submissionId), {
        grade,
        feedback,
        gradedAt: new Date()
      });
      setGradingSubmission(null);
      refetchSubmissions(course.id);
    } catch (error) {
      console.error("Error grading submission:", error);
      alert("Error grading submission. Please try again.");
    }
  };


  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Grade Submissions</h3>

      {courseAssignments.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Assignment</label>
          <select
            value={selectedAssignment?.id || ''}
            onChange={(e) => {
              const assignment = courseAssignments.find(a => a.id === e.target.value);
              setSelectedAssignment(assignment || null);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {courseAssignments.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title} (Due: {assignment.dueDate.toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedAssignment && (
        <div className="space-y-4">
          {courseSubmissions.filter(s => selectedAssignment && s.assignmentId === selectedAssignment.id).map((submission) => (
            <div key={submission.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-medium text-gray-900">Student {submission.studentId}</h4>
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

          {courseSubmissions.filter(s => selectedAssignment && s.assignmentId === selectedAssignment.id).length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-gray-500">No submissions yet</h4>
              <p className="text-sm text-gray-400 mt-1">Students haven't submitted this assignment yet</p>
            </div>
          )}
        </div>
      )}

      {courseAssignments.length === 0 && (
        <div className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-gray-500">No assignments available</h4>
          <p className="text-sm text-gray-400 mt-1">Create assignments first to grade submissions</p>
        </div>
      )}
    </div>
  );
};

export default GradingTab;
