import React from 'react';
import { Building, Edit, Trash2 } from 'lucide-react';
import { Department } from '../../../../types/entities';
import Card from '../../../Card';
import EmptyState from '../../../EmptyState';
import Button from '../../../global/ui/Button';

interface DepartmentsTabProps {
  departments: Department[];
  onEdit: (department: Department) => void;
  onDelete: (departmentId: string) => void;
  onCreate: () => void;
}

const DepartmentsTab: React.FC<DepartmentsTabProps> = ({ departments, onEdit, onDelete, onCreate }) => {
  return (
    <div className="max-w-7xl mx-auto pb-20 sm:pb-24">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {departments.map((department) => (
          <Card
            key={department.id}
            variant="gradient"
            padding="md"
            hover
            className="bg-white border-gray-200"
          >
            <div className="flex items-start justify-between mb-4 sm:mb-6">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent truncate" title={department.name}>{department.name}</h3>
                <p className="text-gray-700 text-xs sm:text-sm mb-2 sm:mb-3 leading-relaxed line-clamp-2">{department.description || 'No description provided'}</p>
                <p className="text-xs text-green-600 font-medium mb-4 bg-green-100 px-3 py-1 rounded-full inline-block">Created: {department.createdAt.toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => onEdit(department)}
                variant="primary"
                size="md"
                icon={Edit}
                iconPosition="left"
                fullWidth
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                Edit
              </Button>
              <Button
                onClick={() => department.id && onDelete(department.id)}
                variant="destructive"
                size="md"
                icon={Trash2}
                iconPosition="left"
                fullWidth
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {departments.length === 0 && (
        <EmptyState
          icon={Building}
          title="No departments created yet"
          description="Create your first department to organize your educational structure"
          actionLabel="Create First Department"
          onAction={onCreate}
          className="bg-gray-50 border-gray-200"
        />
      )}
    </div>
  );
};

export default DepartmentsTab;