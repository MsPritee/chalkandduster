import React, { useEffect } from 'react';
import { Megaphone } from 'lucide-react';
import { Course } from '../../../../types/entities';
import EmptyState from '../../../EmptyState';
import SkeletonLoader from '../../../SkeletonLoader';
import { useStudentData } from '../../../../hooks/useStudentData';

const AnnouncementsTab: React.FC<{ course: Course }> = ({ course }) => {
  const { announcements, loading, refetchAnnouncements } = useStudentData();

  useEffect(() => {
    refetchAnnouncements(course.id);
  }, [course.id, refetchAnnouncements]);

  const courseAnnouncements = announcements.filter(announcement => 
    announcement.courseId === course.id || announcement.courseId === ""
  );

  if (loading) {
    return <SkeletonLoader variant="list" count={3} />;
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Announcements</h3>

      <div className="space-y-6">
        {courseAnnouncements.map((announcement) => (
          <div key={announcement.id} className="bg-gradient-to-r from-white via-yellow-50 to-orange-50 border border-yellow-100 rounded-2xl p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start gap-4">
              <div className="bg-yellow-100 p-3 rounded-2xl">
                <Megaphone className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 text-lg">{announcement.title}</h4>
                <p className="text-gray-700 text-sm mt-2 leading-relaxed whitespace-pre-wrap">{announcement.content}</p>
                <p className="text-xs text-yellow-700 font-medium mt-3 bg-yellow-100 px-3 py-1 rounded-full inline-block">
                  Posted {announcement.createdAt.toLocaleDateString()} at {announcement.createdAt.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}

        {courseAnnouncements.length === 0 && (
          <EmptyState
            icon={Megaphone}
            title="No announcements yet"
            description="Important updates from your teacher will appear here"
            variant="minimal"
            className="bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 border-yellow-200"
          />
        )}
      </div>
    </div>
  );
};

export default AnnouncementsTab;