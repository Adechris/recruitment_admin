import React, { useState } from 'react';
import { X } from 'lucide-react';

interface Job {
  id: number;
  title: string;
  department_name: string;
}

interface Exam {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  job_position_id?: number;
}

interface CreateExamModalProps {
  jobs: Job[];
  editingExam?: Exam | null;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string; job_position_id: number; duration_minutes: number }) => void;
}

const CreateExamModal: React.FC<CreateExamModalProps> = ({ jobs, editingExam, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: editingExam?.title || '',
    description: editingExam?.description || '',
    job_position_id: editingExam?.job_position_id?.toString() || '',
    duration_minutes: editingExam?.duration_minutes?.toString() || '60',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.job_position_id) return;

    setLoading(true);
    try {
      await onSubmit({
        title: formData.title,
        description: formData.description,
        job_position_id: parseInt(formData.job_position_id),
        duration_minutes: parseInt(formData.duration_minutes),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{editingExam ? 'Edit Exam' : 'Create Exam'}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Exam Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-field"
              placeholder="e.g. Frontend Developer Assessment"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Position *
            </label>
            <select
              value={formData.job_position_id}
              onChange={(e) => setFormData({ ...formData, job_position_id: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select Job Position</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} - {job.department_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (minutes) *
            </label>
            <input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
              className="input-field"
              min="15"
              max="180"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="Exam description and instructions..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.title || !formData.job_position_id}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {loading ? (editingExam ? 'Updating...' : 'Creating...') : (editingExam ? 'Update Exam' : 'Create Exam')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateExamModal;