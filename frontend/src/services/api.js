import axios from 'axios';

const API_BASE_URL = 'https://hps-q66o.onrender.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

// Users API calls
export const usersAPI = {
  getAllUsers: () => api.get('/users'),
  getDoctors: () => api.get('/users/doctors'),
  getPatients: () => api.get('/users/patients'),
  getUserById: (id) => api.get(`/users/${id}`),
};

// Appointments API calls
export const appointmentsAPI = {
  bookAppointment: (appointmentData) => api.post('/appointments/book', appointmentData),
  getAppointments: () => api.get('/appointments'),
  getAppointmentById: (id) => api.get(`/appointments/${id}`),
  cancelAppointment: (id) => api.put(`/appointments/${id}/cancel`),
  updateAppointmentStatus: (id, status) => api.put(`/appointments/${id}/status`, { status }),
};

export default api;