// frontend/src/lib/api.ts
import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        // Try to refresh token
        const response = await axios.post(
          `${API_URL}/api/v1/auth/refresh`,
          { refresh_token: refreshToken }
        );

        const { access_token, refresh_token: newRefreshToken } = response.data;

        // Update cookies
        Cookies.set('access_token', access_token, {
          expires: 1/48, // 30 minutes
          sameSite: 'strict',
          secure: process.env.NODE_ENV === 'production'
        });
        
        Cookies.set('refresh_token', newRefreshToken, {
          expires: 7, // 7 days
          sameSite: 'strict',
          secure: process.env.NODE_ENV === 'production'
        });

        // Update the authorization header
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        window.location.href = '/auth/signin';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API methods
export const authAPI = {
  signup: (data: any) => api.post('/auth/signup', data),
  login: (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);
    return api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  },
  logout: () => api.post('/auth/logout'),
  verifyEmail: (token: string) => api.post('/auth/verify-email', { token }),
  setupMFA: (password: string) => api.post('/auth/mfa/setup', { password }),
  confirmMFA: (code: string, secret: string) => api.post('/auth/mfa/confirm', { code, secret }),
  verifyMFA: (code: string) => api.post('/auth/mfa/verify', { code }),
  requestPasswordReset: (email: string) => api.post('/auth/password-reset', { email }),
  confirmPasswordReset: (token: string, newPassword: string) => 
    api.post('/auth/password-reset/confirm', { token, new_password: newPassword }),
  checkPasswordStrength: (password: string) => 
    api.post('/auth/check-password-strength', { password }),
  getCurrentUser: () => api.get('/auth/me'),
};

export const breederAPI = {
  getDashboard: () => api.get('/breeders/dashboard'),
  createPet: (data: any) => api.post('/breeders/pets', data),
  updatePet: (id: number, data: any) => api.put(`/breeders/pets/${id}`, data),
  deletePet: (id: number) => api.delete(`/breeders/pets/${id}`),
  getAnalytics: () => api.get('/breeders/analytics'),
};

export const licenseAPI = {
  submit: (data: FormData) => api.post('/licenses/submit', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStatus: () => api.get('/licenses/status'),
  getPending: () => api.get('/licenses/admin/pending'),
  review: (id: number, data: any) => api.post(`/licenses/admin/${id}/review`, data),
};

export const paymentAPI = {
  createOrder: (data: any) => api.post('/payments/create-order', data),
  verifyPayment: (data: any) => api.post('/payments/verify', data),
  getEscrowStatus: (orderId: number) => api.get(`/payments/escrow/${orderId}`),
  releaseEscrow: (escrowId: number) => api.post(`/payments/escrow/${escrowId}/release`),
  disputeEscrow: (escrowId: number, reason: string) => 
    api.post(`/payments/escrow/${escrowId}/dispute`, { reason }),
};

export default api;