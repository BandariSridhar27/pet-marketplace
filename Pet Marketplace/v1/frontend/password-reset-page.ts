'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Lock, Eye, EyeOff, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface PasswordAnalysis {
  entropy: number;
  strength: string;
  color: string;
  feedback: string[];
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetComplete, setResetComplete] = useState(false);

  // Password entropy states
  const [passwordAnalysis, setPasswordAnalysis] = useState<PasswordAnalysis>({
    entropy: 0,
    strength: '',
    color: '',
    feedback: [],
  });

  // Calculate password entropy (same logic as signup)
  const calculatePasswordEntropy = (pwd: string): PasswordAnalysis => {
    if (!pwd) return { entropy: 0, strength: '', color: '', feedback: [] };
    
    let charset = 0;
    const feedback: string[] = [];
    
    // Character set analysis
    const hasLowercase = /[a-z]/.test(pwd);
    const hasUppercase = /[A-Z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    const hasSpecial = /[^a-zA-Z0-9]/.test(pwd);
    
    if (hasLowercase) charset += 26;
    if (hasUppercase) charset += 26;
    if (hasNumbers) charset += 10;
    if (hasSpecial) charset += 32;
    
    // Calculate entropy: log2(charset^length)
    const entropy = Math.log2(Math.pow(charset, pwd.length));
    
    // Length bonus
    const lengthBonus = Math.min(pwd.length / 12, 1);
    const adjustedEntropy = entropy * lengthBonus;
    
    // Determine strength
    let strength = '';
    let color = '';
    
    if (adjustedEntropy < 25) {
      strength = 'Very Weak';
      color = 'text-red-600';
    } else if (adjustedEntropy < 50) {
      strength = 'Weak';
      color = 'text-orange-600';
    } else if (adjustedEntropy < 75) {
      strength = 'Fair';
      color = 'text-yellow-600';
    } else if (adjustedEntropy < 100) {
      strength = 'Good';
      color = 'text-blue-600';
    } else {
      strength = 'Excellent';
      color = 'text-green-600';
    }
    
    // Generate feedback
    if (pwd.length < 8) {
      feedback.push('Use at least 8 characters');
    } else if (pwd.length >= 12) {
      feedback.push('✅ Great length!');
    }
    
    if (!hasLowercase) {
      feedback.push('Add lowercase letters');
    } else {
      feedback.push('✅ Has lowercase letters');
    }
    
    if (!hasUppercase) {
      feedback.push('Add uppercase letters');
    } else {
      feedback.push('✅ Has uppercase letters');
    }
    
    if (!hasNumbers) {
      feedback.push('Add numbers');
    } else {
      feedback.push('✅ Has numbers');
    }
    
    if (!hasSpecial) {
      feedback.push('Add special characters (!@#$%^&*)');
    } else {
      feedback.push('✅ Has special characters');
    }
    
    // Check for common patterns
    if (/(.)\1{2,}/.test(pwd)) {
      feedback.push('⚠️ Avoid repeating characters');
    }
    
    const commonPatterns = ['123', 'abc', 'qwe', 'pass', 'admin', 'password'];
    if (commonPatterns.some(pattern => pwd.toLowerCase().includes(pattern))) {
      feedback.push('⚠️ Avoid common patterns');
    }
    
    return { entropy: adjustedEntropy, strength, color, feedback };
  };

  // Update password analysis when password changes
  useEffect(() => {
    setPasswordAnalysis(calculatePasswordEntropy(formData.password));
  }, [formData.password]);

  // Form validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (passwordAnalysis.entropy < 50) {
      newErrors.password = 'Password is too weak. Please create a stronger password.';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      await authApi.resetPassword(token, formData.password);
      setResetComplete(true);
      toast.success('Password reset successfully!');
      setTimeout(() => {
        router.push('/auth/signin');
      }, 3000);
    } catch (error: any) {
      if (error.response?.data?.detail) {
        if (typeof error.response.data.detail === 'object' && error.response.data.detail.feedback) {
          setErrors({ password: error.response.data.detail.feedback.join(', ') });
        } else {
          setErrors({ general: error.response.data.detail });
        }
      } else {
        setErrors({ general: 'Failed to reset password. The link may be expired.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Password Strength Indicator Component
  const PasswordStrengthIndicator = () => {
    if (!formData.password) return null;
    
    const strengthPercentage = Math.min((passwordAnalysis.entropy / 100) * 100, 100);
    const barColor = passwordAnalysis.entropy < 25 ? 'bg-red-500' :
                     passwordAnalysis.entropy < 50 ? 'bg-orange-500' :
                     passwordAnalysis.entropy < 75 ? 'bg-yellow-500' :
                     passwordAnalysis.entropy < 100 ? 'bg-blue-500' : 'bg-green-500';
    
    return (
      <div className="mt-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-700">Password Strength</span>
          <span className={`text-xs font-medium ${passwordAnalysis.color}`}>
            {passwordAnalysis.strength} ({Math.round(passwordAnalysis.entropy)} bits)
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${strengthPercentage}%` }}
          />
        </div>
        {passwordAnalysis.feedback.length > 0 && (
          <div className="mt-2 space-y-1">
            {passwordAnalysis.feedback.map((tip, index) => (
              <p key={index} className="text-xs text-gray-600 flex items-center">
                {tip.includes('✅') ? (
                  <CheckCircle className="mr-1 text-green-500" size={12} />
                ) : tip.includes('⚠️') ? (
                  <AlertCircle className="mr-1 text-yellow-500" size={12} />
                ) : (
                  <XCircle className="mr-1 text-gray-400" size={12} />
                )}
                {tip.replace('✅', '').replace('⚠️', '').trim()}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (resetComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="text-6xl mb-4 animate-bounce">✅</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Password Reset Complete!</h3>
          <p className="text-gray-600 mb-6">Your password has been successfully reset.</p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-700">Redirecting to sign in page...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔐</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Reset Your Password</h3>
          <p className="text-gray-600">Create a new secure password for your account</p>
        </div>

        {errors.general && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start">
            <AlertCircle className="text-red-500 mr-2 flex-shrink-0" size={20} />
            <p className="text-sm text-red-600">{errors.general}</p>
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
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
                placeholder="Create a strong password"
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
            <PasswordStrengthIndicator />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => {
                  setFormData({ ...formData, confirmPassword: e.target.value });
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                }}
                className={`w-full p-4 pl-12 pr-12 border-2 rounded-xl focus:outline-none transition-all ${
                  errors.confirmPassword ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-purple-400'
                }`}
                placeholder="Confirm your password"
              />
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start">
              <span className="text-2xl mr-3">💡</span>
              <div className="text-sm text-gray-700">
                <p className="font-semibold mb-1">Tips for a strong password:</p>
                <ul className="space-y-1">
                  <li>• Use at least 12 characters</li>
                  <li>• Mix uppercase and lowercase letters</li>
                  <li>• Include numbers and special characters</li>
                  <li>• Avoid common words or patterns</li>
                  <li>• Don't reuse passwords from other sites</li>
                </ul>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || passwordAnalysis.entropy < 50}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin mr-2" size={20} />
                Resetting Password...
              </>
            ) : (
              'Reset Password'
            )}
          </button>

          <div className="text-center">
            <button
              onClick={() => router.push('/auth/signin')}
              className="text-purple-600 hover:text-purple-800 font-medium"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}