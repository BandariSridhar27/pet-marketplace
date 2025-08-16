'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function SignInPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // MFA states
  const [showMFA, setShowMFA] = useState(false);
  const [mfaEmail, setMfaEmail] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(0);
  const [canResendOtp, setCanResendOtp] = useState(false);

  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // OTP Timer Effect
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showMFA && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(timer => timer - 1);
      }, 1000);
    } else if (otpTimer === 0 && showMFA) {
      setCanResendOtp(true);
    }
    
    return () => clearInterval(interval);
  }, [showMFA, otpTimer]);

  // Handle OTP input
  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
      
      // Auto-submit when all digits entered
      if (newOtp.every(digit => digit !== '') && newOtp.join('').length === 6) {
        handleMFAVerification(newOtp.join(''));
      }
    }
  };

  // Handle backspace
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Form validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    try {
      const result = await login(formData.email, formData.password, formData.rememberMe);
      
      if (result?.mfaRequired) {
        setShowMFA(true);
        setMfaEmail(formData.email);
        setMaskedPhone(result.maskedPhone || '');
        setOtpTimer(30);
        setCanResendOtp(false);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        setErrors({ general: 'Too many login attempts. Please try again later.' });
      } else if (error.response?.data?.detail) {
        setErrors({ general: error.response.data.detail });
      } else {
        setErrors({ general: 'An error occurred. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle MFA verification
  const handleMFAVerification = async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    if (code.length !== 6) return;
    
    setIsLoading(true);
    
    try {
      await authApi.verifyMFA({ email: mfaEmail, otp_code: code });
      toast.success('Login successful!');
      router.push('/breeder/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Invalid OTP code');
      setOtp(['', '', '', '', '', '']);
      const firstInput = document.getElementById('otp-0');
      if (firstInput) firstInput.focus();
    } finally {
      setIsLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOtp = async () => {
    setOtpTimer(30);
    setCanResendOtp(false);
    setOtp(['', '', '', '', '', '']);
    
    try {
      // In real app, call resend OTP endpoint
      toast.success('OTP resent successfully');
    } catch (error) {
      toast.error('Failed to resend OTP');
    }
  };

  // Handle forgot password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail.trim() || !/\S+@\S+\.\S+/.test(resetEmail)) {
      toast.error('Please enter a valid email');
      return;
    }
    
    setIsLoading(true);
    
    try {
      await authApi.requestPasswordReset(resetEmail);
      toast.success('Password reset link sent to your email');
      setShowForgotPassword(false);
      setResetEmail('');
    } catch (error) {
      toast.error('Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  // MFA Verification Modal
  if (showMFA) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🔐</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Enter Verification Code</h3>
            <p className="text-gray-600">
              Enter the 6-digit code from your authenticator app
              {maskedPhone && <span className="block text-sm mt-1">or sent to {maskedPhone}</span>}
            </p>
          </div>
          
          <div className="space-y-6">
            <div className="flex justify-between gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none transition-all"
                  disabled={isLoading}
                />
              ))}
            </div>
            
            {!canResendOtp && otpTimer > 0 && (
              <p className="text-center text-gray-500 text-sm">
                Resend code in {otpTimer}s
              </p>
            )}
            
            {canResendOtp && (
              <button
                type="button"
                onClick={handleResendOtp}
                className="block mx-auto text-purple-600 hover:text-purple-800 font-medium"
                disabled={isLoading}
              >
                Resend OTP
              </button>
            )}
            
            <button
              onClick={() => handleMFAVerification()}
              disabled={isLoading || otp.some(d => !d)}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Verifying...
                </>
              ) : (
                'Verify & Continue'
              )}
            </button>
            
            <div className="text-center space-y-2">
              <button
                type="button"
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Use backup code instead
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMFA(false);
                  setOtp(['', '', '', '', '', '']);
                }}
                className="block mx-auto text-sm text-gray-600 hover:text-gray-800"
              >
                Back to login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Forgot Password Modal
  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🔑</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Forgot Password?</h3>
            <p className="text-gray-600">Enter your email to reset your password</p>
          </div>
          
          <div className="space-y-6">
            <div>
              <input
                type="email"
                placeholder="Enter your email address"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none transition-all"
              />
            </div>
            
            <button
              onClick={handleForgotPassword}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Sending...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setResetEmail('');
              }}
              className="w-full text-purple-600 hover:text-purple-800 font-medium"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main Sign In Form
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Side - Branding */}
          <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 p-12 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 left-10 text-8xl animate-pulse">🐕</div>
              <div className="absolute top-32 right-20 text-6xl animate-bounce">🐈</div>
              <div className="absolute bottom-20 left-20 text-7xl animate-pulse">🐕‍🦺</div>
              <div className="absolute bottom-32 right-10 text-5xl animate-bounce">🐩</div>
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center mb-8">
                <span className="text-4xl mr-3">🐾</span>
                <h1 className="text-3xl font-bold">PetPals</h1>
              </div>
              
              <h2 className="text-4xl font-bold mb-6">Welcome Back!</h2>
              <p className="text-xl mb-8 opacity-90">Sign in to continue your pet adoption journey</p>
              
              <div className="space-y-6">
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h4 className="font-semibold">Secure Authentication</h4>
                    <p className="text-sm opacity-80">Enterprise-grade security with 2FA</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <span className="text-2xl">✅</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">AWBI Verified Breeders</h4>
                    <p className="text-sm opacity-80">100% authentic and certified</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <span className="text-2xl">💰</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Flexible Payments</h4>
                    <p className="text-sm opacity-80">EMI options available</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-12 p-6 bg-white bg-opacity-10 rounded-xl backdrop-blur-sm">
                <div className="flex items-center justify-between text-center">
                  <div>
                    <div className="text-2xl font-bold">50K+</div>
                    <div className="text-sm opacity-80">Happy Families</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">500+</div>
                    <div className="text-sm opacity-80">Verified Breeders</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">4.9★</div>
                    <div className="text-sm opacity-80">Average Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Side - Form */}
          <div className="p-12 bg-gray-50">
            <div className="max-w-md mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-gray-800 mb-2">Sign In to PetPals</h3>
                <p className="text-gray-600">Welcome back! Please sign in to continue</p>
              </div>
              
              {errors.general && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start">
                  <AlertCircle className="text-red-500 mr-2 flex-shrink-0" size={20} />
                  <p className="text-sm text-red-600">{errors.general}</p>
                </div>
              )}
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: '' });
                      }}
                      className={`w-full p-4 pl-12 border-2 rounded-xl focus:outline-none transition-all ${
                        errors.email ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-purple-400'
                      }`}
                      placeholder="Enter your email address"
                    />
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value });
                        if (errors.password) setErrors({ ...errors, password: '' });
                      }}
                      className={`w-full p-4 pl-12 pr-12 border-2 rounded-xl focus:outline-none transition-all ${
                        errors.password ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-purple-400'
                      }`}
                      placeholder="Enter your password"
                    />
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.rememberMe}
                      onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                      className="mr-2 w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm text-gray-600">Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-purple-600 hover:text-purple-800 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={20} />
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
                
                <div className="text-center">
                  <p className="text-gray-600">
                    Don't have an account?{' '}
                    <Link href="/auth/signup" className="text-purple-600 hover:text-purple-800 font-semibold">
                      Sign Up
                    </Link>
                  </p>
                </div>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-gray-50 text-gray-500">Or continue with</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    className="flex items-center justify-center py-3 px-4 border-2 border-gray-200 rounded-xl shadow-sm bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
                  >
                    <span className="text-xl mr-2">🔍</span>
                    Google
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center py-3 px-4 border-2 border-gray-200 rounded-xl shadow-sm bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all"
                  >
                    <span className="text-xl mr-2">📱</span>
                    Phone OTP
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}