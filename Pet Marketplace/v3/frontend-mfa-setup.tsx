import React, { useState } from 'react';
import { Shield, Copy, Check, Loader, AlertCircle, Download, Eye, EyeOff } from 'lucide-react';

const MFASetupPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [mfaData, setMfaData] = useState({
    secret: '',
    qrCode: '',
    backupCodes: []
  });
  const [copiedCodes, setCopiedCodes] = useState([]);

  // Step 1: Verify password and get MFA data
  const handlePasswordVerification = async () => {
    if (!password) {
      setErrors({ password: 'Password is required' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // Simulating API call
      const response = await fetch('/api/v1/auth/mfa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to setup MFA');
      }

      setMfaData({
        secret: data.secret,
        qrCode: data.qr_code,
        backupCodes: data.backup_codes
      });
      setCurrentStep(2);
    } catch (error) {
      setErrors({ password: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Verify MFA setup
  const handleMfaConfirmation = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setErrors({ code: 'Please enter a 6-digit code' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/v1/auth/mfa/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          code: verificationCode,
          secret: mfaData.secret
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Invalid verification code');
      }

      // Update backup codes with the confirmed ones
      setMfaData(prev => ({ ...prev, backupCodes: data.backup_codes }));
      setCurrentStep(4);
    } catch (error) {
      setErrors({ code: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  // Copy backup code
  const copyBackupCode = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedCodes(prev => [...prev, index]);
    setTimeout(() => {
      setCopiedCodes(prev => prev.filter(i => i !== index));
    }, 2000);
  };

  // Download backup codes
  const downloadBackupCodes = () => {
    const content = `PetPals Marketplace - MFA Backup Codes
Generated: ${new Date().toLocaleString()}

IMPORTANT: Keep these codes safe. Each code can only be used once.

${mfaData.backupCodes.map((code, i) => `${i + 1}. ${code}`).join('\n')}

If you lose access to your authenticator app, you can use one of these codes to sign in.`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'petpals-mfa-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Progress indicator
  const ProgressSteps = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((step) => (
        <React.Fragment key={step}>
          <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
            currentStep >= step
              ? 'bg-purple-500 border-purple-500 text-white'
              : 'bg-white border-gray-300 text-gray-400'
          }`}>
            {currentStep > step ? <Check className="w-5 h-5" /> : step}
          </div>
          {step < 4 && (
            <div className={`w-16 h-0.5 ${
              currentStep > step ? 'bg-purple-500' : 'bg-gray-300'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Set Up Two-Factor Authentication</h1>
          <p className="text-gray-600">Add an extra layer of security to your account</p>
        </div>

        <ProgressSteps />

        {/* Step 1: Password Verification */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Verify Your Identity</h2>
              <p className="text-gray-600">Enter your password to continue with MFA setup</p>
            </div>

            {errors.password && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center text-red-700">
                <AlertCircle className="w-5 h-5 mr-2" />
                {errors.password}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              onClick={handlePasswordVerification}
              disabled={isLoading || !password}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Continue to Setup'
              )}
            </button>
          </div>
        )}

        {/* Step 2: QR Code Scan */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Scan QR Code</h2>
              <p className="text-gray-600">Use your authenticator app to scan this QR code</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex flex-col items-center">
                {mfaData.qrCode && (
                  <img 
                    src={mfaData.qrCode} 
                    alt="MFA QR Code" 
                    className="w-64 h-64 mb-4"
                  />
                )}
                
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Can't scan? Enter this code manually:</p>
                  <div className="bg-white rounded-lg px-4 py-2 font-mono text-sm break-all">
                    {mfaData.secret}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4">
              <h3 className="font-semibold text-blue-800 mb-2">Recommended Authenticator Apps:</h3>
              <ul className="space-y-1 text-sm text-blue-700">
                <li>• Google Authenticator</li>
                <li>• Microsoft Authenticator</li>
                <li>• Authy</li>
                <li>• 1Password</li>
              </ul>
            </div>

            <button
              onClick={() => setCurrentStep(3)}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              I've Added the Account
            </button>
          </div>
        )}

        {/* Step 3: Verify Setup */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Verify Setup</h2>
              <p className="text-gray-600">Enter the 6-digit code from your authenticator app</p>
            </div>

            {errors.code && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center text-red-700">
                <AlertCircle className="w-5 h-5 mr-2" />
                {errors.code}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Verification Code</label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 6) setVerificationCode(value);
                }}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-colors text-center text-2xl font-mono tracking-wider"
                placeholder="000000"
                maxLength="6"
              />
            </div>

            <button
              onClick={handleMfaConfirmation}
              disabled={isLoading || verificationCode.length !== 6}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Enable MFA'
              )}
            </button>

            <button
              onClick={() => setCurrentStep(2)}
              className="w-full text-purple-600 hover:text-purple-700 font-medium"
            >
              Back to QR Code
            </button>
          </div>
        )}

        {/* Step 4: Backup Codes */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">MFA Enabled Successfully!</h2>
              <p className="text-gray-600">Save these backup codes in a secure place</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-sm text-yellow-800">
                <strong>Important:</strong> Each backup code can only be used once. Store them securely and never share them with anyone.
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-800">Backup Codes</h3>
                <button
                  onClick={downloadBackupCodes}
                  className="flex items-center text-purple-600 hover:text-purple-700 font-medium text-sm"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {mfaData.backupCodes.map((code, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-white rounded-lg px-4 py-2"
                  >
                    <code className="font-mono text-sm">{code}</code>
                    <button
                      onClick={() => copyBackupCode(code, index)}
                      className="ml-2 text-gray-400 hover:text-gray-600"
                    >
                      {copiedCodes.includes(index) ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => window.location.href = '/dashboard'}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Continue to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MFASetupPage;