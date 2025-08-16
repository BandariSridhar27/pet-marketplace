import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Package, DollarSign, Star, Plus, Search, Filter, 
  Calendar, Download, Eye, Edit, Trash2, Upload, CheckCircle,
  AlertCircle, Clock, BarChart3, PieChart, Users, ShoppingBag, 
  Camera, X, Save, Bell, RefreshCw, ShoppingCart, Tag, Box,
  FileText, Shield, Activity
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

// Mock data with enhanced features
const mockBreederData = {
  breeder: {
    id: 1,
    name: "Happy Tails Kennel",
    email: "breeder@happytails.com",
    phone: "+91 9876543210",
    licenseStatus: "verified", // pending, verified, rejected
    licenseNumber: "AWBI/2024/KEN/001",
    rating: 4.8,
    totalReviews: 23,
    joinedDate: "2023-05-15",
    canSellProducts: true // Breeder can also sell products
  },
  stats: {
    pets: {
      total: 15,
      available: 8,
      sold: 7,
      pending: 2
    },
    products: {
      total: 12,
      inStock: 9,
      outOfStock: 3
    },
    earnings: {
      total: 285000,
      thisMonth: 65000,
      pending: 35000,
      lastMonth: 45000
    },
    performance: {
      views: 1243,
      inquiries: 87,
      conversionRate: 15.2,
      responseTime: "2.5 hrs"
    }
  },
  recentActivities: [
    { id: 1, type: 'order', message: 'New order for Golden Retriever puppy', time: '5 mins ago', status: 'new' },
    { id: 2, type: 'payment', message: 'Payment received ₹35,000', time: '1 hour ago', status: 'success' },
    { id: 3, type: 'inquiry', message: 'New inquiry about Persian Cat', time: '2 hours ago', status: 'pending' },
    { id: 4, type: 'review', message: 'New 5-star review received', time: '3 hours ago', status: 'positive' }
  ]
};

function BreederDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [listingType, setListingType] = useState('pet'); // pet or product
  const [notifications, setNotifications] = useState(3);
  const [realtimeData, setRealtimeData] = useState(mockBreederData);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  // Simulate real-time updates
  useEffect(() => {
    const unsubscribe = mockWebSocket.subscribe(({ event, data }) => {
      if (event === 'new-order') {
        setNotifications(prev => prev + 1);
        setRealtimeData(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            earnings: {
              ...prev.stats.earnings,
              pending: prev.stats.earnings.pending + data.amount
            }
          }
        }));
      }
    });

    // Simulate periodic updates
    const interval = setInterval(() => {
      setRealtimeData(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          performance: {
            ...prev.stats.performance,
            views: prev.stats.performance.views + Math.floor(Math.random() * 5)
          }
        }
      }));
    }, 10000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const StatCard = ({ title, value, change, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all border border-gray-100">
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

  const PetListing = ({ pet }) => (
    <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-all border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-4">
          <div className="text-4xl">{pet.image}</div>
          <div>
            <h4 className="font-semibold text-gray-800">{pet.name}</h4>
            <p className="text-sm text-gray-600">{pet.breed} • {pet.age}</p>
            <p className="text-lg font-bold text-purple-600 mt-1">₹{pet.price.toLocaleString()}</p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            pet.status === 'available' ? 'bg-green-100 text-green-700' :
            pet.status === 'sold' ? 'bg-gray-100 text-gray-700' :
            'bg-yellow-100 text-yellow-700'
          }`}>
            {pet.status}
          </span>
          <div className="flex items-center space-x-2 text-gray-500">
            <Eye className="w-4 h-4" />
            <span className="text-sm">{pet.views}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-end space-x-2">
        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
          <Edit className="w-4 h-4" />
        </button>
        <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const ProductListing = ({ product }) => (
    <div className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-all border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
            <Box className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">{product.name}</h4>
            <p className="text-sm text-gray-600">{product.category}</p>
            <p className="text-lg font-bold text-purple-600 mt-1">₹{product.price.toLocaleString()}</p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
          <div className="flex items-center space-x-2 text-gray-500">
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">{product.sold} sold</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-end space-x-2">
        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
          <Edit className="w-4 h-4" />
        </button>
        <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const AddListingModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">
              Add New {listingType === 'pet' ? 'Pet' : 'Product'}
            </h2>
            <button
              onClick={() => setShowAddModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Listing Type Selector */}
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => setListingType('pet')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                listingType === 'pet'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Package className="w-4 h-4 inline mr-2" />
              Pet Listing
            </button>
            <button
              onClick={() => setListingType('product')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                listingType === 'product'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <ShoppingCart className="w-4 h-4 inline mr-2" />
              Product Listing
            </button>
          </div>
        </div>

        <div className="p-6">
          {listingType === 'pet' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pet Name</label>
                <input type="text" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Breed</label>
                  <select className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                    <option>Golden Retriever</option>
                    <option>Labrador</option>
                    <option>German Shepherd</option>
                    <option>Persian Cat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                  <input type="text" placeholder="e.g., 3 months" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
                <input type="number" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Health Records</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Upload vaccination records, health certificates</p>
                  <button type="button" className="mt-2 text-purple-600 hover:text-purple-700 font-medium">
                    Choose Files
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                <input type="text" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                    <option>Pet Food</option>
                    <option>Toys</option>
                    <option>Accessories</option>
                    <option>Grooming</option>
                    <option>Health & Wellness</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
                  <input type="number" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
                <input type="number" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea rows="3" className="w-full p-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Upload product images</p>
                  <button type="button" className="mt-2 text-purple-600 hover:text-purple-700 font-medium">
                    Choose Images
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => setShowAddModal(false)}
              className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all flex items-center">
              <Save className="w-4 h-4 mr-2" />
              Save {listingType === 'pet' ? 'Pet' : 'Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-800">Breeder Dashboard</h1>
              {realtimeData.breeder.licenseStatus === 'verified' && (
                <span className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  <Shield className="w-4 h-4 mr-1" />
                  AWBI Verified
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Listing
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* License Status Alert */}
      {realtimeData.breeder.licenseStatus === 'pending' && (
        <div className="bg-yellow-50 border-b border-yellow-200 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
              <p className="text-yellow-800">Your AWBI license verification is pending. Some features may be limited.</p>
            </div>
            <button className="text-yellow-600 hover:text-yellow-700 font-medium">
              Check Status
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex space-x-1 p-1">
            {['overview', 'pets', 'products', 'orders', 'analytics', 'profile'].map((tab) => (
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
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Earnings"
                value={`₹${realtimeData.stats.earnings.total.toLocaleString()}`}
                change={12}
                icon={DollarSign}
                color="bg-green-500"
                subtitle="All time"
              />
              <StatCard
                title="Active Listings"
                value={realtimeData.stats.pets.available + realtimeData.stats.products.inStock}
                change={5}
                icon={Package}
                color="bg-blue-500"
                subtitle="Pets & Products"
              />
              <StatCard
                title="Total Views"
                value={realtimeData.stats.performance.views.toLocaleString()}
                change={18}
                icon={Eye}
                color="bg-purple-500"
                subtitle="This month"
              />
              <StatCard
                title="Rating"
                value={realtimeData.breeder.rating}
                icon={Star}
                color="bg-yellow-500"
                subtitle={`${realtimeData.breeder.totalReviews} reviews`}
              />
            </div>

            {/* Activity Feed */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
                <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {realtimeData.recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        activity.type === 'order' ? 'bg-blue-100 text-blue-600' :
                        activity.type === 'payment' ? 'bg-green-100 text-green-600' :
                        activity.type === 'inquiry' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-purple-100 text-purple-600'
                      }`}>
                        {activity.type === 'order' && <ShoppingBag className="w-4 h-4" />}
                        {activity.type === 'payment' && <DollarSign className="w-4 h-4" />}
                        {activity.type === 'inquiry' && <Activity className="w-4 h-4" />}
                        {activity.type === 'review' && <Star className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{activity.message}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                    <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                      View
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Pet Inventory</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Available</span>
                    <span className="font-semibold text-green-600">{realtimeData.stats.pets.available}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Sold</span>
                    <span className="font-semibold text-gray-800">{realtimeData.stats.pets.sold}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Pending</span>
                    <span className="font-semibold text-yellow-600">{realtimeData.stats.pets.pending}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Product Inventory</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">In Stock</span>
                    <span className="font-semibold text-green-600">{realtimeData.stats.products.inStock}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Out of Stock</span>
                    <span className="font-semibold text-red-600">{realtimeData.stats.products.outOfStock}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Products</span>
                    <span className="font-semibold text-gray-800">{realtimeData.stats.products.total}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pets' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800">Pet Listings</h3>
                <div className="flex items-center space-x-3">
                  <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                    <option>All Status</option>
                    <option>Available</option>
                    <option>Sold</option>
                    <option>Pending</option>
                  </select>
                  <button
                    onClick={() => {
                      setListingType('pet');
                      setShowAddModal(true);
                    }}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Pet
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 1, name: "Buddy", breed: "Golden Retriever", age: "3 months", price: 35000, status: "available", views: 124, image: "🐕" },
                  { id: 2, name: "Luna", breed: "Persian Cat", age: "2 months", price: 25000, status: "sold", views: 89, image: "🐈" },
                  { id: 3, name: "Max", breed: "Labrador", age: "4 months", price: 30000, status: "available", views: 156, image: "🐕‍🦺" },
                  { id: 4, name: "Bella", breed: "German Shepherd", age: "5 months", price: 40000, status: "pending", views: 201, image: "🐕" }
                ].map(pet => (
                  <PetListing key={pet.id} pet={pet} />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800">Product Listings</h3>
                <div className="flex items-center space-x-3">
                  <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                    <option>All Categories</option>
                    <option>Pet Food</option>
                    <option>Toys</option>
                    <option>Accessories</option>
                    <option>Grooming</option>
                  </select>
                  <button
                    onClick={() => {
                      setListingType('product');
                      setShowAddModal(true);
                    }}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 1, name: "Premium Dog Food", category: "Pet Food", price: 1500, stock: 25, sold: 45 },
                  { id: 2, name: "Interactive Cat Toy", category: "Toys", price: 350, stock: 0, sold: 78 },
                  { id: 3, name: "Luxury Pet Bed", category: "Accessories", price: 2500, stock: 10, sold: 23 },
                  { id: 4, name: "Grooming Kit", category: "Grooming", price: 890, stock: 15, sold: 56 }
                ].map(product => (
                  <ProductListing key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Listing Modal */}
      {showAddModal && <AddListingModal />}
    </div>
  );
}

export default BreederDashboard;