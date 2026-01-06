import React from 'react';
import { BookOpen, Users, Calendar, TrendingUp } from 'lucide-react';
import { Course } from '../../../../types/entities';
import Card from '../../../Card';

const CoursesTab: React.FC<{ course: Course }> = ({ course }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-text">Course Overview</h3>

      {/* Main Course Card */}
      <Card variant="gradient" padding="lg" hover className="group">
        <div className="flex items-start justify-between mb-6">
          <div className="bg-gradient-to-r from-primary to-accent p-4 rounded-2xl shadow-theme-lg">
            <BookOpen className="h-8 w-8 text-white" />
          </div>
          <div className="bg-success/10 text-success px-4 py-2 rounded-full text-sm font-semibold">
            Enrolled
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-2xl font-bold text-text mb-3">{course.name}</h4>
            <p className="text-text-secondary leading-relaxed">{course.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-primary/10 rounded-xl p-4 text-center border border-border">
              <Users className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-primary">{course.studentIds.length}</p>
              <p className="text-sm text-primary/70 font-medium">Classmates</p>
            </div>
            <div className="bg-accent/10 rounded-xl p-4 text-center border border-border">
              <Calendar className="h-6 w-6 text-accent mx-auto mb-2" />
              <p className="text-sm text-accent font-medium">
                {course.createdAt.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
              <p className="text-sm text-accent/60">Course Started</p>
            </div>
            <div className="bg-secondary/10 rounded-xl p-4 text-center border border-border">
              <TrendingUp className="h-6 w-6 text-secondary mx-auto mb-2" />
              <p className="text-2xl font-bold text-secondary">Active</p>
              <p className="text-sm text-secondary/70 font-medium">Your Progress</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-4 border border-border">
          <h5 className="font-semibold text-text mb-2">Course Resources</h5>
          <p className="text-sm text-text-secondary">
            Access course materials, submit assignments, take exams, and track your attendance through the navigation tabs above.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default CoursesTab;