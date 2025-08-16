'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Smartphone, Mail, Copy, Download, CheckCircle, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function MFASetupPage() {
  const router = useRouter();
  const [mfaMethod, setMfaMethod] = useState('authenticator');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    // Enable MFA and get QR code
    enableMFA();
  }, []);

  const enableMFA = async () => {
    try {
      const response = await authApi.enableMFA();
      setQrCodeUrl(response.data.qr_code);
      setSecret(response.data.secret);
      setBackupCodes(response.data.backup_codes);
    } catch (error) {
      toast.error('Failed to initialize MFA setup');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      
      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`setup-otp-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleConfirmMFA = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      toast.error('Please enter a 6-digit code');
      return;
    }

    setIsLoading(true);
    
    try {
      await authApi.confirmMFA(otpCode);
      setSetupComplete(true);
      toast.success('MFA enabled successfully!');
      setTimeout(() => {
        router.push('/breeder/dashboard');
      }, 2000);
    } catch (error) {
      toast.error('Invalid code. Please try again.');
      setOtp(['', '', '', '', '', '']);
    } finally {
      setIsLoading(false);
    }
  };

  const copyBackupCodes = () => {
    const codesText = backupCodes.join('\n');
    navigator.clipboard.writeText(codesText);
    toast.success('Backup codes copied to clipboard');
  };

  const downloadBackupCodes = () => {
    const codesText = backupCodes.join('\n');
    const blob = new Blob([codesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'petpals-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup codes downloaded');
  };

  if (setupComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="text-6xl mb-4 animate-bounce">🎉</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">MFA Setup Complete!</h3>
          <p className="text-gray-600 mb-6">Your account is now secure with multi-factor authentication</p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-700">Redirecting to your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔐</div>
          <h3 className="text-3xl font-bold text-gray-800 mb-2">Secure Your Account</h3>
          <p className="text-gray-600">Set up multi-factor authentication for enhanced security</p>
        </div>

        <div className="space-y-6">
          {/* MFA Method Selection */}
          <div>
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Choose your preferred method:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  method: 'authenticator',
                  title: 'Authenticator App',
                  icon: <Smartphone size={32} />,
                  desc: 'Use Google Authenticator or similar app'
                },
                {
                  method: 'sms',
                  title: 'SMS Codes',
                  icon: <Mail size={32} />,
                  desc: 'Receive codes via text message'
                },
                {
                  method: 'email',
                  title: 'Email Codes',
                  icon: <Mail size={32} />,
                  desc: 'Receive codes via email'
                }
              ].map(({ method, title, icon, desc }) => (
                <button
                  key={method}
                  onClick={() => setMfaMethod(method)}
                  className={`p-6 rounded-xl border-2 transition-all text-center ${
                    mfaMethod === method
                      ? 'border-purple-400 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-center mb-2">{icon}</div>
                  <h5 className="font-semibold text-gray-800 mb-1">{title}</h5>
                  <p className="text-sm text-gray-600">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Backup Codes */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-center mb-4">
              <span className="text-2xl mr-3">⚠️</span>
              <h4 className="text-lg font-semibold text-gray-800">Backup Recovery Codes</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Save these codes in a safe place. You can use them to access your account if you lose your device.
            </p>
            <div className="grid grid-cols-2 gap-2 bg-white p-4 rounded-lg border">
              {backupCodes.map((code, index) => (
                <div key={index} className="font-mono text-sm bg-gray-50 p-2 rounded text-center">
                  {code}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={copyBackupCodes}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-all text-sm flex items-center justify-center"
              >
                <Copy size={16} className="mr-2" />
                Copy Codes
              </button>
              <button
                onClick={downloadBackupCodes}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-all text-sm flex items-center justify-center"
              >
                <Download size={16} className="mr-2" />
                Download
              </button>
            </div>
          </div>

          {/* Setup Instructions */}
          {mfaMethod === 'authenticator' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                <Shield className="mr-2" size={20} />
                Authenticator App Setup
              </h4>
              <div className="space-y-3 text-sm text-gray-700">
                <p>1. Download Google Authenticator, Authy, or similar app</p>
                <p>2. Scan this QR code with your authenticator app:</p>
                <div className="bg-white p-4 rounded-lg border text-center">
                  <div className="text-6xl mb-2">📱</div>
                  <p className="text-xs text-gray-500">QR Code would appear here</p>
                  <p className="text-xs text-gray-600 mt-2">Manual entry: {secret}</p>
                </div>
                <p>3. Enter the 6-digit code from your app below to verify setup</p>
              </div>
            </div>
          )}

          {/* OTP Verification */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3 text-center">
              Enter verification code to complete setup
            </label>
            <div className="flex justify-center gap-2 mb-4">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`setup-otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none transition-all"
                  disabled={isLoading}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => router.back()}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-all"
            >
              ← Back
            </button>
            <button
              onClick={handleConfirmMFA}
              disabled={isLoading || otp.some(d => !d)}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2" size={20} />
                  Complete Setup
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}