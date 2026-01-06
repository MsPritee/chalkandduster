import React, { useState, memo } from 'react';
import { Calendar, CheckCircle } from 'lucide-react';
import { Assignment, Submission } from '../../../../types/entities';
import Button from '../../../global/ui/Button';

const AssignmentCard = memo<{
  assignment: Assignment & { submission?: Submission };
  onSubmit: (assignmentId: string, content: string) => void;
}>(({ assignment, onSubmit }) => {
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submissionContent, setSubmissionContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionContent.trim()) {
      onSubmit(assignment.id!, submissionContent);
      setShowSubmitForm(false);
      setSubmissionContent('');
    }
  };

  const isOverdue = new Date() > assignment.dueDate;
  const isSubmitted = !!assignment.submission;

  return (
    <div className="bg-gradient-to-r from-white via-green-50 to-emerald-50 border border-green-100 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 text-base sm:text-lg truncate" title={assignment.title}>{assignment.title}</h4>
          <p className="text-gray-700 text-xs sm:text-sm mt-1 sm:mt-2 leading-relaxed line-clamp-2">{assignment.description}</p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 sm:gap-4 mt-3 sm:mt-4 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 sm:gap-2 bg-white/50 rounded-lg px-2 sm:px-3 py-1">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500 flex-shrink-0" />
              <span className="font-medium text-gray-700">Due: {assignment.dueDate.toLocaleDateString()}</span>
            </div>
            {isOverdue && !isSubmitted && (
              <span className="bg-red-100 text-red-700 font-semibold px-2 sm:px-3 py-1 rounded-full text-xs">Overdue</span>
            )}
            {isSubmitted && (
              <span className="bg-green-100 text-green-700 font-semibold px-2 sm:px-3 py-1 rounded-full text-xs">Submitted</span>
            )}
          </div>
        </div>
        {!isSubmitted && (
          <Button
            onClick={() => setShowSubmitForm(true)}
            variant="primary"
            size="sm"
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-xs sm:text-sm w-full sm:w-auto"
          >
            Submit
          </Button>
        )}
      </div>

      {assignment.submission && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 shadow-inner">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 p-2 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-lg font-semibold text-green-900">Submitted</span>
          </div>
          <p className="text-sm text-green-800 leading-relaxed">{assignment.submission.content}</p>
          <p className="text-xs text-green-700 mt-2 font-medium bg-green-100 px-3 py-1 rounded-full inline-block">
            Submitted on {assignment.submission.submittedAt.toLocaleDateString()}
          </p>
          {assignment.submission.grade !== undefined && (
            <p className="text-sm font-bold text-green-800 mt-3 bg-green-200 px-3 py-1 rounded-full inline-block">
              Grade: {assignment.submission.grade}/100
            </p>
          )}
          {assignment.submission.feedback && (
            <div className="mt-4 p-3 bg-white rounded-xl border border-green-300 shadow-sm">
              <p className="text-sm font-semibold text-gray-700 mb-1">Feedback:</p>
              <p className="text-sm text-gray-900">{assignment.submission.feedback}</p>
            </div>
          )}
        </div>
      )}

      {showSubmitForm && (
        <form onSubmit={handleSubmit} className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 shadow-lg">
          <h5 className="font-bold text-gray-900 mb-4 text-lg">Submit Assignment</h5>
          <textarea
            value={submissionContent}
            onChange={(e) => setSubmissionContent(e.target.value)}
            placeholder="Enter your assignment submission..."
            className="w-full border border-blue-300 rounded-xl px-4 py-3 h-40 bg-white/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <div className="flex gap-3 mt-4">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
            >
              Submit
            </Button>
            <Button
              type="button"
              onClick={() => setShowSubmitForm(false)}
              variant="secondary"
              size="sm"
              className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
});

AssignmentCard.displayName = 'AssignmentCard';

export default AssignmentCard;