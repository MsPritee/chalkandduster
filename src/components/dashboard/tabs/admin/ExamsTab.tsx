import React from 'react';
import { BookOpen, Clock, Calendar } from 'lucide-react';
import { Exam } from '../../../../types/entities';
import DataTable, { Column } from '../../../DataTable';

const ExamsTab: React.FC<{
  exams: Exam[];
  onEdit: (exam: Exam) => void;
  onDelete: (examId: string) => void;
}> = ({ exams, onEdit, onDelete }) => {
  const columns: Column<Exam>[] = [
    {
      key: 'title',
      header: 'Title',
      render: (exam) => (
        <div className="min-w-0">
          <div className="font-semibold text-gray-900 truncate" title={exam.title}>
            {exam.title}
          </div>
          <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{exam.description}</div>
        </div>
      ),
      className: 'max-w-xs',
    },
    {
      key: 'createdBy',
      header: 'Created By',
      render: (exam) => (
        <span className="text-gray-700">{exam.createdByName || 'Unknown'}</span>
      ),
    },
    {
      key: 'questions',
      header: 'Questions',
      render: (exam) => (
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-500" />
          <span className="text-gray-700">{exam.questions.length}</span>
        </div>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (exam) => (
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-purple-500" />
          <span className="text-gray-700">{exam.durationMinutes} min</span>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Date Range',
      render: (exam) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-pink-500" />
          <span className="text-gray-700 text-xs">
            {exam.startTime.toLocaleDateString()} - {exam.endTime.toLocaleDateString()}
          </span>
        </div>
      ),
      className: 'max-w-xs',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-20 sm:pb-24">
      <DataTable
        data={exams}
        columns={columns}
        actions={{
          onEdit,
          onDelete: (exam) => exam.id && onDelete(exam.id),
        }}
        emptyState={{
          icon: BookOpen,
          title: 'No exams created yet',
          description: 'Create your first exam to get started with your educational platform',
        }}
        getItemKey={(exam) => exam.id || ''}
      />
    </div>
  );
};

export default ExamsTab;