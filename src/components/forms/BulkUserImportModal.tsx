import React from 'react';
import { Download, FileText, FileSpreadsheet, X } from 'lucide-react';
import Button from '../global/ui/Button';

interface BulkUserImportModalProps {
  onImport: (event: React.ChangeEvent<HTMLInputElement>, format: 'csv' | 'excel') => Promise<void>;
  onDownloadSample: (format: 'csv' | 'excel') => void;
  onCancel: () => void;
  error: string;
  success: string;
}

const BulkUserImportModal: React.FC<BulkUserImportModalProps> = ({
  onImport,
  onDownloadSample,
  onCancel,
  error,
  success
}) => {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-gray-600 mb-4">
          Import multiple users at once using CSV or Excel files. Download sample files to see the required format.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 mb-4" role="alert">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* CSV Import */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                <h4 className="font-medium text-gray-900">CSV Format</h4>
              </div>
              <button
                type="button"
                onClick={() => onDownloadSample('csv')}
                className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label="Download CSV sample file"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Sample
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-3">Comma-separated values format</p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => onImport(e, 'csv')}
              className="w-full text-sm"
            />
          </div>

          {/* Excel Import */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                <h4 className="font-medium text-gray-900">Excel Format</h4>
              </div>
              <button
                type="button"
                onClick={() => onDownloadSample('excel')}
                className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label="Download Excel sample file"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Sample
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-3">.xlsx or .xls spreadsheet format</p>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => onImport(e, 'excel')}
              className="w-full text-sm"
            />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">Required Columns:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li><strong>Name</strong> - Full name of the user</li>
            <li><strong>Email</strong> - Email address</li>
            <li><strong>Role</strong> - 'student', 'teacher', or 'admin'</li>
            <li><strong>Department ID</strong> - Optional, for teachers and students</li>
            <li><strong>Batch ID</strong> - Optional, for students only</li>
            <li><strong>Password</strong> - Required for new users</li>
            <li><strong>Program</strong> - Required for students (e.g., B.Com, BMS)</li>
            <li><strong>Year</strong> - Required for students (FY, SY, TY)</li>
            <li><strong>Division</strong> - Required for students (A, B, C)</li>
            <li><strong>Roll Number</strong> - Required for students</li>
            <li><strong>Medium</strong> - Required for students (English, Marathi, Hindi)</li>
            <li><strong>Specialization</strong> - Optional for students</li>
          </ul>
          <p className="text-xs text-blue-700 mt-2">
            Note: Student-specific fields are only required when Role = 'student'
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <Button
          type="button"
          onClick={onCancel}
          variant="secondary"
          size="md"
        >
          Close
        </Button>
      </div>
    </div>
  );
};

export default BulkUserImportModal;
