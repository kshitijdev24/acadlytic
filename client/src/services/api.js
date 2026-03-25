import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add a request interceptor to add the auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized errors (token expired, etc.)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('userType');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userType', response.data.data.user.role);
      localStorage.setItem('userName', response.data.data.user.name);
      localStorage.setItem('userEmail', response.data.data.user.email);
      console.log('Registration successful:', response.data);
    }
    return response;
  },
  
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userType', response.data.data.user.role);
      localStorage.setItem('userName', response.data.data.user.name);
      localStorage.setItem('userEmail', response.data.data.user.email);
    }
    return response;
  },
  
  logout: async () => {
    await api.get('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userType');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

// User services
export const userService = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },
  
  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};

// Course services
export const courseService = {
  getCourses: async (params) => {
    const response = await api.get('/courses', { params });
    return response.data;
  },
  getCourse: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },
  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },
  updateCourse: async (id, courseData) => {
    const response = await api.put(`/courses/${id}`, courseData);
    return response.data;
  },
  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },
  enrollStudent: async (courseId, studentId) => {
    const response = await api.post(`/courses/${courseId}/enroll`, { studentId });
    return response.data;
  },
  unenrollStudent: async (courseId, studentId) => {
    const response = await api.delete(`/courses/${courseId}/enroll/${studentId}`);
    return response.data;
  },
  getStudentCourses: async (studentId) => {
    const response = await api.get(`/courses/student/${studentId}`);
    return response.data;
  }
};

// Assignment services
export const assignmentService = {
  getAssignments: async (params) => {
    const response = await api.get('/assignments', { params });
    return response.data;
  },
  getAssignment: async (id) => {
    const response = await api.get(`/assignments/${id}`);
    return response.data;
  },
  createAssignment: async (assignmentData) => {
    const response = await api.post('/assignments', assignmentData);
    return response.data;
  },
  updateAssignment: async (id, assignmentData) => {
    const response = await api.put(`/assignments/${id}`, assignmentData);
    return response.data;
  },
  deleteAssignment: async (id) => {
    const response = await api.delete(`/assignments/${id}`);
    return response.data;
  },
  submitAssignment: async (id, submissionData) => {
    const response = await api.post(`/assignments/${id}/submit`, submissionData);
    return response.data;
  },
  gradeSubmission: async (assignmentId, submissionId, gradeData) => {
    const response = await api.put(`/assignments/${assignmentId}/grade/${submissionId}`, gradeData);
    return response.data;
  },
  getStudentAssignments: async (studentId) => {
    const response = await api.get(`/assignments/student/${studentId}`);
    return response.data;
  }
};

// Grade services
export const gradeService = {
  getGrades: async (params) => {
    const response = await api.get('/grades', { params });
    return response.data;
  },
  getGrade: async (id) => {
    const response = await api.get(`/grades/${id}`);
    return response.data;
  },
  createGrade: async (gradeData) => {
    const response = await api.post('/grades', gradeData);
    return response.data;
  },
  updateGrade: async (id, gradeData) => {
    const response = await api.put(`/grades/${id}`, gradeData);
    return response.data;
  },
  deleteGrade: async (id) => {
    const response = await api.delete(`/grades/${id}`);
    return response.data;
  },
  getStudentGrades: async (studentId, params) => {
    const response = await api.get(`/grades/student/${studentId}`, { params });
    return response.data;
  },
  getCourseGrades: async (courseId) => {
    const response = await api.get(`/grades/course/${courseId}`);
    return response.data;
  },
  calculateGPA: async (studentId, params) => {
    const response = await api.get(`/grades/gpa/${studentId}`, { params });
    return response.data;
  }
};

// Announcement services
export const announcementService = {
  getAnnouncements: async (params) => {
    const response = await api.get('/announcements', { params });
    return response.data;
  },
  getAnnouncement: async (id) => {
    const response = await api.get(`/announcements/${id}`);
    return response.data;
  },
  createAnnouncement: async (announcementData) => {
    const response = await api.post('/announcements', announcementData);
    return response.data;
  },
  updateAnnouncement: async (id, announcementData) => {
    const response = await api.put(`/announcements/${id}`, announcementData);
    return response.data;
  },
  deleteAnnouncement: async (id) => {
    const response = await api.delete(`/announcements/${id}`);
    return response.data;
  },
  getCourseAnnouncements: async (courseId) => {
    const response = await api.get(`/announcements/course/${courseId}`);
    return response.data;
  }
};

// Notification services
export const notificationService = {
  getNotifications: async (params) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },
  getNotification: async (id) => {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  },
  createNotification: async (notificationData) => {
    const response = await api.post('/notifications', notificationData);
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },
  markAllAsRead: async () => {
    const response = await api.put('/notifications/read-all');
    return response.data;
  },
  deleteNotification: async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
  deleteReadNotifications: async () => {
    const response = await api.delete('/notifications/read');
    return response.data;
  }
};

export default api;