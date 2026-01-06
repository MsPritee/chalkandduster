import React from 'react';
import { FileText, Play, Eye } from 'lucide-react';
import { Course, Material } from '../../../types/entities';
import EmptyState from '../../EmptyState';
import SkeletonLoader from '../../SkeletonLoader';

const MaterialsTab: React.FC<{ course: Course; materials?: Material[]; loading?: boolean }> = ({ course, materials: materialsProp, loading: loadingProp }) => {
  // If materials and loading are provided as props, use them
  // Otherwise, this component expects the parent to handle data fetching
  const materials = materialsProp || [];
  const loading = loadingProp !== undefined ? loadingProp : false;

  const courseMaterials = materials.filter(material => material.courseId === course.id);

  if (loading) {
    return <SkeletonLoader variant="list" count={3} />;
  }

  return (
    <div className="pb-4">
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Course Materials</h3>

      <div className="space-y-4 sm:space-y-5 lg:space-y-6">
        {courseMaterials.map((material) => (
          <div key={material.id} className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className={`p-2 sm:p-3 rounded-2xl flex-shrink-0 ${
                material.type === 'video' ? 'bg-red-100 text-red-600' :
                material.type === 'file' ? 'bg-blue-100 text-blue-600' :
                material.type === 'link' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {material.type === 'video' && <Play className="h-5 w-5 sm:h-6 sm:w-6" />}
                {material.type === 'file' && <FileText className="h-5 w-5 sm:h-6 sm:w-6" />}
                {material.type === 'link' && <Eye className="h-5 w-5 sm:h-6 sm:w-6" />}
                {material.type === 'note' && <FileText className="h-5 w-5 sm:h-6 sm:w-6" />}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg truncate" title={material.title}>{material.title}</h4>
                {material.description && (
                  <p className="text-gray-700 text-xs sm:text-sm mt-1 sm:mt-2 leading-relaxed line-clamp-2">{material.description}</p>
                )}
                <p className="text-xs text-blue-600 font-medium mt-2 sm:mt-3 bg-blue-100 px-2 sm:px-3 py-1 rounded-full inline-block">
                  Uploaded {material.uploadedAt.toLocaleDateString()}
                </p>
                {material.fileName && (
                  <p className="text-xs text-gray-600 mt-2 bg-gray-100 px-2 py-1 rounded inline-block truncate max-w-full" title={material.fileName}>File: {material.fileName}</p>
                )}
              </div>
              {material.url && (
                <a
                  href={material.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-500 text-white p-3 rounded-xl hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Eye className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        ))}

        {courseMaterials.length === 0 && (
          <EmptyState
            icon={FileText}
            title="No materials available"
            description="Materials will appear here when uploaded by your teacher"
            variant="minimal"
            className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border-blue-200"
          />
        )}
      </div>
    </div>
  );
};

export default MaterialsTab;