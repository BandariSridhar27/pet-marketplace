'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, Phone, Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface PasswordAnalysis {
  entropy: number;
  strength: string;
  color: string;
  feedback: string[];
}

export default function SignUpPage() {
  const router = useRouter();
  const { signup } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'buyer',
    agreeToTerms: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Password entropy states
  const [passwordAnalysis, setPasswordAnalysis] = useState<PasswordAnalysis>({
    entropy: 0,
    strength: '',
    color: '',
    feedback: [],
  });

  // Calculate password entropy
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
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (formData.userType !== 'buyer' && !formData.phone.trim()) {
      newErrors.phone = 'Phone number is required for breeders and sellers';
    }
    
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
    
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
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
      await signup({
        email: formData.email,
        name: formData.name,
        password: formData.password,
        phone: formData.phone || undefined,
        role: formData.userType,
      });
    } catch (error: any) {
      if (error.response?.data?.detail) {
        if (typeof error.response.data.detail === 'object' && error.response.data.detail.feedback) {
          setErrors({ password: error.response.data.detail.feedback.join(', ') });
        } else {
          setErrors({ general: error.response.data.detail });
        }
      } else {
        setErrors({ general: 'An error occurred. Please try again.' });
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
              
              <h2 className="text-4xl font-bold mb-6">Join Our Secure Family!</h2>
              <p className="text-xl mb-8 opacity-90">Create a secure account with enterprise-grade protection</p>
              
              <div className="space-y-6">
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <span className="text-2xl">🔐</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Multi-Factor Authentication</h4>
                    <p className="text-sm opacity-80">Enhanced security with 2FA/MFA</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <span className="text-2xl">🛡️</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Password Entropy Analysis</h4>
                    <p className="text-sm opacity-80">Real-time password strength validation</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <span className="text-2xl">🔑</span>
                  </div>
                  <div>
                    <h4 className="font-semibold">Backup Recovery Codes</h4>
                    <p className="text-sm opacity-80">Never lose access to your account</p>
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
              </div>
              
              <div className="mt-12 p-6 bg-white bg-opacity-10 rounded-xl backdrop-blur-sm">
                <div className="flex items-center justify-between text-center">
                  <div>
                    <div className="text-2xl font-bold">99.9%</div>
                    <div className="text-sm opacity-80">Uptime</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">256-bit</div>
                    <div className="text-sm opacity-80">Encryption</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">24/7</div>
                    <div className="text-sm opacity-80">Security</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Side - Form */}
          <div className="p-12 bg-gray-50">
            <div className="max-w-md mx-auto">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-gray-800 mb-2">Create Secure Account</h3>
                <p className="text-gray-600">Join with enterprise-grade security</p>
              </div>
              
              {errors.general && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start">
                  <AlertCircle className="text-red-500 mr-2 flex-shrink-0" size={20} />
                  <p className="text-sm text-red-600">{errors.general}</p>
                </div>
              )}
              
              {/* User Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Account Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { type: 'buyer', label: 'Pet Lover', icon: '🏠' },
                    { type: 'breeder', label: 'Breeder', icon: '🏆' },
                    { type: 'seller', label: 'Seller', icon: '🏪' }
                  ].map(({ type, label, icon }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({ ...formData, userType: type })}
                      className={`p-3 rounded-xl border-2 transition-all text-center ${
                        formData.userType === type
                          ? 'border-purple-400 bg-purple-50 text-purple-600'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{icon}</div>
                      <div className="text-xs font-medium">{label}</div>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: '' });
                      }}
                      className={`w-full p-4 pl-12 border-2 rounded-xl focus:outline-none transition-all ${
                        errors.name ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-purple-400'
                      }`}
                      placeholder="Enter your full name"
                    />
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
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
                
                {formData.userType !== 'buyer' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                    <div className="relative">
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: '' });
                        }}
                        className={`w-full p-4 pl-12 border-2 rounded-xl focus:outline-none transition-all ${
                          errors.phone ? 'border-red-400 focus:border-red-400' : 'border-gray-200 focus:border-purple-400'
                        }`}
                        placeholder="Enter your phone number"
                      />
                      <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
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
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password *</label>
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
                    <span className="text-2xl mr-3">🔐</span>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2">Multi-Factor Authentication</h4>
                      <p className="text-sm text-gray-600">Your account will be protected with MFA for enhanced security.</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="flex items-start">
                    <input
                      type="checkbox"
                      checked={formData.agreeToTerms}
                      onChange={(e) => {
                        setFormData({ ...formData, agreeToTerms: e.target.checked });
                        if (errors.agreeToTerms) setErrors({ ...errors, agreeToTerms: '' });
                      }}
                      className="mr-3 mt-1 w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm text-gray-600">
                      By creating an account, you agree to our{' '}
                      <button type="button" className="text-purple-600 hover:underline">Terms of Service</button>
                      {' '}and{' '}
                      <button type="button" className="text-purple-600 hover:underline">Privacy Policy</button>
                    </span>
                  </label>
                  {errors.agreeToTerms && <p className="text-red-500 text-sm mt-1">{errors.agreeToTerms}</p>}
                </div>
                
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || passwordAnalysis.entropy < 50}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={20} />
                      Creating Account...
                    </>
                  ) : (
                    'Create Secure Account'
                  )}
                </button>
                
                <div className="text-center">
                  <p className="text-gray-600">
                    Already have an account?{' '}
                    <Link href="/auth/signin" className="text-purple-600 hover:text-purple-800 font-semibold">
                      Sign In
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}