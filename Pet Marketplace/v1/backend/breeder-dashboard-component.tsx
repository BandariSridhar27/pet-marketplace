import React, { useState } from 'react';
import { 
  TrendingUp, Package, DollarSign, Star, 
  Plus, Search, Filter, Calendar, Download,
  Eye, Edit, Trash2, Upload, CheckCircle,
  AlertCircle, Clock, BarChart3, PieChart,
  Users, ShoppingBag, Camera
} from 'lucide-react';

// Mock data - in real app, this would come from API
const mockDashboardData = {
  stats: {
    totalListings: 12,
    soldPets: 8,
    availablePets: 4,
    totalEarnings: 125000,
    monthlyEarnings: 35000,
    rating: 4.8,
    totalReviews: 15,
    viewsThisMonth: 342
  },
  recentOrders: [
    {
      id: 1,
      petName: "Buddy",
      breed: "Golden Retriever",
      buyerName: "Ananya Sharma",
      amount: 35000,
      date: "2024-01-20",
      status: "completed",
      image: "🐕"
    },
    {
      id: 2,
      petName: "Fluffy",
      breed: "Persian Cat",
      buyerName: "Rahul Verma",
      amount: 25000,
      date: "2024-01-18",
      status: "pending",
      image: "🐈"
    }
  ],
  pets: [
    {
      id: 1,
      name: "Charlie",
      breed: "Labrador",
      age: "4 months",
      price: 30000,
      status: "available",
      views: 124,
      image: "🐕‍🦺",
      healthRecords: true,
      vaccinated: true
    },
    {
      id: 2,
      name: "Luna",
      breed: "Persian Cat",
      age: "3 months",
      price: 28000,
      status: "available",
      views: 89,
      image: "🐈",
      healthRecords: true,
      vaccinated: true
    }
  ],
  salesData: [
    { month: 'Jan', sales: 3, revenue: 85000 },
    { month: 'Feb', sales: 2, revenue: 55000 },
    { month: 'Mar', sales: 4, revenue: 110000 },
    { month: 'Apr', sales: 3, revenue: 90000 }
  ]
};

function BreederDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('30days');
  const [newPet, setNewPet] = useState({
    name: '',
    breed: '',
    age: '',
    price: '',
    gender: '',
    weight: '',
    description: '',
    vaccinated: false,
    healthRecords: false,
    microchipped: false
  });

  const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4" style={{ borderTopColor: color }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm">{title}</p>
          <p className="text-3xl font-bold" style={{ color }}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="text-4xl opacity-20">
          <Icon size={40} color={color} />
        </div>
      </div>
    </div>
  );

  const handleAddPet = () => {
    // In real app, this would call API
    console.log('Adding pet:', newPet);
    setShowAddPetModal(false);
    setNewPet({
      name: '',
      breed: '',
      age: '',
      price: '',
      gender: '',
      weight: '',
      description: '',
      vaccinated: false,
      healthRecords: false,
      microchipped: false
    });
  };

  const AddPetModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Add New Pet</h3>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pet Name *</label>
              <input
                type="text"
                value={newPet.name}
                onChange={(e) => setNewPet({...newPet, name: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                placeholder="Enter pet name"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Breed *</label>
              <input
                type="text"
                value={newPet.breed}
                onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                placeholder="Enter breed"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Age *</label>
              <input
                type="text"
                value={newPet.age}
                onChange={(e) => setNewPet({...newPet, age: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                placeholder="e.g., 3 months"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹) *</label>
              <input
                type="number"
                value={newPet.price}
                onChange={(e) => setNewPet({...newPet, price: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                placeholder="Enter price"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
              <select 
                value={newPet.gender}
                onChange={(e) => setNewPet({...newPet, gender: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={newPet.weight}
                onChange={(e) => setNewPet({...newPet, weight: e.target.value})}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                placeholder="Enter weight"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
            <textarea
              value={newPet.description}
              onChange={(e) => setNewPet({...newPet, description: e.target.value})}
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none h-24"
              placeholder="Describe the pet's personality, health, etc."
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Photos</label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 transition-all">
              <Camera className="mx-auto text-gray-400 mb-3" size={40} />
              <p className="text-gray-600">Click to upload or drag and drop</p>
              <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <label className="flex items-center">
              <input 
                type="checkbox" 
                checked={newPet.vaccinated}
                onChange={(e) => setNewPet({...newPet, vaccinated: e.target.checked})}
                className="mr-3 w-4 h-4 text-purple-600" 
              />
              <span className="text-sm text-gray-700">Pet is vaccinated</span>
            </label>
            <label className="flex items-center">
              <input 
                type="checkbox" 
                checked={newPet.healthRecords}
                onChange={(e) => setNewPet({...newPet, healthRecords: e.target.checked})}
                className="mr-3 w-4 h-4 text-purple-600" 
              />
              <span className="text-sm text-gray-700">Health records available</span>
            </label>
            <label className="flex items-center">
              <input 
                type="checkbox" 
                checked={newPet.microchipped}
                onChange={(e) => setNewPet({...newPet, microchipped: e.target.checked})}
                className="mr-3 w-4 h-4 text-purple-600" 
              />
              <span className="text-sm text-gray-700">Microchipped</span>
            </label>
          </div>
          
          <div className="flex gap-4 pt-4">
            <button
              onClick={() => setShowAddPetModal(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddPet}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Add Pet
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🐾</div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                PetPals Breeder Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <Search size={20} />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg relative">
                <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></div>
                🔔
              </button>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">👤</span>
                <span className="font-medium">Raj Wilson</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-6xl">👤</div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Welcome back, Raj!</h1>
                <p className="text-gray-600">Professional Breeder since 2023</p>
                <div className="flex items-center mt-2 space-x-2">
                  <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                    <CheckCircle size={16} className="mr-1" /> AWBI Verified
                  </span>
                  <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                    ⭐ {mockDashboardData.stats.rating} Rating
                  </span>
                  <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-sm font-semibold">
                    💬 {mockDashboardData.stats.totalReviews} Reviews
                  </span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowAddPetModal(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center"
            >
              <Plus size={20} className="mr-2" /> Add New Pet
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={DollarSign}
            title="Total Earnings"
            value={`₹${(mockDashboardData.stats.totalEarnings / 1000).toFixed(0)}K`}
            subtitle={`₹${(mockDashboardData.stats.monthlyEarnings / 1000).toFixed(0)}K this month`}
            color="#10b981"
          />
          <StatCard
            icon={Package}
            title="Pets Sold"
            value={mockDashboardData.stats.soldPets}
            subtitle={`${mockDashboardData.stats.availablePets} available`}
            color="#3b82f6"
          />
          <StatCard
            icon={Eye}
            title="Profile Views"
            value={mockDashboardData.stats.viewsThisMonth}
            subtitle="This month"
            color="#8b5cf6"
          />
          <StatCard
            icon={Star}
            title="Avg Rating"
            value={`${mockDashboardData.stats.rating}⭐`}
            subtitle={`${mockDashboardData.stats.totalReviews} reviews`}
            color="#f59e0b"
          />
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl shadow-lg mb-8">
          <div className="flex border-b">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'listings', label: 'My Listings', icon: Package },
              { id: 'orders', label: 'Orders', icon: ShoppingBag },
              { id: 'analytics', label: 'Analytics', icon: PieChart },
              { id: 'profile', label: 'Profile', icon: Users }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-6 py-4 font-medium transition-all ${
                  activeTab === tab.id
                    ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                <tab.icon size={20} className="mr-2" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Recent Orders</h3>
                  <div className="space-y-4">
                    {mockDashboardData.recentOrders.map(order => (
                      <div key={order.id} className="flex items-center p-4 bg-gray-50 rounded-xl">
                        <div className="text-4xl mr-4">{order.image}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{order.petName}</h4>
                          <p className="text-gray-600 text-sm">{order.breed} • Buyer: {order.buyerName}</p>
                          <p className="text-gray-500 text-xs">{order.date}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">₹{order.amount.toLocaleString()}</p>
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'completed' 
                              ? 'bg-green-100 text-green-600' 
                              : 'bg-yellow-100 text-yellow-600'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Performance Metrics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gradient-to-r from-green-400 to-green-600 text-white p-6 rounded-xl">
                      <TrendingUp size={32} className="mb-2" />
                      <h4 className="font-semibold mb-1">Monthly Growth</h4>
                      <p className="text-2xl font-bold">+15.2%</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-blue-400 to-blue-600 text-white p-6 rounded-xl">
                      <Users size={32} className="mb-2" />
                      <h4 className="font-semibold mb-1">Customer Satisfaction</h4>
                      <p className="text-2xl font-bold">98.5%</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-purple-400 to-purple-600 text-white p-6 rounded-xl">
                      <Clock size={32} className="mb-2" />
                      <h4 className="font-semibold mb-1">Avg. Sale Time</h4>
                      <p className="text-2xl font-bold">12 days</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Listings Tab */}
            {activeTab === 'listings' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-800">My Pet Listings ({mockDashboardData.pets.length})</h3>
                  <div className="flex items-center space-x-3">
                    <button className="flex items-center px-4 py-2 border-2 border-gray-200 rounded-lg hover:border-purple-400">
                      <Filter size={20} className="mr-2" /> Filter
                    </button>
                    <button 
                      onClick={() => setShowAddPetModal(true)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center"
                    >
                      <Plus size={20} className="mr-2" /> Add New Pet
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mockDashboardData.pets.map(pet => (
                    <div key={pet.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                      <div className="relative h-48 bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center">
                        <div className="text-6xl">{pet.image}</div>
                        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
                          pet.status === 'available'
                            ? 'bg-green-100 text-green-600'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {pet.status}
                        </div>
                      </div>
                      <div className="p-6">
                        <h4 className="text-xl font-bold text-gray-800 mb-2">{pet.name}</h4>
                        <p className="text-gray-600 mb-2">{pet.breed} • {pet.age}</p>
                        <p className="text-2xl font-bold text-purple-600 mb-3">₹{pet.price.toLocaleString()}</p>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span className="flex items-center">
                            <Eye size={16} className="mr-1" /> {pet.views} views
                          </span>
                          <div className="flex items-center space-x-2">
                            {pet.vaccinated && <span title="Vaccinated">💉</span>}
                            {pet.healthRecords && <span title="Health Records">📋</span>}
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <button className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 transition-all flex items-center justify-center">
                            <Edit size={16} className="mr-1" /> Edit
                          </button>
                          <button className="flex-1 bg-purple-500 text-white py-2 rounded-lg font-semibold hover:bg-purple-600 transition-all">
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Order History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Order ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Pet</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Buyer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockDashboardData.recentOrders.map(order => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">#{order.id}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              <span className="mr-2">{order.image}</span>
                              {order.petName}
                            </div>
                          </td>
                          <td className="py-3 px-4">{order.buyerName}</td>
                          <td className="py-3 px-4">{order.date}</td>
                          <td className="py-3 px-4 font-semibold">₹{order.amount.toLocaleString()}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              order.status === 'completed' 
                                ? 'bg-green-100 text-green-600' 
                                : 'bg-yellow-100 text-yellow-600'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button className="text-purple-600 hover:text-purple-800">View Details</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-800">Business Analytics</h3>
                  <select 
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                  >
                    <option value="7days">Last 7 days</option>
                    <option value="30days">Last 30 days</option>
                    <option value="90days">Last 90 days</option>
                    <option value="1year">Last year</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Sales Chart */}
                  <div className="bg-white border rounded-2xl p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Monthly Sales & Revenue</h4>
                    <div className="h-64 flex items-center justify-center bg-gray-50 rounded-xl">
                      <div className="text-center">
                        <BarChart3 size={48} className="text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600">Sales chart would go here</p>
                      </div>
                    </div>
                  </div>

                  {/* Top Breeds */}
                  <div className="bg-white border rounded-2xl p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Popular Breeds</h4>
                    <div className="space-y-4">
                      {[
                        { breed: 'Golden Retriever', count: 5, percentage: 45 },
                        { breed: 'Labrador', count: 3, percentage: 27 },
                        { breed: 'Persian Cat', count: 2, percentage: 18 },
                        { breed: 'Poodle', count: 1, percentage: 10 }
                      ].map((item, index) => (
                        <div key={item.breed} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <span className="text-lg font-semibold text-gray-600 mr-3">{index + 1}.</span>
                            <span className="text-gray-700">{item.breed}</span>
                          </div>
                          <div className="flex items-center">
                            <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                              <div 
                                className="bg-purple-500 h-2 rounded-full"
                                style={{ width: `${item.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">{item.count} sold</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="bg-white border rounded-2xl p-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Conversion Metrics</h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">View to Inquiry Rate</span>
                        <span className="font-semibold text-green-600">23.5%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Inquiry to Sale Rate</span>
                        <span className="font-semibold text-blue-600">67.8%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Average Response Time</span>
                        <span className="font-semibold text-purple-600">2.3 hrs</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Repeat Customer Rate</span>
                        <span className="font-semibold text-orange-600">34.2%</span>
                      </div>
                    </div>
                  </div>

                  {/* Download Report */}
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl p-6">
                    <h4 className="text-lg font-semibold mb-2">Export Analytics Report</h4>
                    <p className="text-sm opacity-90 mb-4">
                      Download detailed analytics report for the selected period
                    </p>
                    <button className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center">
                      <Download size={20} className="mr-2" /> Download PDF Report
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Breeder Profile</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Business Name</label>
                      <input
                        type="text"
                        defaultValue="Happy Paws Kennel"
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">AWBI License Number</label>
                      <input
                        type="text"
                        defaultValue="AWBI2023001"
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Business Address</label>
                      <textarea
                        className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none h-24"
                        defaultValue="123 Pet Street, Mumbai, Maharashtra 400001"
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                      <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                        <CheckCircle size={20} className="mr-2 text-green-600" />
                        Verification Status
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">AWBI License</span>
                          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">
                            Verified
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Business Registration</span>
                          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-semibold">
                            Verified
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                      <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                        <BarChart3 size={20} className="mr-2 text-blue-600" />
                        Business Statistics
                      </h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-semibold">Member since:</span> Aug 2023</p>
                        <p><span className="font-semibold">Total listings:</span> 12</p>
                        <p><span className="font-semibold">Success rate:</span> 95.5%</p>
                        <p><span className="font-semibold">Average rating:</span> 4.8⭐</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
                    Save Changes
                  </button>
                  <button className="bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Pet Modal */}
      {showAddPetModal && <AddPetModal />}
    </div>
  );
}

// This component should be placed at: components/breeder/BreederDashboard.tsx
export default BreederDashboard;