import api from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
};

export const employeeService = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  updateProfile: (data) => api.put('/employees/me/profile', data),
};

export const attendanceService = {
  checkIn: (formData) =>
    api.post('/attendance/checkin', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  checkOut: (formData) =>
    api.post('/attendance/checkout', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getToday: (employeeId) => api.get('/attendance/today', { params: employeeId ? { employeeId } : {} }),
  getHistory: (params) => api.get('/attendance/history', { params }),
  regularize: (id, data) => api.put(`/attendance/${id}/regularize`, data),
};

export const leaveService = {
  apply: (data) => api.post('/leave/apply', data),
  cancel: (id) => api.put(`/leave/${id}/cancel`),
  getHistory: (params) => api.get('/leave/history', { params }),
  approve: (id, reviewNote) => api.put(`/leave/${id}/approve`, { reviewNote }),
  reject: (id, reviewNote) => api.put(`/leave/${id}/reject`, { reviewNote }),
};

export const payrollService = {
  getAll: (params) => api.get('/payroll', { params }),
  generate: (data) => api.post('/payroll', data),
  update: (id, data) => api.put(`/payroll/${id}`, data),
};

export const locationService = {
  getAll: () => api.get('/locations'),
  create: (data) => api.post('/locations', data),
  update: (id, data) => api.put(`/locations/${id}`, data),
  delete: (id) => api.delete(`/locations/${id}`),
};

export const dashboardService = {
  getAdmin: () => api.get('/dashboard/admin'),
  getEmployee: () => api.get('/dashboard/employee'),
};

export const reportService = {
  getAttendanceReport: (params) =>
    api.get('/reports/attendance', { params, responseType: 'blob' }),
};
