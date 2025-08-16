import React, { useState, useEffect } from 'react';
import { 
  Users, Package, DollarSign, AlertTriangle, Shield, TrendingUp,
  FileText, CheckCircle, XCircle, Clock, Search, Filter, Download,
  RefreshCw, Settings, Bell, BarChart3, PieChart, Calendar,
  MessageSquare, Eye, Ban, ChevronRight, Activity, ShoppingBag,
  UserCheck, UserX, MapPin, Phone, Mail, Star, ArrowUpDown,
  Truck, CreditCard, Home, LogOut, Menu, X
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

// Mock admin data
const mockAdminData = {
  stats: {
    totalUsers: 1543,
    activeUsers: 892,
    totalBreeders: 45,
    verifiedBreeders: 38,
    totalSellers: 23,
    totalOrders: 3456,
    activeOrders: 234,
    totalRevenue: 8945000,
    monthlyRevenue: 1250000,
    pendingComplaints: 12,
    resolvedComplaints: 156,
    escrowAmount: 450000
  },
  recentOrders: [
    {
      id: 'ORD001',
      type: 'pet',
      item: 'Golden Retriever',
      buyer: 'Rahul Sharma',
      seller: 'Happy Tails Kennel',
      amount: 35000,
      status: 'processing',
      date: '2024-01-20',
      paymentStatus: 'completed',
      escrowStatus: 'active'
    },
    {
      id: 'ORD002',
      type: 'product',
      item: 'Premium Dog Food',
      buyer: 'Priya Patel',
      seller: 'PetCare Essentials',
      amount: 1500,
      status: 'delivered',
      date: '2024-01-19',
      paymentStatus: 'completed',
      escrowStatus: null
    }
  ],
  pendingLicenses: [
    {
      id: 1,
      breederName: 'Royal Pets Breeding',
      email: 'royal@pets.com',
      phone: '+91 9876543210',
      submittedDate: '2024-01-18',
      licenseNumber: 'AWBI/2024/MH/98765',
      documents: ['license.pdf', 'facility_photos.jpg']
    },
    {
      id: 2,
      breederName: 'Elite Canines',
      email: 'elite@canines.com',
      phone: '+91 9876543211',
      submittedDate: '2024-01-17',
      licenseNumber: 'AWBI/2024/DL/12345',
      documents: ['awbi_certificate.pdf']
    }
  ],
  complaints: [
    {
      id: 1,
      orderId: 'ORD098',
      type: 'quality',
      complainant: 'Amit Kumar',
      against: 'Quick Pet Shop',
      status: 'pending',
      priority: 'high',
      date: '2024-01-19',
      description: 'Product quality not as described'
    },
    {
      id: 2,
      orderId: 'ORD076',
      type: 'delivery',
      complainant: 'Sneha Reddy',
      against: 'Pet Paradise',
      status: 'investigating',
      priority: 'medium',
      date: '2024-01-18',
      description: 'Delayed delivery without communication'
    }
  ],
  salesData: {
    daily: [
      { date: '2024-01-14', revenue: 125000, orders: 23 },
      { date: '2024-01-15', revenue: 89000, orders: 18 },
      { date: '2024-01-16', revenue: 156000, orders: 31 },
      { date: '2024-01-17', revenue: 134000, orders: 27 },
      { date: '2024-01-18', revenue: 178000, orders: 35 },
      { date: '2024-01-19', revenue: 145000, orders: 29 },
      { date: '2024-01-20', revenue: 198000, orders: 38 }
    ],
    categories: [
      { name: 'Dogs', revenue: 450000, percentage: 45 },
      { name: 'Cats', revenue: 250000, percentage: 25 },
      { name: 'Pet Food', revenue: 200000, percentage: 20 },
      { name: 'Accessories', revenue: 100000, percentage: 10 }
    ]
  }
};

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [realtimeData, setRealtimeData] = useState(mockAdminData);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(5);

  // Simulate real-time updates
  useEffect(() => {
    const unsubscribe = mockWebSocket.subscribe(({ event, data }) => {
      if (event === 'new_order') {
        setRealtimeData(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            totalOrders: prev.stats.totalOrders + 1,
            activeOrders: prev.stats.activeOrders + 1
          }
        }));
        setNotifications(prev => prev + 1);
      } else if (event === 'license_submitted') {
        setNotifications(prev => prev + 1);
      } else if (event === 'complaint_filed') {
        setRealtimeData(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            pendingComplaints: prev.stats.pendingComplaints + 1
          }
        }));
        setNotifications(prev => prev + 1);
      }
    });

    return unsubscribe;
  }, []);

  const StatCard = ({ title, value, change, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change && (
          <span className={`text-sm font-medium ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change > 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      <p className="text-sm text-gray-600 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );

  const SidebarItem = ({ icon: Icon, label, id, badge }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
        activeTab === id
          ? 'bg-purple-50 text-purple-600'
          : 'text-gray-600 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center space-x-3">
        <Icon className="w-5 h-5" />
        <span className="font-medium">{label}</span>
      </div>
      {badge && (
        <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </button>
  );

  const OrdersTable = () => (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search orders..."
                className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
              />
            </div>
            <button className="p-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Filter className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Item
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Buyer
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Seller
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {realtimeData.recentOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  #{order.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    order.type === 'pet' 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {order.type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {order.item}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {order.buyer}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {order.seller}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  ₹{order.amount.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    order.status === 'delivered' 
                      ? 'bg-green-100 text-green-700'
                      : order.status === 'processing'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-purple-600 hover:text-purple-900">
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const LicenseVerificationPanel = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Pending License Verifications</h3>
        <div className="space-y-3">
          {realtimeData.pendingLicenses.map((license) => (
            <div key={license.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-gray-800">{license.breederName}</h4>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center">
                      <Mail className="w-4 h-4 mr-1" />
                      {license.email}
                    </span>
                    <span className="flex items-center">
                      <Phone className="w-4 h-4 mr-1" />
                      {license.phone}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    License: {license.licenseNumber}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className="text-sm text-gray-500">
                    {license.submittedDate}
                  </span>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium">
                      Approve
                    </button>
                    <button className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium">
                      Reject
                    </button>
                    <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium">
                      View Docs
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ComplaintsPanel = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Active Complaints</h3>
          <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
            <option>All Complaints</option>
            <option>Pending</option>
            <option>Investigating</option>
            <option>Resolved</option>
          </select>
        </div>
        
        <div className="space-y-3">
          {realtimeData.complaints.map((complaint) => (
            <div key={complaint.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center space-x-3">
                    <h4 className="font-semibold text-gray-800">Order #{complaint.orderId}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      complaint.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : complaint.priority === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {complaint.priority} priority
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      complaint.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : complaint.status === 'investigating'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {complaint.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {complaint.complainant} vs {complaint.against}
                  </p>
                  <p className="text-sm text-gray-700 mt-2">{complaint.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">{complaint.date}</p>
                  <div className="flex space-x-2 mt-2">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SalesAnalytics = () => (
    <div className="space-y-6">
      {/* Revenue Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Revenue Overview</h3>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="quarter">Last 3 months</option>
            <option value="year">Last year</option>
          </select>
        </div>
        
        {/* Chart Placeholder */}
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">Revenue chart visualization</p>
          </div>
        </div>
        
        {/* Daily Stats */}
        <div className="mt-6 grid grid-cols-7 gap-2">
          {realtimeData.salesData.daily.map((day) => (
            <div key={day.date} className="text-center">
              <p className="text-xs text-gray-600">{new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}</p>
              <p className="text-sm font-semibold text-gray-800">₹{(day.revenue/1000).toFixed(0)}k</p>
              <p className="text-xs text-gray-500">{day.orders} orders</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Sales by Category</h3>
          <div className="space-y-3">
            {realtimeData.salesData.categories.map((category) => (
              <div key={category.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{category.name}</span>
                  <span className="text-sm text-gray-600">₹{(category.revenue/1000).toFixed(0)}k</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Performers</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold text-sm">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">Happy Tails Kennel</p>
                  <p className="text-xs text-gray-600">Breeder</p>
                </div>
              </div>
              <p className="font-semibold text-gray-800">₹2.5M</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold text-sm">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">PetCare Essentials</p>
                  <p className="text-xs text-gray-600">Seller</p>
                </div>
              </div>
              <p className="font-semibold text-gray-800">₹1.8M</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold text-sm">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">Purrfect Paws</p>
                  <p className="text-xs text-gray-600">Breeder</p>
                </div>
              </div>
              <p className="font-semibold text-gray-800">₹1.2M</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const UserManagement = () => (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">User Management</h3>
          <div className="flex items-center space-x-3">
            <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
              <option>All Users</option>
              <option>Buyers</option>
              <option>Breeders</option>
              <option>Sellers</option>
            </select>
            <button className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors font-medium">
              Add User
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'Rahul Sharma', role: 'Buyer', status: 'active', joined: '2023-05-15' },
            { name: 'Happy Tails Kennel', role: 'Breeder', status: 'verified', joined: '2023-03-20' },
            { name: 'PetCare Essentials', role: 'Seller', status: 'active', joined: '2023-07-10' },
          ].map((user, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-800">{user.name}</h4>
                  <p className="text-sm text-gray-600">{user.role}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  user.status === 'active' 
                    ? 'bg-green-100 text-green-700'
                    : user.status === 'verified'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {user.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Joined: {user.joined}</p>
              <div className="flex space-x-2">
                <button className="flex-1 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors text-sm">
                  View
                </button>
                <button className="flex-1 py-1 text-yellow-600 hover:bg-yellow-50 rounded transition-colors text-sm">
                  Edit
                </button>
                <button className="flex-1 py-1 text-red-600 hover:bg-red-50 rounded transition-colors text-sm">
                  Block
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-sm transition-all duration-300`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-8">
            <h1 className={`text-xl font-bold text-gray-800 ${!sidebarOpen && 'hidden'}`}>
              Admin Panel
            </h1>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
          
          <nav className="space-y-2">
            <SidebarItem icon={Home} label="Overview" id="overview" />
            <SidebarItem icon={ShoppingBag} label="Orders" id="orders" />
            <SidebarItem icon={Users} label="Users" id="users" />
            <SidebarItem icon={Shield} label="License Verification" id="licenses" badge={realtimeData.pendingLicenses.length} />
            <SidebarItem icon={AlertTriangle} label="Complaints" id="complaints" badge={realtimeData.stats.pendingComplaints} />
            <SidebarItem icon={BarChart3} label="Analytics" id="analytics" />
            <SidebarItem icon={CreditCard} label="Payments" id="payments" />
            <SidebarItem icon={Settings} label="Settings" id="settings" />
          </nav>
          
          <div className="absolute bottom-4 left-4 right-4">
            <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="w-5 h-5" />
              {sidebarOpen && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage your marketplace operations
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </button>
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Revenue"
                  value={`₹${(realtimeData.stats.totalRevenue / 100000).toFixed(1)}L`}
                  change={15}
                  icon={DollarSign}
                  color="bg-green-500"
                  subtitle="All time"
                />
                <StatCard
                  title="Active Orders"
                  value={realtimeData.stats.activeOrders}
                  change={8}
                  icon={Package}
                  color="bg-blue-500"
                  subtitle="Processing"
                />
                <StatCard
                  title="Total Users"
                  value={realtimeData.stats.totalUsers}
                  change={12}
                  icon={Users}
                  color="bg-purple-500"
                  subtitle={`${realtimeData.stats.activeUsers} active`}
                />
                <StatCard
                  title="Pending Issues"
                  value={realtimeData.stats.pendingComplaints}
                  change={-5}
                  icon={AlertTriangle}
                  color="bg-orange-500"
                  subtitle="Requires attention"
                />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Platform Overview</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Verified Breeders</span>
                      <span className="font-semibold">{realtimeData.stats.verifiedBreeders}/{realtimeData.stats.totalBreeders}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Active Sellers</span>
                      <span className="font-semibold">{realtimeData.stats.totalSellers}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Escrow Amount</span>
                      <span className="font-semibold">₹{realtimeData.stats.escrowAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Monthly Revenue</span>
                      <span className="font-semibold">₹{(realtimeData.stats.monthlyRevenue / 100000).toFixed(1)}L</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <ShoppingBag className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">New order placed</p>
                        <p className="text-xs text-gray-500">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <UserCheck className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">License verified</p>
                        <p className="text-xs text-gray-500">15 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">New complaint filed</p>
                        <p className="text-xs text-gray-500">1 hour ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <OrdersTable />
            </div>
          )}

          {activeTab === 'orders' && <OrdersTable />}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'licenses' && <LicenseVerificationPanel />}
          {activeTab === 'complaints' && <ComplaintsPanel />}
          {activeTab === 'analytics' && <SalesAnalytics />}
          
          {activeTab === 'payments' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Management</h3>
              <p className="text-gray-600">Payment management interface coming soon...</p>
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">System Settings</h3>
              <p className="text-gray-600">System configuration options coming soon...</p>
            </div>
          )}
        </div>
      </main>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="fixed right-4 top-20 w-80 bg-white rounded-xl shadow-lg p-4 z-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">Notifications</h3>
            <button
              onClick={() => {
                setNotifications(0);
                setShowNotifications(false);
              }}
              className="text-sm text-purple-600 hover:text-purple-700"
            >
              Clear all
            </button>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800">New order received</p>
              <p className="text-xs text-blue-600 mt-1">Pet order #ORD003 - ₹45,000</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <p className="text-sm font-medium text-yellow-800">License pending review</p>
              <p className="text-xs text-yellow-600 mt-1">Elite Breeders submitted documents</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <p className="text-sm font-medium text-red-800">High priority complaint</p>
              <p className="text-xs text-red-600 mt-1">Order #ORD099 - Requires immediate attention</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;