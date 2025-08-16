import React, { useState } from 'react';
import { Shield, User, Lock, Mail, Phone, Check, AlertCircle, ArrowRight, Key, Smartphone } from 'lucide-react';

const AuthFlowDemo = () => {
  const [currentStep, setCurrentStep] = useState('overview');
  const [demoData, setDemoData] = useState({
    email: 'demo@petpals.com',
    password: 'DemoPass@123',
    name: 'Demo User',
    phone: '+91 98765 43210'
  });

  // Phase 1 Features Overview
  const features = [
    {
      icon: Key,
      title: 'Secure Authentication',
      description: 'JWT-based auth with refresh tokens',
      status: 'completed'
    },
    {
      icon: Shield,
      title: 'Multi-Factor Authentication',
      description: 'TOTP-based 2FA with backup codes',
      status: 'completed'
    },
    {
      icon: Lock,
      title: 'Password Security',
      description: 'Entropy validation & bcrypt hashing',
      status: 'completed'
    },
    {
      icon: Mail,
      title: 'Email Verification',
      description: 'Secure email verification flow',
      status: 'completed'
    },
    {
      icon: Phone,
      title: 'SMS Integration',
      description: 'OTP delivery via Twilio',
      status: 'completed'
    },
    {
      icon: User,
      title: 'Role-Based Access',
      description: 'Buyer, Breeder, Seller, Admin roles',
      status: 'completed'
    }
  ];

  const flows = [
    {
      id: 'signup',
      title: 'Sign Up Flow',
      steps: [
        'User enters details (email, name, password)',
        'Real-time password entropy validation',
        'Account creation with role selection',
        'Verification email sent',
        'User verifies email',
        'First login prompts MFA setup'
      ]
    },
    {
      id: 'signin',
      title: 'Sign In Flow',
      steps: [
        'User enters credentials',
        'System validates credentials',
        'If MFA enabled, request TOTP code',
        'Verify TOTP or backup code',
        'Issue JWT access & refresh tokens',
        'Redirect to role-specific dashboard'
      ]
    },
    {
      id: 'mfa',
      title: 'MFA Setup Flow',
      steps: [
        'Verify password for security',
        'Generate TOTP secret',
        'Display QR code for scanning',
        'User adds to authenticator app',
        'Verify setup with 6-digit code',
        'Generate and display backup codes'
      ]
    },
    {
      id: 'reset',
      title: 'Password Reset Flow',
      steps: [
        'User requests password reset',
        'System sends reset email',
        'User clicks reset link',
        'New password with entropy check',
        'Password updated in database',
        'Redirect to sign in'
      ]
    }
  ];

  const endpoints = [
    { method: 'POST', path: '/api/v1/auth/signup', desc: 'Create new account' },
    { method: 'POST', path: '/api/v1/auth/login', desc: 'Sign in user' },
    { method: 'POST', path: '/api/v1/auth/verify-email', desc: 'Verify email address' },
    { method: 'POST', path: '/api/v1/auth/mfa/setup', desc: 'Initialize MFA setup' },
    { method: 'POST', path: '/api/v1/auth/mfa/confirm', desc: 'Confirm MFA setup' },
    { method: 'POST', path: '/api/v1/auth/mfa/verify', desc: 'Verify MFA code' },
    { method: 'POST', path: '/api/v1/auth/refresh', desc: 'Refresh access token' },
    { method: 'POST', path: '/api/v1/auth/logout', desc: 'Logout and blacklist token' },
    { method: 'POST', path: '/api/v1/auth/password-reset', desc: 'Request password reset' },
    { method: 'POST', path: '/api/v1/auth/check-password-strength', desc: 'Check password entropy' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🐾 PetPals Authentication System
          </h1>
          <p className="text-xl text-gray-600">
            Phase 1: Complete Authentication Implementation
          </p>
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {['overview', 'features', 'flows', 'api', 'demo'].map((tab) => (
            <button
              key={tab}
              onClick={() => setCurrentStep(tab)}
              className={`px-6 py-3 rounded-lg font-medium capitalize transition-all ${
                currentStep === tab
                  ? 'bg-purple-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-purple-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview */}
        {currentStep === 'overview' && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Phase 1 Complete ✅</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">What's Implemented</h3>
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Complete authentication API with FastAPI
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    JWT tokens with refresh mechanism
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Multi-factor authentication (TOTP)
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Password entropy validation
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Email & SMS services
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Rate limiting middleware
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Docker configuration
                  </li>
                  <li className="flex items-center">
                    <Check className="w-5 h-5 text-green-500 mr-2" />
                    Frontend auth components
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-4">Tech Stack Used</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700">Backend</h4>
                    <p className="text-sm text-gray-600">
                      Python, FastAPI, SQLAlchemy, PostgreSQL, Redis, JWT, Bcrypt, Alembic
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Frontend</h4>
                    <p className="text-sm text-gray-600">
                      Next.js, React, TypeScript, Tailwind CSS, Axios, js-cookie
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">Services</h4>
                    <p className="text-sm text-gray-600">
                      Email (SMTP), SMS (Twilio), File Storage (AWS S3), Payments (Razorpay)
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700">DevOps</h4>
                    <p className="text-sm text-gray-600">
                      Docker, Docker Compose, Nginx, GitHub Actions (CI/CD ready)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features */}
        {currentStep === 'features' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    Completed
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* Flows */}
        {currentStep === 'flows' && (
          <div className="grid md:grid-cols-2 gap-6">
            {flows.map((flow) => (
              <div key={flow.id} className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 text-purple-700">{flow.title}</h3>
                <div className="space-y-3">
                  {flow.steps.map((step, index) => (
                    <div key={index} className="flex items-start">
                      <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-purple-700">{index + 1}</span>
                      </div>
                      <p className="text-gray-700">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* API Endpoints */}
        {currentStep === 'api' && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-purple-500 to-pink-500">
              <h2 className="text-2xl font-bold text-white">API Endpoints</h2>
              <p className="text-purple-100 mt-2">All authentication endpoints are implemented and tested</p>
            </div>
            
            <div className="p-6">
              <div className="space-y-3">
                {endpoints.map((endpoint, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded text-sm font-mono font-medium ${
                        endpoint.method === 'POST' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {endpoint.method}
                      </span>
                      <code className="text-sm font-mono text-gray-700">{endpoint.path}</code>
                    </div>
                    <p className="text-gray-600">{endpoint.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Demo */}
        {currentStep === 'demo' && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold mb-6">Try the Demo</h2>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-800 font-medium">Demo Instructions</p>
                  <p className="text-blue-700 text-sm mt-1">
                    The authentication system is fully functional. To test it:
                  </p>
                  <ol className="list-decimal list-inside text-blue-700 text-sm mt-2 space-y-1">
                    <li>Run the application using Docker Compose</li>
                    <li>Navigate to http://localhost:3000/auth/signup</li>
                    <li>Create an account with a strong password (50+ bits entropy)</li>
                    <li>Check your email for verification (or check logs if email not configured)</li>
                    <li>Sign in and set up MFA</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="border-2 border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold mb-4">Test Credentials</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Email</label>
                    <p className="font-mono">{demoData.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Password</label>
                    <p className="font-mono">{demoData.password}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Name</label>
                    <p className="font-mono">{demoData.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Phone</label>
                    <p className="font-mono">{demoData.phone}</p>
                  </div>
                </div>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold mb-4">Password Requirements</h3>
                <ul className="space-y-2">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Minimum 8 characters
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Uppercase & lowercase letters
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Numbers & special characters
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Minimum 50 bits entropy
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    Real-time strength feedback
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button 
                onClick={() => window.open('http://localhost:3000/auth/signup', '_blank')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center"
              >
                Launch Demo
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthFlowDemo;