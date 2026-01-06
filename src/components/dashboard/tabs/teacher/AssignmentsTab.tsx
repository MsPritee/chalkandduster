import React, { useEffect, useState } from 'react';
import { Plus, FileText, Edit, Trash2 } from 'lucide-react';
import { db } from "../../../../firebase";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Course, Assignment } from '../../../../types/entities';
import AssignmentForm from "../../../forms/AssignmentForm";
import { useTeacherData } from '../../../../hooks/useTeacherData';

interface AssignmentsTabProps {
  course: Course;
  teacherId: string;
}

const AssignmentsTab: React.FC<AssignmentsTabProps> = ({ course, teacherId }) => {
  const { assignments, refetchAssignments } = useTeacherData();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    refetchAssignments(course.id);
  }, [course.id, refetchAssignments]);

  const courseAssignments = assignments.filter(assignment => assignment.courseId === course.id);

  const handleCreateAssignment = async (assignmentData: Omit<Assignment, 'id' | 'createdAt' | 'createdBy'>) => {
    setCreating(true);
    try {
      await addDoc(collection(db, "assignments"), {
        ...assignmentData,
        createdBy: teacherId,
        createdAt: new Date()
      });
      refetchAssignments(course.id);
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error creating assignment:", error);
      alert("Error creating assignment. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      try {
        await deleteDoc(doc(db, "assignments", assignmentId));
        refetchAssignments(course.id);
      } catch (error) {
        console.error("Error deleting assignment:", error);
        alert("Error deleting assignment. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Assignments</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Assignment
        </button>
      </div>

      {showCreateForm && (
        <AssignmentForm
          courseId={course.id}
          onCreate={handleCreateAssignment}
          onCancel={() => setShowCreateForm(false)}
          creating={creating}
        />
      )}

      <div className="space-y-4">
        {courseAssignments.map((assignment) => (
          <div key={assignment.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium text-gray-900">{assignment.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{assignment.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Due: {assignment.dueDate.toLocaleDateString()} at {assignment.dueDate.toLocaleTimeString()}
                </p>
                <p className="text-xs text-gray-500">
                  Created: {assignment.createdAt.toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteAssignment(assignment.id!)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {courseAssignments.length === 0 && (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-gray-500">No assignments created yet</h4>
            <p className="text-sm text-gray-400 mt-1">Create assignments for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentsTab;
