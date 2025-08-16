'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, TokenManager } from '@/lib/api';
import toast from 'react-hot-toast';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar?: string;
  is_verified: boolean;
  mfa_enabled: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<any>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  verifyMFA: (email: string, otpCode: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface SignupData {
  email: string;
  name: string;
  password: string;
  phone?: string;
  role: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = TokenManager.getAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        TokenManager.clearTokens();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      TokenManager.clearTokens();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    try {
      const response = await authApi.login({ email, password, remember_me: rememberMe });
      const data = response.data;

      // Check if MFA is required
      if (data.token_type === 'mfa_required') {
        return {
          mfaRequired: true,
          tempToken: data.access_token,
          maskedPhone: data.masked_phone,
        };
      }

      // Set tokens
      TokenManager.setTokens(data.access_token, data.refresh_token);

      // Get user data
      await refreshUser();

      toast.success('Login successful!');
      
      // Redirect based on role
      if (user?.role === 'breeder') {
        router.push('/breeder/dashboard');
      } else {
        router.push('/dashboard');
      }

      return { success: true };
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  const verifyMFA = async (email: string, otpCode: string) => {
    try {
      const response = await authApi.verifyMFA({ email, otp_code: otpCode });
      const data = response.data;

      // Set tokens
      TokenManager.setTokens(data.access_token, data.refresh_token);

      // Get user data
      await refreshUser();

      toast.success('MFA verification successful!');

      // Redirect based on role
      if (user?.role === 'breeder') {
        router.push('/breeder/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Invalid OTP code';
      toast.error(message);
      throw error;
    }
  };

  const signup = async (data: SignupData) => {
    try {
      await authApi.signup(data);
      toast.success('Account created successfully! Please check your email to verify your account.');
      router.push('/auth/signin');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Signup failed';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      TokenManager.clearTokens();
      setUser(null);
      router.push('/');
      toast.success('Logged out successfully');
    }
  };

  const refreshUser = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/me`, {
        headers: {
          Authorization: `Bearer ${TokenManager.getAccessToken()}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        verifyMFA,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}