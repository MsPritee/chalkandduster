import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Material } from '../../types/entities';

interface MaterialUploadFormProps {
  courseId: string;
  teacherId: string;
  onUpload: (material: Omit<Material, 'id' | 'uploadedAt'>) => void;
  onCancel: () => void;
  uploading: boolean;
}

const MaterialUploadForm: React.FC<MaterialUploadFormProps> = ({ 
  courseId, 
  teacherId, 
  onUpload, 
  onCancel, 
  uploading 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'note' as Material['type'],
    url: '',
    fileName: '',
    fileSize: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const materialData: Omit<Material, 'id' | 'uploadedAt'> = {
      courseId,
      title: formData.title,
      description: formData.description || undefined,
      type: formData.type,
      uploadedBy: teacherId,
      ...(formData.type === 'link' || formData.type === 'video' ? { url: formData.url } : {}),
      ...(formData.type === 'file' ? { fileName: formData.fileName, fileSize: formData.fileSize } : {})
    };

    onUpload(materialData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({
        ...formData,
        fileName: file.name,
        fileSize: file.size
      });
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900">Upload Material</h4>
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
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as Material['type'] })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="note">Note/Text</option>
            <option value="video">Video</option>
            <option value="file">File</option>
            <option value="link">Link</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
          />
        </div>

        {(formData.type === 'video' || formData.type === 'link') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {formData.type === 'video' ? 'Video URL' : 'Link URL'}
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder={formData.type === 'video' ? 'https://youtube.com/watch?v=...' : 'https://example.com'}
              required
            />
          </div>
        )}

        {formData.type === 'file' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
              required
            />
            {formData.fileName && (
              <p className="text-sm text-gray-600 mt-1">Selected: {formData.fileName}</p>
            )}
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={uploading || !formData.title.trim()}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload'}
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

export default MaterialUploadForm;