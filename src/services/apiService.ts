import api from './authService';

// Departments
export const departmentService = {
  getAll: () => api.get('/departments'),
  create: (data: { name: string; description?: string }) => api.post('/departments', data),
  update: (id: number, data: { name: string; description?: string }) => api.put(`/departments/${id}`, data),
  delete: (id: number) => api.delete(`/departments/${id}`),
};

// Jobs
export const jobService = {
  getAll: () => api.get('/jobs'),
  getById: (id: number) => api.get(`/jobs/${id}`),
  create: (data: { title: string; description: string; department_id: number }) => 
    api.post('/jobs', data),
  update: (id: number, data: any) => api.put(`/jobs/${id}`, data),
  delete: (id: number) => api.delete(`/jobs/${id}`),
};

// Applications
export const applicationService = {
  getAll: () => api.get('/applications/all'),
  updateStatus: (id: number, status: string) => 
    api.put(`/applications/${id}/status`, { status }),
  delete: (id: number) => api.delete(`/applications/${id}`),
};

// Exams
export const examService = {
  getAll: () => api.get('/exams/admin/all'),
  getById: (id: number) => api.get(`/exams/${id}`),
  create: (data: { title: string; description: string; job_position_id: number; duration_minutes: number }) => 
    api.post('/exams', data),
  update: (id: number, data: { title: string; description: string; job_position_id: number; duration_minutes: number }) => 
    api.put(`/exams/${id}`, data),
  toggleStatus: (id: number, is_activated: boolean) => 
    api.put(`/exams/${id}/toggle-status`, { is_activated }),
  delete: (id: number) => api.delete(`/exams/${id}`),
};

// Questions
export const questionService = {
  getByExam: (examId: number) => api.get(`/exams/${examId}/questions/admin`),
  create: (data: {
    exam_id: number;
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: string;
  }) => api.post('/exams/questions', data),
  update: (id: number, data: any) => api.put(`/exams/questions/${id}`, data),
  delete: (id: number) => api.delete(`/exams/questions/${id}`),
};

// Submissions
export const submissionService = {
  getAll: () => api.get('/submissions/admin/all'),
  getByApplicationId: (applicationId: number) => api.get(`/submissions/application/${applicationId}`),
  review: (id: number, data: { status: string; admin_comment: string }) => 
    api.put(`/submissions/admin/review/${id}`, data),
};

// Exam Attempts
export const examAttemptService = {
  getAll: () => api.get('/exams/attempts/admin/all'),
  review: (id: number, data: { remarks: string; pass_fail?: string }) => 
    api.put(`/exams/attempts/admin/review/${id}`, data),
};

// Candidates
export const candidateService = {
  getAll: () => api.get('/applications/all'),
};

// Notifications
export const notificationService = {
  getAdminNotifications: (limit = 20, offset = 0) => 
    api.get(`/notifications/admin?limit=${limit}&offset=${offset}`),
  markAsRead: (id: number) => api.put(`/notifications/admin/${id}/read`),
  markAllAsRead: () => api.put('/notifications/admin/read-all'),
  deleteNotification: (id: number) => api.delete(`/notifications/admin/${id}`),
};

// Dashboard
export const dashboardService = {
  getStats: () => api.get('/admin/dashboard/stats'),
  getRecentApplications: (limit = 5) => api.get(`/admin/dashboard/recent-applications?limit=${limit}`),
};

// Profile
export const profileService = {
  getProfile: () => api.get('/auth/admin/profile'),
  updateProfile: (data: { firstname: string; lastname: string; email: string }) => 
    api.put('/auth/admin/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => 
    api.put('/auth/admin/change-password', data),
};