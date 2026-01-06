import React from 'react';
import { Users } from 'lucide-react';
import { UserType, StudentUser, TeacherUser } from '../../../../types/user';
import DataTable, { Column } from '../../../DataTable';

const UsersTab: React.FC<{
  users: UserType[];
  onEdit: (user: UserType) => void;
  onDelete: (userId: string) => void;
}> = ({ users, onEdit, onDelete }) => {
  const columns: Column<UserType>[] = [
    {
      key: 'avatar',
      header: 'User',
      render: (user) => (
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center shadow-md ${
              user.role === 'admin' ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white' :
              user.role === 'teacher' ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white' :
              'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'
            }`}
          >
            <span className="text-lg">{user.role === 'admin' ? '👑' : user.role === 'teacher' ? '👨‍🏫' : '👨‍🎓'}</span>
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-gray-900 truncate" title={user.name}>
              {user.name}
            </div>
            <div className="text-xs text-gray-500 truncate" title={user.email}>
              {user.email}
            </div>
          </div>
        </div>
      ),
      className: 'max-w-xs',
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-indigo-100 text-indigo-800">
          {user.role}
        </span>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (user) => {
        const student = user as StudentUser;
        const teacher = user as TeacherUser;
        return (
          <span className="text-gray-700 text-sm">
            {student.departmentId || teacher.departmentId || 'N/A'}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {user.active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-20 sm:pb-24">
      <DataTable
        data={users}
        columns={columns}
        actions={{
          onEdit,
          onDelete: (user) => user.id && onDelete(user.id),
        }}
        emptyState={{
          icon: Users,
          title: 'No users found',
          description: 'Add teachers and students to get started with your platform',
        }}
        getItemKey={(user) => user.id || ''}
      />
    </div>
  );
};

export default UsersTab;