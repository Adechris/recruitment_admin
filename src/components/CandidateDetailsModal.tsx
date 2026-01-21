import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Calendar, FileText, Download, Eye, Trash2 } from 'lucide-react';
import { submissionService, applicationService } from '../services/apiService';

interface CandidateDetailsModalProps {
  candidate: {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    job_title: string;
    department_name: string;
    status: string;
    applied_at: string;
  };
  onClose: () => void;
  onStatusUpdate: (candidateId: number, newStatus: string) => void;
  onDelete?: (candidateId: number) => void;
}

interface CandidateDetails {
  phone?: string;
  address?: string;
  years_of_experience?: number;
  highest_qualification?: string;
  skills?: string;
  cover_letter?: string;
  resume_pdf_path?: string;
  cover_letter_file_path?: string;
  certificates_path?: string;
  exam_results?: Array<{
    score: number;
    pass_fail: string;
    completed_at: string;
    started_at: string;
    exam_title: string;
  }>;
}

const CandidateDetailsModal: React.FC<CandidateDetailsModalProps> = ({ 
  candidate, 
  onClose, 
  onStatusUpdate,
  onDelete 
}) => {
  const [details, setDetails] = useState<CandidateDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCandidateDetails();
  }, [candidate.id]);

  const fetchCandidateDetails = async () => {
    try {
      const response = await submissionService.getByApplicationId(candidate.id);
      setDetails(response.data.data || {});
    } catch (error) {
      console.error('Error fetching candidate details:', error);
      setDetails({});
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await applicationService.updateStatus(candidate.id, newStatus);
      onStatusUpdate(candidate.id, newStatus);
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${candidate.firstname} ${candidate.lastname}'s application? This action cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    try {
      await applicationService.delete(candidate.id);
      onDelete?.(candidate.id);
      onClose();
    } catch (error) {
      console.error('Error deleting application:', error);
      alert('Failed to delete application');
    } finally {
      setDeleting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'shortlisted': return 'bg-blue-100 text-blue-800';
      case 'interview': return 'bg-purple-100 text-purple-800';
      case 'exam': return 'bg-orange-100 text-orange-800';
      case 'hired': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              {candidate.firstname} {candidate.lastname}
            </h2>
            <p className="text-gray-600">{candidate.job_title} - {candidate.department_name}</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
              title="Delete Application"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Personal Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <Mail className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{candidate.email}</span>
                </div>
                {details?.phone && (
                  <div className="flex items-center text-sm">
                    <Phone className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{details.phone}</span>
                  </div>
                )}
                {details?.address && (
                  <div className="flex items-center text-sm">
                    <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                    <span>{details.address}</span>
                  </div>
                )}
                <div className="flex items-center text-sm">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  <span>Applied {new Date(candidate.applied_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Status & Experience</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Current Status</label>
                  <div className="mt-1">
                    <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(candidate.status)}`}>
                      {candidate.status}
                    </span>
                  </div>
                </div>
                {details?.years_of_experience !== undefined && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Experience</label>
                    <p className="text-sm text-gray-900">{details.years_of_experience} years</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Education & Skills */}
          {(details?.highest_qualification || details?.skills) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {details?.highest_qualification && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Education</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{details.highest_qualification}</p>
                </div>
              )}
              {details?.skills && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{details.skills}</p>
                </div>
              )}
            </div>
          )}

          {/* Cover Letter */}
          {details?.cover_letter && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Cover Letter</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{details.cover_letter}</p>
              </div>
            </div>
          )}

          {/* Exam Results */}
          {details?.exam_results && details.exam_results.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Exam Results</h3>
              <div className="space-y-3">
                {details.exam_results.map((exam, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{exam.exam_title}</h4>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        exam.pass_fail === 'pass' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {exam.pass_fail.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Score:</span> {Math.round(exam.score)}%
                      </div>
                      <div>
                        <span className="font-medium">Completed:</span> {new Date(exam.completed_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Documents
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {details?.resume_pdf_path && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Resume</p>
                      <p className="text-xs text-gray-500">PDF Document</p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {
                          console.log('resume_pdf_path:', details.resume_pdf_path);
                          const fileName = details.resume_pdf_path?.split('\\').pop();
                          console.log('resume fileName:', fileName);
                          window.open(`http://localhost:3001/uploads/resumes/${fileName}`, '_blank');
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded"
                        title="View Resume"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a 
                        href={`http://localhost:3001/uploads/resumes/${details.resume_pdf_path?.split('\\').pop()}`}
                        download
                        className="p-2 text-gray-400 hover:text-green-600 rounded"
                        title="Download Resume"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
              {details?.cover_letter_file_path && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Cover Letter</p>
                      <p className="text-xs text-gray-500">PDF Document</p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {
                          const fileName = details.cover_letter_file_path?.split('\\').pop();
                          window.open(`http://localhost:3001/uploads/cover_letters/${fileName}`, '_blank');
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded"
                        title="View Cover Letter"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a 
                        href={`http://localhost:3001/uploads/cover_letters/${details.cover_letter_file_path?.split('\\').pop()}`}
                        download
                        className="p-2 text-gray-400 hover:text-green-600 rounded"
                        title="Download Cover Letter"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
              {details?.certificates_path && (
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Certificates</p>
                      <p className="text-xs text-gray-500">Documents</p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {
                          console.log('certificates_path:', details.certificates_path);
                          const fileName = details.certificates_path?.split('\\').pop();
                          console.log('extracted fileName:', fileName);
                          const url = `http://localhost:3001/uploads/certificates/${fileName}`;
                          console.log('opening URL:', url);
                          window.open(url, '_blank');
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 rounded"
                        title="View Certificates"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a 
                        href={`http://localhost:3001/uploads/certificates/${details.certificates_path?.split('\\').pop()}`}
                        download
                        className="p-2 text-gray-400 hover:text-green-600 rounded"
                        title="Download Certificates"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status Update Actions */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
            <div className="flex flex-wrap gap-3">
              {['shortlisted', 'interview', 'exam', 'hired', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={updatingStatus || candidate.status === status}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    candidate.status === status
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : status === 'hired'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : status === 'rejected'
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-primary-600 hover:bg-primary-700 text-white'
                  }`}
                >
                  {updatingStatus ? 'Updating...' : `Mark as ${status}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetailsModal;