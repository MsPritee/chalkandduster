import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Announcement } from '../types/entities';

interface AnnouncementFormProps {
  courseId: string;
  onCreate: (announcement: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'>) => void;
  onCancel: () => void;
  posting: boolean;
}

const AnnouncementForm: React.FC<AnnouncementFormProps> = ({ 
  courseId, 
  onCreate, 
  onCancel, 
  posting 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    const announcementData: Omit<Announcement, 'id' | 'createdAt' | 'createdBy'> = {
      title: formData.title,
      content: formData.content,
      courseId
    };

    onCreate(announcementData);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Post Announcement</h4>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Announcement title..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-32"
            placeholder="Write your announcement here..."
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={posting || !formData.title.trim() || !formData.content.trim()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {posting ? 'Posting...' : 'Post Announcement'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AnnouncementForm;
