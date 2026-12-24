import axios from 'axios';

const DEFAULT_DEV_API = 'http://localhost:5000';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || (isLocalhost ? DEFAULT_DEV_API : '')
).replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'crs_token';
export const USER_STORAGE_KEY = 'crs_user';

const apiClient = axios.create({
  baseURL: API_BASE_URL ? `${API_BASE_URL}/api` : '/api',
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/login') && !requestUrl.includes('/register')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        window.dispatchEvent(new Event('crs:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => apiClient.post('/login', credentials).then((r) => r.data),
  register: (payload) => apiClient.post('/register', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const complaintsApi = {
  submit: (formData, onUploadProgress) =>
    apiClient
      .post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data),
  getMyComplaints: (params = {}) =>
    apiClient.get('/complaints/my', { params }).then((r) => r.data),
  getAllComplaints: (params = {}) =>
    apiClient.get('/complaints', { params }).then((r) => r.data),
  getById: (id) =>
    apiClient.get(`/complaints/${id}`).then((r) => r.data),
  getEvidenceAccess: (id) =>
    apiClient.get(`/complaints/${id}/evidence`).then((r) => r.data),
  updateStatus: (id, payload) =>
    apiClient.put(`/complaints/status/${id}`, payload).then((r) => r.data),
};

export const CRIME_CATEGORIES = [
  'Theft & Burglary',
  'Cyber Crime',
  'Harassment & Assault',
  'Fraud & Financial Crime',
  'Missing Person',
  'Traffic & Road Incident',
  'Public Nuisance',
  'Property Damage',
  'General',
  'Other',
];

export const COMPLAINT_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export default apiClient;
