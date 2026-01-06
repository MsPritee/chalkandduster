import React, { useState } from 'react';
import { Department } from '../../types/entities';

interface DepartmentFormProps {
  department: Department | null;
  onSave: (department: Department) => void;
  onCancel: () => void;
}

const DepartmentForm: React.FC<DepartmentFormProps> = ({ department, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: department?.name || '',
    description: department?.description || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const departmentData: Department = {
      id: department?.id || '',
      name: formData.name,
      description: formData.description || undefined,
      createdAt: department?.createdAt || new Date()
    };

    onSave(departmentData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Department Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., Computer Science, Mathematics, Physics"
            required
          />
          <p className="text-sm text-gray-500 mt-1">Enter the full name of the department</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Brief description of the department's focus and offerings..."
          />
          <p className="text-sm text-gray-500 mt-1">Provide a short description of what this department offers</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          {department ? 'Update Department' : 'Create Department'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default DepartmentForm;
