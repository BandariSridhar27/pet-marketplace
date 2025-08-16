import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Package, DollarSign, Star, TrendingUp, 
  Plus, Eye, Edit, Trash2, Camera, Heart, MessageSquare,
  Calendar, Clock, CheckCircle, AlertCircle, Filter,
  Download, Upload, Search, ChevronDown, MoreVertical
} from 'lucide-react';

const BreederDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddPetModal, setShowAddPetModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Mock data for dashboard
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalPets: 24,
      availablePets: 18,
      soldPets: 6,
      totalRevenue: 450000,
      monthlyRevenue: 85000,
      rating: 4.8,
      totalReviews: 127
    },
    recentOrders: [
      { id: 'ORD001', pet: 'Max', buyer: 'John Doe', amount: 35000, status: 'processing', date: '2024-01-20' },
      { id: 'ORD002', pet: 'Bella', buyer: 'Jane Smith', amount: 28000, status: 'completed', date: '2024-01-19' },
      { id: 'ORD003', pet: 'Charlie', buyer: 'Mike Johnson', amount: 42000, status: 'pending', date: '2024-01-18' }
    ],
    pets: [
      { 
        id: 1, 
        name: 'Max', 
        breed: 'Golden Retriever', 
        age: '3 months', 
        price: 35000, 
        status: 'available',
        vaccinated: true,
        views: 245,
        inquiries: 12,
        image: '🐕'
      },
      { 
        id: 2, 
        name: 'Bella', 
        breed: 'Persian Cat', 
        age: '2 months', 
        price: 25000, 
        status: 'available',
        vaccinated: true,
        views: 189,
        inquiries: 8,
        image: '🐈'
      },
      { 
        id: 3, 
        name: 'Charlie', 
        breed: 'German Shepherd', 
        age: '4 months', 
        price: 42000, 
        status: 'reserved',
        vaccinated: false,
        views: 312,
        inquiries: 15,
        image: '🐕‍🦺'
      }
    ],
    analytics: {
      salesData: [
        { date: 'Mon', sales: 2, revenue: 70000 },
        { date: 'Tue', sales: 1, revenue: 35000 },
        { date: 'Wed', sales: 3, revenue: 105000 },
        { date: 'Thu', sales: 0, revenue: 0 },
        { date: 'Fri', sales: 2, revenue: 85000 },
        { date: 'Sat', sales: 4, revenue: 140000 },
        { date: 'Sun', sales: 1, revenue: 42000 }
      ],
      popularBreeds: [
        { breed: 'Golden Retriever', sales: 12 },
        { breed: 'German Shepherd', sales: 10 },
        { breed: 'Labrador', sales: 8 },
        { breed: 'Persian Cat', sales: 6 },
        { breed: 'Poodle', sales: 5 }
      ]
    }
  });

  // Stats Card Component
  const StatsCard = ({ icon: Icon, title, value, change, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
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

  // Pet Card Component
  const PetCard = ({ pet }) => (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
          <span className="text-6xl">{pet.image}</span>
        </div>
        <span className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
          pet.status === 'available' ? 'bg-green-100 text-green-700' :
          pet.status === 'reserved' ? 'bg-yellow-100 text-yellow-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {pet.status}
        </span>
        {pet.vaccinated && (
          <span className="absolute top-2 left-2 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
            Vaccinated
          </span>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-800">{pet.name}</h3>
          <span className="text-lg font-bold text-purple-600">₹{pet.price.toLocaleString()}</span>
        </div>
        
        <p className="text-sm text-gray-600 mb-3">{pet.breed} • {pet.age}</p>
        
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <span className="flex items-center">
            <Eye className="w-4 h-4 mr-1" />
            {pet.views} views
          </span>
          <span className="flex items-center">
            <MessageSquare className="w-4 h-4 mr-1" />
            {pet.inquiries} inquiries
          </span>
        </div>
        
        <div className="flex space-x-2">
          <button className="flex-1 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors flex items-center justify-center">
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </button>
          <button className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  // Add Pet Modal
  const AddPetModal = () => {
    const [petData, setPetData] = useState({
      name: '',
      species: 'dog',
      breed: '',
      gender: 'male',
      age_months: '',
      price: '',
      description: '',
      vaccinated: false
    });

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">Add New Pet</h2>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pet Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Enter pet name"
                  value={petData.name}
                  onChange={(e) => setPetData({...petData, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Species</label>
                <select 
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  value={petData.species}
                  onChange={(e) => setPetData({...petData, species: e.target.value})}
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="bird">Bird</option>
                  <option value="rabbit">Rabbit</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Breed</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Enter breed"
                  value={petData.breed}
                  onChange={(e) => setPetData({...petData, breed: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select 
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  value={petData.gender}
                  onChange={(e) => setPetData({...petData, gender: e.target.value})}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age (months)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Age in months"
                  value={petData.age_months}
                  onChange={(e) => setPetData({...petData, age_months: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Enter price"
                  value={petData.price}
                  onChange={(e) => setPetData({...petData, price: e.target.value})}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                rows="4"
                placeholder="Describe the pet's temperament, special features, etc."
                value={petData.description}
                onChange={(e) => setPetData({...petData, description: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors cursor-pointer">
                <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500 mt-1">PNG, JPG up to 5MB</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="vaccinated"
                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                checked={petData.vaccinated}
                onChange={(e) => setPetData({...petData, vaccinated: e.target.checked})}
              />
              <label htmlFor="vaccinated" className="ml-2 text-sm text-gray-700">
                Pet is vaccinated
              </label>
            </div>
          </div>
          
          <div className="p-6 border-t flex justify-end space-x-3">
            <button
              onClick={() => setShowAddPetModal(false)}
              className="px-6 py-2 border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-shadow">
              Add Pet
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Breeder Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, Happy Tails Kennel!</p>
          </div>
          <button
            onClick={() => setShowAddPetModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Pet
          </button>
        </div>

        {/* License Status Alert */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
            <div>
              <p className="text-green-800 font-medium">License Verified</p>
              <p className="text-green-700 text-sm">AWBI License valid until Dec 31, 2024</p>
            </div>
          </div>
          <button className="text-green-600 hover:text-green-700 text-sm font-medium">
            View Details
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-white rounded-lg p-1 shadow-sm">
          {['overview', 'pets', 'orders', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium capitalize transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard
                icon={Package}
                title="Total Pets"
                value={dashboardData.stats.totalPets}
                color="bg-blue-500"
                subtitle={`${dashboardData.stats.availablePets} available`}
              />
              <StatsCard
                icon={DollarSign}
                title="Total Revenue"
                value={`₹${(dashboardData.stats.totalRevenue / 1000).toFixed(0)}K`}
                change={15}
                color="bg-green-500"
              />
              <StatsCard
                icon={TrendingUp}
                title="This Month"
                value={`₹${(dashboardData.stats.monthlyRevenue / 1000).toFixed(0)}K`}
                change={8}
                color="bg-purple-500"
              />
              <StatsCard
                icon={Star}
                title="Rating"
                value={dashboardData.stats.rating}
                color="bg-yellow-500"
                subtitle={`${dashboardData.stats.totalReviews} reviews`}
              />
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Orders</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-gray-600 border-b">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Pet</th>
                      <th className="pb-3">Buyer</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.recentOrders.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 text-sm font-medium">{order.id}</td>
                        <td className="py-3 text-sm">{order.pet}</td>
                        <td className="py-3 text-sm">{order.buyer}</td>
                        <td className="py-3 text-sm font-medium">₹{order.amount.toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'completed' ? 'bg-green-100 text-green-700' :
                            order.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 text-sm text-gray-600">{order.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Pets Tab */}
        {activeTab === 'pets' && (
          <div>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search pets..."
                    className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              
              <select 
                className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
              
              <button className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center">
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </button>
            </div>

            {/* Pet Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardData.pets.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Period Selector */}
            <div className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Analytics Overview</h2>
              <select 
                className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="week">Last 7 days</option>
                <option value="month">Last 30 days</option>
                <option value="quarter">Last 3 months</option>
                <option value="year">Last year</option>
              </select>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sales Chart */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Sales Trend</h3>
                <div className="h-64 flex items-end justify-between space-x-2">
                  {dashboardData.analytics.salesData.map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full bg-gradient-to-t from-purple-500 to-pink-500 rounded-t"
                        style={{ height: `${(day.revenue / 140000) * 100}%` }}
                      />
                      <span className="text-xs text-gray-600 mt-2">{day.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Popular Breeds */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Popular Breeds</h3>
                <div className="space-y-3">
                  {dashboardData.analytics.popularBreeds.map((breed, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">{breed.breed}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                            style={{ width: `${(breed.sales / 12) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-800">{breed.sales}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Pet Modal */}
        {showAddPetModal && <AddPetModal />}
      </div>
    </div>
  );
};

export default BreederDashboard;