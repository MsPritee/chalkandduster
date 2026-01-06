import React from 'react';
import { BookOpen, Users, Calendar, Award } from 'lucide-react';
import { Course } from '../../../../types/entities';
import Card from "../../../Card";

interface CoursesTabProps {
  course: Course;
}

const CoursesTab: React.FC<CoursesTabProps> = ({ course }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Course Overview</h3>
      
      {/* Main Course Card */}
      <Card variant="gradient" padding="lg" hover className="group">
        <div className="flex items-start justify-between mb-6">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-4 rounded-2xl shadow-lg">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
            Active Course
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-2xl font-bold text-gray-900 mb-3">{course.name}</h4>
            <p className="text-gray-600 leading-relaxed">{course.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-orange-50 rounded-xl p-4 text-center">
              <Users className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-900">{course.studentIds.length}</p>
              <p className="text-sm text-orange-700">Students Enrolled</p>
            </div>
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <Calendar className="h-6 w-6 text-red-600 mx-auto mb-2" />
              <p className="text-sm text-red-700 font-medium">
                {course.createdAt.toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </p>
              <p className="text-sm text-red-600">Course Created</p>
            </div>
            <div className="bg-pink-50 rounded-xl p-4 text-center">
              <Award className="h-6 w-6 text-pink-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-pink-900">Ongoing</p>
              <p className="text-sm text-pink-700">Course Status</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border border-orange-100">
            <h5 className="font-semibold text-gray-900 mb-2">Course Management</h5>
            <p className="text-sm text-gray-700">
              You can manage materials, assignments, grading, and attendance for this course through the navigation tabs above.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CoursesTab;
