import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Submission } from '../types/entities';

interface GradeFormProps {
  submission: Submission & { studentName?: string };
  onGrade: (submissionId: string, grade: number, feedback: string) => void;
  onCancel: () => void;
}

const GradeForm: React.FC<GradeFormProps> = ({ submission, onGrade, onCancel }) => {
  const [grade, setGrade] = useState(submission.grade || 0);
  const [feedback, setFeedback] = useState(submission.feedback || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (grade < 0 || grade > 100) {
      alert("Grade must be between 0 and 100");
      return;
    }
    onGrade(submission.id!, grade, feedback);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mt-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Grade Submission</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Grade (0-100)</label>
          <input
            type="number"
            value={grade}
            onChange={(e) => setGrade(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            min="0"
            max="100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Feedback</label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24"
            placeholder="Provide constructive feedback..."
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700"
          >
            Save Grade
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default GradeForm;
