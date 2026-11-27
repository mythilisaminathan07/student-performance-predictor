import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT token automatically to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth Endpoints
export const registerStudent = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

export const loginStudent = async (data) => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

// Exam Records Endpoints
export const submitExamRecord = async (data) => {
  const response = await api.post('/exam-records', data);
  return response.data;
};

export const getStudentRecords = async () => {
  const response = await api.get('/exam-records');
  return response.data;
};

export const getStudentDelta = async () => {
  const response = await api.get('/exam-records/delta');
  return response.data;
};

export const getExamRecordById = async (id) => {
  const response = await api.get(`/exam-records/${id}`);
  return response.data;
};

export const deleteExamRecord = async (id) => {
  const response = await api.delete(`/exam-records/${id}`);
  return response.data;
};

export default api;
