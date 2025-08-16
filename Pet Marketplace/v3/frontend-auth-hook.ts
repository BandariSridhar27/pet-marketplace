// frontend/src/hooks/useAuth.ts
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  is_verified: boolean;
  mfa_enabled: boolean;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export const useAuth = () => {
  const router = useRouter();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null
  });

  // Get current user
  const fetchUser = useCallback(async () => {
    try {
      const token = Cookies.get('access_token');
      if (!token) {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      const response = await api.get('/auth/me');
      setAuthState({
        user: response.data,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
    } catch (error) {
      // Token might be expired, try to refresh
      try {
        await refreshToken();
        // Retry fetching user after refresh
        const response = await api.get('/auth/me');
        setAuthState({
          user: response.data,
          isAuthenticated: true,
          isLoading: false,
          error: null
        });
      } catch (refreshError) {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Authentication failed'
        });
      }
    }
  }, []);

  // Refresh token
  const refreshToken = async () => {
    const refresh = Cookies.get('refresh_token');
    if (!refresh) throw new Error('No refresh token');

    const response = await api.post('/auth/refresh', {
      refresh_token: refresh
    });

    const { access_token, refresh_token } = response.data;
    
    // Update cookies
    Cookies.set('access_token', access_token, {
      expires: 1/48, // 30 minutes
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });
    
    Cookies.set('refresh_token', refresh_token, {
      expires: 7, // 7 days
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });
  };

  // Login
  const login = async (email: string, password: string) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);

      const response = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const { access_token, refresh_token, token_type } = response.data;

      if (token_type === 'mfa_required') {
        // Return MFA required status
        return { mfaRequired: true, tempToken: access_token };
      }

      // Store tokens
      Cookies.set('access_token', access_token, {
        expires: 1/48, // 30 minutes
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
      });
      
      Cookies.set('refresh_token', refresh_token, {
        expires: 7, // 7 days
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
      });

      // Fetch user data
      await fetchUser();
      
      return { success: true };
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Login failed');
    }
  };

  // Logout
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Even if logout fails, clear local state
    } finally {
      // Clear cookies
      Cookies.remove('access_token');
      Cookies.remove('refresh_token');
      
      // Clear state
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
      
      // Redirect to login
      router.push('/auth/signin');
    }
  };

  // Sign up
  const signup = async (data: {
    email: string;
    name: string;
    password: string;
    phone?: string;
    role?: string;
  }) => {
    try {
      const response = await api.post('/auth/signup', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'Signup failed');
    }
  };

  // Verify MFA
  const verifyMFA = async (code: string, tempToken: string) => {
    try {
      const response = await api.post('/auth/mfa/verify', 
        { code },
        { headers: { Authorization: `Bearer ${tempToken}` } }
      );

      const { access_token, refresh_token } = response.data;

      // Store tokens
      Cookies.set('access_token', access_token, {
        expires: 1/48,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
      });
      
      Cookies.set('refresh_token', refresh_token, {
        expires: 7,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production'
      });

      // Fetch user data
      await fetchUser();
      
      return { success: true };
    } catch (error: any) {
      throw new Error(error.response?.data?.detail || 'MFA verification failed');
    }
  };

  // Initialize auth check
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return {
    ...authState,
    login,
    logout,
    signup,
    verifyMFA,
    refreshToken,
    refetchUser: fetchUser
  };
};