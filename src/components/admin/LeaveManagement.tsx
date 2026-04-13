import { useState, useEffect } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { AdminLeave } from '../../types';
import { Calendar, Plus, CheckCircle, XCircle, Clock, Upload, File } from 'lucide-react';

export default function LeaveManagement() {
  const { admin, bio, token } = useAdmin();
  const [leaves, setLeaves] = useState<AdminLeave[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [leaveType, setLeaveType] = useState<'vacation' | 'mc' | 'resignation'>('vacation');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDark = bio?.theme === 'dark';
  const apiUrl = import.meta.env.VITE_SUPABASE_URL;
  const isBoss = admin?.role === 'boss';

  useEffect(() => {
    loadLeaves();
  }, []);

  const loadLeaves = async () => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/leaves`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setLeaves(data.leaves || []);
    } catch (error) {
      console.error('Failed to load leaves:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let documentData = null;

      if (documentFile) {
        const fileBuffer = await documentFile.arrayBuffer();
        const base64 = btoa(
          new Uint8Array(fileBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
        );

        documentData = {
          fileName: documentFile.name,
          fileType: documentFile.type,
          fileSize: documentFile.size,
          fileContent: base64
        };
      }

      const response = await fetch(`${apiUrl}/functions/v1/admin-management/leaves/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate: leaveType === 'resignation' ? null : endDate,
          reason,
          documentData,
        }),
      });

      if (!response.ok) throw new Error('Failed to submit leave');

      alert('Leave request submitted successfully!');
      setShowForm(false);
      resetForm();
      loadLeaves();
    } catch (error) {
      alert('Failed to submit leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReview = async (leaveId: string, status: 'approved' | 'denied') => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/leaves/review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ leaveId, status }),
      });

      if (!response.ok) throw new Error('Failed to review leave');

      alert(`Leave ${status}!`);
      loadLeaves();
    } catch (error) {
      alert('Failed to review leave');
    }
  };

  const resetForm = () => {
    setLeaveType('vacation');
    setStartDate('');
    setEndDate('');
    setReason('');
    setDocumentFile(null);
  };

  return (
    <div className="space-y-6">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-blue-500" />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              Leave Management
            </h2>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Request Leave
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className={`mb-6 p-6 rounded-lg border ${isDark ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'} space-y-4`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Leave Type
                </label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                >
                  <option value="vacation">Vacation</option>
                  <option value="mc">Medical Leave (MC)</option>
                  <option value="resignation">Resignation</option>
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>

              {leaveType !== 'resignation' && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required={leaveType !== 'resignation'}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  />
                </div>
              )}

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Attach Document (Optional)
                </label>
                <div className="flex items-center gap-2">
                  <label className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
                    isDark
                      ? 'border-gray-500 hover:border-gray-400 bg-gray-600'
                      : 'border-gray-300 hover:border-gray-400 bg-white'
                  }`}>
                    <Upload className="w-5 h-5" />
                    <span className="text-sm">
                      {documentFile ? documentFile.name : 'Choose file or drag here'}
                    </span>
                    <input
                      type="file"
                      onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                      accept="image/*,.pdf,.doc,.docx"
                      className="hidden"
                    />
                  </label>
                  {documentFile && (
                    <button
                      type="button"
                      onClick={() => setDocumentFile(null)}
                      className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {documentFile && (
                  <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Size: {(documentFile.size / 1024).toFixed(2)} KB
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Reason
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                required
                placeholder="Explain your reason for leave..."
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className={`px-4 py-2 rounded-lg ${isDark ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {leaves.length === 0 ? (
            <p className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              No leave requests found
            </p>
          ) : (
            leaves.map((leave: any) => (
              <div
                key={leave.id}
                className={`p-4 rounded-lg border ${isDark ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                        {leave.leave_type.toUpperCase()}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        leave.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : leave.status === 'denied'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {leave.status}
                      </span>
                    </div>
                    {isBoss && leave.admins && (
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
                        Requested by: {leave.admins.username}
                      </p>
                    )}
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-1`}>
                      Start: {new Date(leave.start_date).toLocaleDateString()}
                      {leave.end_date && ` - End: ${new Date(leave.end_date).toLocaleDateString()}`}
                    </p>
                    <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                      Reason: {leave.reason}
                    </p>
                    {(leave.document_url || leave.document_file_name) && (
                      <div className="flex items-center gap-2 mt-2">
                        <File className="w-4 h-4 text-blue-500" />
                        {leave.document_url ? (
                          <a
                            href={leave.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-500 hover:underline"
                          >
                            {leave.document_file_name || 'View Document'}
                          </a>
                        ) : (
                          <span className="text-sm text-blue-500">
                            {leave.document_file_name}
                          </span>
                        )}
                        {leave.document_file_size && (
                          <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            ({(leave.document_file_size / 1024).toFixed(2)} KB)
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {isBoss && leave.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReview(leave.id, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(leave.id, 'denied')}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        Deny
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
