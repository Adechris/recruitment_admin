import React, { useState, useEffect } from 'react';
import { Plus, Search, GraduationCap, Edit, Trash2, Play, Pause, Eye } from 'lucide-react';
import { examService, jobService, questionService } from '../services/apiService';
import CreateExamModal from '../components/CreateExamModal';
import QuestionModal from '../components/QuestionModal';

interface Exam {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  is_activated: boolean;
  job_title: string;
  department_name: string;
  created_by_name: string;
  question_count: number;
  created_at: string;
}

interface Job {
  id: number;
  title: string;
  department_name: string;
}

const Exams: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchExams();
    fetchJobs();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await examService.getAll();
      setExams(response.data.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await jobService.getAll();
      setJobs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleCreateExam = async (examData: any) => {
    try {
      if (editingExam) {
        await examService.update(editingExam.id, examData);
      } else {
        await examService.create(examData);
      }
      setShowCreateModal(false);
      setEditingExam(null);
      fetchExams();
    } catch (error) {
      console.error('Error saving exam:', error);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      await examService.toggleStatus(id, !currentStatus);
      fetchExams();
    } catch (error) {
      console.error('Error toggling exam status:', error);
    }
  };

  const handleDeleteExam = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      try {
        await examService.delete(id);
        fetchExams();
      } catch (error) {
        console.error('Error deleting exam:', error);
      }
    }
  };

  const handleManageQuestions = (examId: number) => {
    setSelectedExamId(examId);
    setShowQuestionModal(true);
  };

  const handleEditExam = (exam: Exam) => {
    setEditingExam(exam);
    setShowCreateModal(true);
  };

  const filteredExams = exams.filter(exam => 
    exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exam.job_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exams</h1>
          <p className="text-gray-600 mt-1">Create and manage recruitment exams</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Exam
        </button>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search exams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 w-64"
              />
            </div>
          </div>
        </div>

        {filteredExams.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'No exams found' : 'No exams created yet'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm ? 'Try adjusting your search terms.' : 'Create your first exam to test candidates.'}
            </p>
            {!searchTerm && (
              <button 
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                Create Exam
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredExams.map((exam) => (
              <div key={exam.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{exam.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        exam.is_activated 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {exam.is_activated ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      {exam.job_title} • {exam.department_name}
                    </p>
                    <p className="text-gray-700 text-sm mb-2">{exam.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Duration: {exam.duration_minutes} min</span>
                      <span>Questions: {exam.question_count}</span>
                      <span>Created: {new Date(exam.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => handleManageQuestions(exam.id)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Manage Questions"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(exam.id, exam.is_activated)}
                      className={`p-2 rounded-lg ${
                        exam.is_activated
                          ? 'text-gray-400 hover:text-orange-600 hover:bg-orange-50'
                          : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                      }`}
                      title={exam.is_activated ? 'Deactivate' : 'Activate'}
                    >
                      {exam.is_activated ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => handleEditExam(exam)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                      title="Edit Exam"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteExam(exam.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateExamModal
          jobs={jobs}
          editingExam={editingExam}
          onClose={() => {
            setShowCreateModal(false);
            setEditingExam(null);
          }}
          onSubmit={handleCreateExam}
        />
      )}

      {showQuestionModal && selectedExamId && (
        <QuestionModal
          examId={selectedExamId}
          onClose={() => {
            setShowQuestionModal(false);
            setSelectedExamId(null);
            fetchExams(); // Refresh to update question count
          }}
        />
      )}
    </div>
  );
};

export default Exams;