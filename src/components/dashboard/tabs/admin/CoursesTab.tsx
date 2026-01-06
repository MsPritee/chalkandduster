import React, { useState, useEffect } from 'react';
import { BookOpen, Edit, Trash2, Users, Calendar } from 'lucide-react';
import { Course } from '../../../../types/entities';
import Card from '../../../Card';
import EmptyState from '../../../EmptyState';
import Button from '../../../global/ui/Button';
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../../firebase.ts";

interface CoursesTabProps {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (courseId: string) => void;
  onCreate: () => void;
}

const CoursesTab: React.FC<CoursesTabProps> = ({ courses, onEdit, onDelete, onCreate }) => {
  const [teachers, setTeachers] = useState<{ [id: string]: string }>({});

  useEffect(() => {
    loadTeachers();
  }, [courses]);

  const loadTeachers = async () => {
    try {
      const teacherIds = [...new Set(courses.map(c => c.teacherId).filter(Boolean))];
      if (teacherIds.length === 0) return;

      const teachersData: { [id: string]: string } = {};
      for (const teacherId of teacherIds) {
        const teacherDoc = await getDocs(query(collection(db, "users"), where("id", "==", teacherId)));
        if (!teacherDoc.empty) {
          teachersData[teacherId] = teacherDoc.docs[0].data().name;
        }
      }
      setTeachers(teachersData);
    } catch (error) {
      console.error("Error loading teachers:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-20 sm:pb-24">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
        {courses.map((course) => (
          <Card
            key={course.id}
            variant="gradient"
            padding="lg"
            hover
            className="group relative overflow-hidden"
          >
            {/* Card Header with Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-secondary opacity-0 group-hover:opacity-5 transition-opacity duration-300" />

            {/* Course Icon/Avatar */}
            <div className="flex items-center justify-between mb-6">
              <div className="bg-gradient-to-r from-primary to-accent p-3 rounded-2xl shadow-theme-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div className="bg-success/10 text-success px-3 py-1 rounded-full text-xs font-semibold">
                Active
              </div>
            </div>

            {/* Course Content */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-text mb-2 line-clamp-2" title={course.name}>
                  {course.name}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed line-clamp-3 min-h-[3rem]">
                  {course.description}
                </p>
              </div>

              {/* Course Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-primary/10 rounded-xl p-3 text-center border border-border">
                  <Users className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-lg font-bold text-primary">{course.studentIds.length}</p>
                  <p className="text-xs text-primary/70 font-medium">Students</p>
                </div>
                <div className="bg-accent/10 rounded-xl p-3 text-center border border-border">
                  <Calendar className="h-5 w-5 text-accent mx-auto mb-1" />
                  <p className="text-xs text-accent font-medium">
                    {course.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-xs text-accent/60">Created</p>
                </div>
              </div>

              {/* Teacher Info */}
              <div className="bg-surface rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-text-secondary" />
                  <span className="text-sm text-text-secondary font-medium truncate">
                    {teachers[course.teacherId] || 'Not assigned'}
                  </span>
                </div>
              </div>

              {/* Assignment Criteria */}
              <div className="bg-primary/10 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-xs text-primary font-medium">
                    {course.assignedToAll
                      ? 'All Students'
                      : course.assignedYears?.length || course.assignedDivisions?.length
                        ? `${[...(course.assignedYears || []), ...(course.assignedDivisions || [])].join(', ')}`
                        : 'Specific Students'
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex gap-3">
              <Button
                onClick={() => onEdit(course)}
                variant="primary"
                size="sm"
                icon={Edit}
                iconPosition="left"
                className="flex-1"
              >
                Edit
              </Button>
              <Button
                onClick={() => course.id && onDelete(course.id)}
                variant="destructive"
                size="sm"
                icon={Trash2}
                iconPosition="left"
                className="flex-1"
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {courses.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No courses created yet"
          description="Create your first course to start building your curriculum"
          actionLabel="Create First Course"
          onAction={onCreate}
          className="bg-surface border border-border"
        />
      )}
    </div>
  );
};

export default CoursesTab;