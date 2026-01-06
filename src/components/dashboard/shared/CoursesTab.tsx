import React from 'react';
import { BookOpen, Users, Calendar, TrendingUp } from 'lucide-react';
import { Course } from '../../../types/entities';
import Card from '../../Card';

const CoursesTab: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Course Overview</h3>

      {/* Main Course Card */}
      <Card variant="gradient" padding="lg" hover className="group">
        <div className="flex items-start justify-between mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 rounded-2xl shadow-lg">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            Enrolled
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-2xl font-bold text-gray-900 mb-3">{course.name}</h4>
            <p className="text-gray-600 leading-relaxed">{course.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-900">{course.studentIds.length}</p>
              <p className="text-sm text-blue-700">Classmates</p>
            </div>
            <div className="bg-indigo-50 rounded-xl p-4 text-center">
              <Calendar className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
              <p className="text-sm text-indigo-700 font-medium">
                {course.createdAt.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
              <p className="text-sm text-indigo-600">Course Started</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-purple-900">Active</p>
              <p className="text-sm text-purple-700">Your Progress</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
            <h5 className="font-semibold text-gray-900 mb-2">Course Resources</h5>
            <p className="text-sm text-gray-700">
              Access course materials, submit assignments, take exams, and track your attendance through the navigation tabs above.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CoursesTab;