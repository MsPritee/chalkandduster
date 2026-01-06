import React, { useEffect, useState } from 'react';
import { Plus, Megaphone, Edit, Trash2 } from 'lucide-react';
import { db } from "../../../../firebase";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Course, Announcement } from '../../../../types/entities';
import AnnouncementForm from "../../../forms/AnnouncementForm";
import { useTeacherData } from '../../../../hooks/useTeacherData';

interface AnnouncementsTabProps {
  course: Course;
  teacherId: string;
}

const AnnouncementsTab: React.FC<AnnouncementsTabProps> = ({ course, teacherId }) => {
  const { announcements, refetchAnnouncements } = useTeacherData();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    refetchAnnouncements(course.id);
  }, [course.id, refetchAnnouncements]);

  const courseAnnouncements = announcements.filter(announcement => announcement.courseId === course.id);

  const handleCreateAnnouncement = async (announcementData: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => {
    setPosting(true);
    try {
      await addDoc(collection(db, "announcements"), {
        ...announcementData,
        createdBy: teacherId,
        createdAt: new Date()
      });
      refetchAnnouncements(course.id);
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error creating announcement:", error);
      alert("Error posting announcement. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const deleteAnnouncement = async (announcementId: string) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        await deleteDoc(doc(db, "announcements", announcementId));
        refetchAnnouncements(course.id);
      } catch (error) {
        console.error("Error deleting announcement:", error);
        alert("Error deleting announcement. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Course Announcements</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Post Announcement
        </button>
      </div>

      {showCreateForm && (
        <AnnouncementForm
          courseId={course.id}
          onCreate={handleCreateAnnouncement}
          onCancel={() => setShowCreateForm(false)}
          posting={posting}
        />
      )}

      <div className="space-y-4">
        {courseAnnouncements.map((announcement) => (
          <div key={announcement.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{announcement.title}</h4>
                <p className="text-gray-600 text-sm mt-1 whitespace-pre-wrap">{announcement.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Posted {announcement.createdAt.toLocaleDateString()} at {announcement.createdAt.toLocaleTimeString()}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteAnnouncement(announcement.id!)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {courseAnnouncements.length === 0 && (
          <div className="text-center py-8">
            <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-gray-500">No announcements yet</h4>
            <p className="text-sm text-gray-400 mt-1">Post important updates for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnouncementsTab;
