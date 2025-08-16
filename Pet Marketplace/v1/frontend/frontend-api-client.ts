import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management
export const TokenManager = {
  getAccessToken: () => Cookies.get('access_token'),
  getRefreshToken: () => Cookies.get('refresh_token'),
  setTokens: (accessToken: string, refreshToken: string) => {
    Cookies.set('access_token', accessToken, { expires: 1 }); // 1 day
    Cookies.set('refresh_token', refreshToken, { expires: 7 }); // 7 days
  },
  clearTokens: () => {
    Cookies.remove('access_token');
    Cookies.remove('refresh_token');
  },
};

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = TokenManager.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = TokenManager.getRefreshToken();
        if (refreshToken) {
          const response = await authApi.refreshToken(refreshToken);
          TokenManager.setTokens(response.data.access_token, response.data.refresh_token);
          originalRequest.headers.Authorization = `Bearer ${response.data.access_token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        TokenManager.clearTokens();
        window.location.href = '/auth/signin';
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response?.data?.detail) {
      toast.error(error.response.data.detail);
    } else if (error.message) {
      toast.error(error.message);
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  signup: (data: {
    email: string;
    name: string;
    password: string;
    phone?: string;
    role: string;
  }) => apiClient.post('/auth/signup', data),

  login: (data: { email: string; password: string; remember_me?: boolean }) =>
    apiClient.post('/auth/login', data),

  verifyMFA: (data: { email: string; otp_code: string }) =>
    apiClient.post('/auth/mfa/verify', data),

  enableMFA: () => apiClient.post('/auth/mfa/enable'),

  confirmMFA: (otpCode: string) =>
    apiClient.post('/auth/mfa/confirm', { otp_code: otpCode }),

  refreshToken: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refresh_token: refreshToken }),

  requestPasswordReset: (email: string) =>
    apiClient.post('/auth/password/reset-request', { email }),

  resetPassword: (token: string, newPassword: string) =>
    apiClient.post(`/auth/password/reset/${token}`, { new_password: newPassword }),

  logout: () => apiClient.post('/auth/logout'),
};

// Breeder API
export const breederApi = {
  getDashboard: () => apiClient.get('/breeders/dashboard'),

  getProfile: () => apiClient.get('/breeders/profile'),

  updateProfile: (data: any) => apiClient.put('/breeders/profile', data),

  getPets: (params?: {
    status?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get('/breeders/pets', { params }),

  createPet: (data: any) => apiClient.post('/breeders/pets', data),

  updatePet: (petId: number, data: any) =>
    apiClient.put(`/breeders/pets/${petId}`, data),

  deletePet: (petId: number) => apiClient.delete(`/breeders/pets/${petId}`),

  uploadPetImages: (petId: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return apiClient.post(`/breeders/pets/${petId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getOrders: (params?: {
    status?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get('/breeders/orders', { params }),

  getAnalytics: (period: string = '30days') =>
    apiClient.get('/breeders/analytics', { params: { period } }),

  uploadLicense: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/breeders/license/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Pet API (Public)
export const petApi = {
  searchPets: (params?: {
    q?: string;
    breed?: string;
    min_price?: number;
    max_price?: number;
    location?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get('/pets', { params }),

  getPetDetails: (petId: number) => apiClient.get(`/pets/${petId}`),

  getBreeds: () => apiClient.get('/pets/breeds'),

  getLocations: () => apiClient.get('/pets/locations'),
};

// Order API
export const orderApi = {
  createOrder: (data: {
    pet_id: number;
    payment_method: string;
    emi_months?: number;
  }) => apiClient.post('/orders', data),

  getMyOrders: (params?: {
    status?: string;
    skip?: number;
    limit?: number;
  }) => apiClient.get('/orders/my-orders', { params }),

  getOrderDetails: (orderId: number) => apiClient.get(`/orders/${orderId}`),

  updatePayment: (orderId: number, paymentData: any) =>
    apiClient.post(`/orders/${orderId}/payment`, paymentData),

  cancelOrder: (orderId: number) => apiClient.post(`/orders/${orderId}/cancel`),
};

// Review API
export const reviewApi = {
  createReview: (data: {
    pet_id?: number;
    breeder_id?: number;
    rating: number;
    comment?: string;
  }) => apiClient.post('/reviews', data),

  getReviews: (params: {
    pet_id?: number;
    breeder_id?: number;
    skip?: number;
    limit?: number;
  }) => apiClient.get('/reviews', { params }),

  updateReview: (reviewId: number, data: any) =>
    apiClient.put(`/reviews/${reviewId}`, data),

  deleteReview: (reviewId: number) => apiClient.delete(`/reviews/${reviewId}`),
};

// User API
export const userApi = {
  getProfile: () => apiClient.get('/users/me'),

  updateProfile: (data: any) => apiClient.put('/users/me', data),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getWishlist: () => apiClient.get('/users/wishlist'),

  addToWishlist: (petId: number) => apiClient.post(`/users/wishlist/${petId}`),

  removeFromWishlist: (petId: number) =>
    apiClient.delete(`/users/wishlist/${petId}`),

  getNotifications: () => apiClient.get('/users/notifications'),

  markNotificationRead: (notificationId: number) =>
    apiClient.put(`/users/notifications/${notificationId}/read`),
};

// Helper function to handle API errors
export const handleApiError = (error: any): string => {
  if (error.response?.data?.detail) {
    if (typeof error.response.data.detail === 'string') {
      return error.response.data.detail;
    } else if (error.response.data.detail.message) {
      return error.response.data.detail.message;
    }
  }
  return error.message || 'An unexpected error occurred';
};

export default apiClient;