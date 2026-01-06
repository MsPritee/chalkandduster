import React, { useEffect, useState } from 'react';
import { Plus, Upload, Video, File, FileText, Eye, Trash2 } from 'lucide-react';
import { Link as LinkIcon } from 'lucide-react';
import { db } from "../../../../firebase";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Course, Material } from '../../../../types/entities';
import MaterialUploadForm from "../../../forms/MaterialUploadForm";
import { useTeacherData } from '../../../../hooks/useTeacherData';

interface MaterialsTabProps {
  course: Course;
  teacherId: string;
}

const MaterialsTab: React.FC<MaterialsTabProps> = ({ course, teacherId }) => {
  const { materials, refetchMaterials } = useTeacherData();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    refetchMaterials(course.id);
  }, [course.id, refetchMaterials]);

  const courseMaterials = materials.filter(material => material.courseId === course.id);

  const handleUpload = async (materialData: Omit<Material, 'id' | 'uploadedAt'>) => {
    setUploading(true);
    try {
      await addDoc(collection(db, "materials"), {
        ...materialData,
        uploadedAt: new Date()
      });
      refetchMaterials(course.id);
      setShowUploadForm(false);
    } catch (error) {
      console.error("Error uploading material:", error);
      alert("Error uploading material. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const deleteMaterial = async (materialId: string) => {
    if (window.confirm("Are you sure you want to delete this material?")) {
      try {
        await deleteDoc(doc(db, "materials", materialId));
        refetchMaterials(course.id);
      } catch (error) {
        console.error("Error deleting material:", error);
        alert("Error deleting material. Please try again.");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Course Materials</h3>
        <button
          onClick={() => setShowUploadForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Upload Material
        </button>
      </div>

      {showUploadForm && (
        <MaterialUploadForm
          courseId={course.id}
          teacherId={teacherId}
          onUpload={handleUpload}
          onCancel={() => setShowUploadForm(false)}
          uploading={uploading}
        />
      )}

      <div className="space-y-4 sm:space-y-5 lg:space-y-6">
        {courseMaterials.map((material) => (
          <div key={material.id} className="bg-gradient-to-r from-white via-orange-50 to-red-50 border border-orange-100 rounded-2xl p-4 sm:p-5 lg:p-6 shadow-lg hover:shadow-xl hover:transform hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
                <div className={`p-2 sm:p-3 rounded-2xl flex-shrink-0 ${
                  material.type === 'video' ? 'bg-red-100 text-red-600' :
                  material.type === 'file' ? 'bg-blue-100 text-blue-600' :
                  material.type === 'link' ? 'bg-green-100 text-green-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  {material.type === 'video' && <Video className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'file' && <File className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'link' && <LinkIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                  {material.type === 'note' && <FileText className="h-5 w-5 sm:h-6 sm:w-6" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-gray-900 text-base sm:text-lg truncate" title={material.title}>{material.title}</h4>
                  {material.description && (
                    <p className="text-gray-700 text-xs sm:text-sm mt-1 sm:mt-2 leading-relaxed line-clamp-2">{material.description}</p>
                  )}
                  <p className="text-xs text-orange-600 font-medium mt-2 sm:mt-3 bg-orange-100 px-2 sm:px-3 py-1 rounded-full inline-block">
                    Uploaded {material.uploadedAt.toLocaleDateString()}
                  </p>
                  {material.fileName && (
                    <p className="text-xs text-gray-600 mt-2 bg-gray-100 px-2 py-1 rounded inline-block truncate max-w-full" title={material.fileName}>File: {material.fileName}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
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
                <button
                  onClick={() => deleteMaterial(material.id!)}
                  className="bg-red-500 text-white p-3 rounded-xl hover:bg-red-600 shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {courseMaterials.length === 0 && (
          <div className="text-center py-12 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 rounded-2xl border-2 border-dashed border-orange-200">
            <div className="animate-pulse">
              <Upload className="h-16 w-16 text-orange-400 mx-auto mb-6" />
            </div>
            <h4 className="text-xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">No materials uploaded yet</h4>
            <p className="text-gray-600 text-lg">Upload notes, videos, files, or links for your students</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaterialsTab;