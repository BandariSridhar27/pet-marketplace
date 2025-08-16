import React, { useState, useEffect } from 'react';
import { 
  Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle, 
  Eye, Download, Shield, Camera, File, X, Search, Filter,
  Calendar, User, Building, MapPin, Phone, Mail, ChevronRight,
  RefreshCw, MessageSquare, Check, Ban, Info
} from 'lucide-react';

// Mock WebSocket for real-time updates
const mockWebSocket = {
  subscribers: [],
  emit: function(event, data) {
    this.subscribers.forEach(callback => callback({ event, data }));
  },
  subscribe: function(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }
};

// License Verification Component for Breeders
export function BreederLicenseUpload({ breederId, currentStatus = 'not_submitted' }) {
  const [uploadStatus, setUploadStatus] = useState(currentStatus);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState({
    licenseNumber: '',
    issueDate: '',
    expiryDate: '',
    issuingAuthority: ''
  });

  const handleFileUpload = (files) => {
    const newFiles = Array.from(files).map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      uploadDate: new Date().toISOString()
    }));
    setUploadedFiles([...uploadedFiles, ...newFiles]);
  };

  const submitForVerification = () => {
    if (uploadedFiles.length > 0 && additionalInfo.licenseNumber) {
      setUploadStatus('pending');
      // Simulate API call
      mockWebSocket.emit('license-submitted', { breederId, files: uploadedFiles, info: additionalInfo });
      setShowUploadModal(false);
    }
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      not_submitted: { color: 'bg-gray-100 text-gray-700', icon: AlertCircle, text: 'Not Submitted' },
      pending: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, text: 'Pending Review' },
      verified: { color: 'bg-green-100 text-green-700', icon: CheckCircle, text: 'Verified' },
      rejected: { color: 'bg-red-100 text-red-700', icon: XCircle, text: 'Rejected' },
      expired: { color: 'bg-orange-100 text-orange-700', icon: AlertCircle, text: 'Expired' }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        <Icon className="w-4 h-4 mr-1" />
        {config.text}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-purple-100 rounded-lg">
            <Shield className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">AWBI License Verification</h3>
            <p className="text-sm text-gray-600">Upload your breeder license for verification</p>
          </div>
        </div>
        <StatusBadge status={uploadStatus} />
      </div>

      {uploadStatus === 'not_submitted' && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h4 className="text-lg font-medium text-gray-800 mb-2">Upload License Documents</h4>
          <p className="text-sm text-gray-600 mb-4">
            Upload your AWBI breeder license and supporting documents
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium"
          >
            Upload Documents
          </button>
          <p className="text-xs text-gray-500 mt-4">
            Accepted formats: PDF, JPG, PNG (Max 5MB per file)
          </p>
        </div>
      )}

      {uploadStatus === 'pending' && (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800">Verification in Progress</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  Your documents are being reviewed by our admin team. This usually takes 24-48 hours.
                </p>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800 mb-3">Submitted Documents</h4>
            <div className="space-y-2">
              {uploadedFiles.map(file => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-700">{file.name}</span>
                  </div>
                  <span className="text-xs text-gray-500">Submitted</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {uploadStatus === 'verified' && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-800">License Verified</h4>
                <p className="text-sm text-green-700 mt-1">
                  Your AWBI breeder license has been verified and approved.
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <p className="text-sm text-gray-600">License Number</p>
              <p className="font-medium text-gray-800">AWBI/2024/BR/12345</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Valid Until</p>
              <p className="font-medium text-gray-800">Dec 31, 2025</p>
            </div>
          </div>
        </div>
      )}

      {uploadStatus === 'rejected' && (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-800">Verification Failed</h4>
                <p className="text-sm text-red-700 mt-1">
                  Your documents were rejected. Please review the feedback and resubmit.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-800 mb-2">Admin Feedback</h4>
            <p className="text-sm text-gray-600">
              The uploaded license image is not clear. Please upload a high-resolution scan of your AWBI license.
            </p>
          </div>
          
          <button
            onClick={() => setShowUploadModal(true)}
            className="w-full bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium"
          >
            Resubmit Documents
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Upload License Documents</h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* License Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">License Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">License Number *</label>
                    <input
                      type="text"
                      value={additionalInfo.licenseNumber}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, licenseNumber: e.target.value})}
                      className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                      placeholder="AWBI/XXXX/XX/XXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Issuing Authority *</label>
                    <input
                      type="text"
                      value={additionalInfo.issuingAuthority}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, issuingAuthority: e.target.value})}
                      className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                      placeholder="e.g., AWBI Regional Office"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Issue Date *</label>
                    <input
                      type="date"
                      value={additionalInfo.issueDate}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, issueDate: e.target.value})}
                      className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date *</label>
                    <input
                      type="date"
                      value={additionalInfo.expiryDate}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, expiryDate: e.target.value})}
                      className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Document Upload */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Upload Documents</h3>
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 transition-colors"
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileUpload(e.dataTransfer.files);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById('file-upload').click()}
                >
                  <input
                    id="file-upload"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                  />
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Drag and drop files here or click to browse</p>
                  <p className="text-sm text-gray-500">PDF, JPG, PNG (Max 5MB per file)</p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {uploadedFiles.map(file => (
                      <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <File className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-700">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setUploadedFiles(uploadedFiles.filter(f => f.id !== file.id))}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={submitForVerification}
                  disabled={uploadedFiles.length === 0 || !additionalInfo.licenseNumber}
                  className="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit for Verification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Admin License Verification Dashboard
export function AdminLicenseVerification() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applications, setApplications] = useState([
    {
      id: 1,
      breederId: 'BR001',
      breederName: 'Happy Tails Kennel',
      email: 'breeder@happytails.com',
      phone: '+91 9876543210',
      address: 'Mumbai, Maharashtra',
      submittedDate: '2024-01-15',
      status: 'pending',
      licenseNumber: 'AWBI/2024/MH/12345',
      issueDate: '2024-01-01',
      expiryDate: '2025-12-31',
      documents: [
        { name: 'awbi_license.pdf', size: '2.3 MB', type: 'application/pdf' },
        { name: 'facility_photos.jpg', size: '1.8 MB', type: 'image/jpeg' }
      ],
      notes: ''
    },
    {
      id: 2,
      breederId: 'BR002',
      breederName: 'Purrfect Paws Cattery',
      email: 'info@purrfectpaws.com',
      phone: '+91 9876543211',
      address: 'Delhi, NCR',
      submittedDate: '2024-01-14',
      status: 'pending',
      licenseNumber: 'AWBI/2024/DL/54321',
      issueDate: '2023-06-15',
      expiryDate: '2024-06-14',
      documents: [
        { name: 'breeder_license.pdf', size: '3.1 MB', type: 'application/pdf' }
      ],
      notes: ''
    }
  ]);

  const handleApprove = (applicationId) => {
    setApplications(applications.map(app => 
      app.id === applicationId ? { ...app, status: 'verified' } : app
    ));
    mockWebSocket.emit('license-approved', { applicationId });
    setSelectedApplication(null);
  };

  const handleReject = (applicationId, reason) => {
    setApplications(applications.map(app => 
      app.id === applicationId ? { ...app, status: 'rejected', rejectionReason: reason } : app
    ));
    mockWebSocket.emit('license-rejected', { applicationId, reason });
    setSelectedApplication(null);
  };

  const filteredApplications = applications.filter(app => {
    if (activeTab === 'all') return true;
    return app.status === activeTab;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    verified: applications.filter(a => a.status === 'verified').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">License Verification Admin</h1>
              <p className="text-sm text-gray-600 mt-1">Review and approve breeder license applications</p>
            </div>
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-lg">
                <FileText className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Verified</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.verified}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.rejected}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex space-x-1 p-1">
            {['all', 'pending', 'verified', 'rejected'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'pending' && stats.pending > 0 && (
                  <span className="ml-2 bg-white text-purple-500 px-2 py-0.5 rounded-full text-xs">
                    {stats.pending}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Applications</h3>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search applications..."
                    className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <button className="p-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedApplication(application)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Building className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">{application.breederName}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {application.email}
                          </span>
                          <span className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {application.address}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Submitted</p>
                        <p className="text-sm font-medium text-gray-800">{application.submittedDate}</p>
                      </div>
                      <StatusBadge status={application.status} />
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Application Detail Modal */}
      {selectedApplication && (
        <ApplicationDetailModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}

// Application Detail Modal Component
function ApplicationDetailModal({ application, onClose, onApprove, onReject }) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">License Application Review</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Breeder Information */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Breeder Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-800">{application.breederName}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-800">{application.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-800">{application.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Address</p>
                      <p className="font-medium text-gray-800">{application.address}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* License Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">License Details</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">License Number</p>
                    <p className="font-medium text-gray-800">{application.licenseNumber}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Issue Date</p>
                      <p className="font-medium text-gray-800">{application.issueDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Expiry Date</p>
                      <p className="font-medium text-gray-800">{application.expiryDate}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Documents */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Submitted Documents</h3>
              <div className="space-y-3">
                {application.documents.map((doc, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-8 h-8 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-800">{doc.name}</p>
                          <p className="text-sm text-gray-600">{doc.size}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Document Preview */}
              <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Click on a document to preview</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {application.status === 'pending' && (
            <div className="mt-8 flex justify-end space-x-3">
              <button
                onClick={() => setShowRejectModal(true)}
                className="px-6 py-3 border-2 border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-medium flex items-center"
              >
                <Ban className="w-4 h-4 mr-2" />
                Reject
              </button>
              <button
                onClick={() => onApprove(application.id)}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center"
              >
                <Check className="w-4 h-4 mr-2" />
                Approve
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Reject Application</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for rejecting this application. The breeder will receive this feedback.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows="4"
              className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
              placeholder="Enter rejection reason..."
            />
            <div className="mt-4 flex justify-end space-x-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onReject(application.id, rejectionReason);
                  setShowRejectModal(false);
                }}
                disabled={!rejectionReason.trim()}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Status Badge Component (shared)
function StatusBadge({ status }) {
  const statusConfig = {
    not_submitted: { color: 'bg-gray-100 text-gray-700', icon: AlertCircle, text: 'Not Submitted' },
    pending: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, text: 'Pending' },
    verified: { color: 'bg-green-100 text-green-700', icon: CheckCircle, text: 'Verified' },
    rejected: { color: 'bg-red-100 text-red-700', icon: XCircle, text: 'Rejected' },
    expired: { color: 'bg-orange-100 text-orange-700', icon: AlertCircle, text: 'Expired' }
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
      <Icon className="w-4 h-4 mr-1" />
      {config.text}
    </span>
  );
}

// Main component that demonstrates usage
export default function LicenseVerificationDemo() {
  const [view, setView] = useState('breeder'); // 'breeder' or 'admin'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* View Switcher for Demo */}
      <div className="bg-white border-b px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center space-x-4">
          <span className="text-sm text-gray-600">View as:</span>
          <button
            onClick={() => setView('breeder')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              view === 'breeder'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Breeder
          </button>
          <button
            onClick={() => setView('admin')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              view === 'admin'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Admin
          </button>
        </div>
      </div>

      {/* Content */}
      {view === 'breeder' ? (
        <div className="max-w-4xl mx-auto p-6">
          <BreederLicenseUpload breederId="BR001" currentStatus="not_submitted" />
        </div>
      ) : (
        <AdminLicenseVerification />
      )}
    </div>
  );
}