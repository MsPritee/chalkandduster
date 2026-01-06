import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Assignment } from '../types/entities';

interface AssignmentFormProps {
  courseId: string;
  onCreate: (assignment: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'>) => void;
  onCancel: () => void;
  creating: boolean;
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({ 
  courseId, 
  onCreate, 
  onCancel, 
  creating 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.dueDate) return;

    const assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'> = {
      courseId,
      title: formData.title,
      description: formData.description,
      dueDate: new Date(formData.dueDate)
    };

    onCreate(assignmentData);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Create Assignment</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Due Date & Time</label>
          <input
            type="datetime-local"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            min={new Date().toISOString().slice(0, 16)}
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={creating || !formData.title.trim() || !formData.dueDate}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Assignment'}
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

export default AssignmentForm;
