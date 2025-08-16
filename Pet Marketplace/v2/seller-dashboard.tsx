import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Package, DollarSign, Star, Plus, Search, Filter, 
  Calendar, Download, Eye, Edit, Trash2, Upload, CheckCircle,
  AlertCircle, Clock, BarChart3, PieChart, Users, ShoppingBag, 
  Camera, X, Save, Bell, RefreshCw, ShoppingCart, Tag, Box,
  FileText, Activity, Truck, Settings, Grid, List, ChevronDown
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

// Mock seller data
const mockSellerData = {
  seller: {
    id: 1,
    name: "PetCare Essentials",
    email: "seller@petcare.com",
    phone: "+91 9876543210",
    businessType: "Pet Products Retailer",
    gstNumber: "GST123456789",
    rating: 4.6,
    totalReviews: 89,
    joinedDate: "2023-08-20"
  },
  stats: {
    products: {
      total: 45,
      active: 38,
      outOfStock: 7,
      lowStock: 5
    },
    orders: {
      today: 12,
      thisWeek: 67,
      thisMonth: 289,
      pending: 8
    },
    revenue: {
      today: 15600,
      thisWeek: 89000,
      thisMonth: 385000,
      lastMonth: 345000
    },
    performance: {
      views: 3456,
      conversionRate: 12.5,
      avgOrderValue: 1250,
      returnRate: 2.1
    }
  },
  topProducts: [
    { id: 1, name: "Premium Dog Food - 5kg", category: "Food", sold: 234, revenue: 105300, stock: 45 },
    { id: 2, name: "Interactive Cat Toy Set", category: "Toys", sold: 189, revenue: 47250, stock: 12 },
    { id: 3, name: "Pet Grooming Kit", category: "Grooming", sold: 156, revenue: 78000, stock: 23 },
    { id: 4, name: "Comfortable Pet Bed - Large", category: "Accessories", sold: 98, revenue: 147000, stock: 8 }
  ],
  categories: [
    { name: "Food", count: 15, revenue: 145000 },
    { name: "Toys", count: 12, revenue: 67000 },
    { name: "Grooming", count: 8, revenue: 89000 },
    { name: "Accessories", count: 10, revenue: 84000 }
  ]
};

function SellerDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [notifications, setNotifications] = useState(5);
  const [realtimeData, setRealtimeData] = useState(mockSellerData);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Simulate real-time updates
  useEffect(() => {
    const unsubscribe = mockWebSocket.subscribe(({ event, data }) => {
      if (event === 'new-order') {
        setNotifications(prev => prev + 1);
        setRealtimeData(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            orders: {
              ...prev.stats.orders,
              today: prev.stats.orders.today + 1,
              pending: prev.stats.orders.pending + 1
            },
            revenue: {
              ...prev.stats.revenue,
              today: prev.stats.revenue.today + data.amount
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
            views: prev.stats.performance.views + Math.floor(Math.random() * 10)
          }
        }
      }));
    }, 8000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const StatCard = ({ title, value, change, icon: Icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center space-x-1 text-sm font-medium ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend && (change > 0 ? <TrendingUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
            <span>{change > 0 ? '+' : ''}{change}%</span>
          </div>
        )}
      </div>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      <p className="text-sm text-gray-600 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );

  const ProductCard = ({ product }) => (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 overflow-hidden">
      <div className="aspect-w-16 aspect-h-9 bg-gray-100 p-8">
        <Box className="w-full h-full text-gray-300" />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="font-semibold text-gray-800">{product.name}</h4>
            <p className="text-sm text-gray-600">{product.category}</p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            product.stock > 10 ? 'bg-green-100 text-green-700' :
            product.stock > 0 ? 'bg-yellow-100 text-yellow-700' :
            'bg-red-100 text-red-700'
          }`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-xl font-bold text-purple-600">₹{product.price}</p>
          <div className="flex items-center space-x-2 text-gray-500 text-sm">
            <ShoppingCart className="w-4 h-4" />
            <span>{product.sold || 0} sold</span>
          </div>
        </div>
        <div className="mt-4 flex space-x-2">
          <button className="flex-1 py-2 px-3 border-2 border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            <Edit className="w-4 h-4 inline mr-1" />
            Edit
          </button>
          <button className="flex-1 py-2 px-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm font-medium">
            <Eye className="w-4 h-4 inline mr-1" />
            View
          </button>
        </div>
      </div>
    </div>
  );

  const ProductListItem = ({ product }) => (
    <div className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-all border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
            <Box className="w-8 h-8 text-gray-300" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-800">{product.name}</h4>
            <p className="text-sm text-gray-600">{product.category} • SKU: {product.sku}</p>
          </div>
        </div>
        <div className="flex items-center space-x-8">
          <div className="text-center">
            <p className="text-sm text-gray-600">Price</p>
            <p className="font-semibold">₹{product.price}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Stock</p>
            <p className={`font-semibold ${
              product.stock > 10 ? 'text-green-600' :
              product.stock > 0 ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {product.stock}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Sold</p>
            <p className="font-semibold">{product.sold || 0}</p>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <Edit className="w-4 h-4" />
            </button>
            <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const AddProductModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Add New Product</h2>
            <button
              onClick={() => setShowAddModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                  <input type="text" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                      <option>Select Category</option>
                      <option>Pet Food</option>
                      <option>Toys</option>
                      <option>Accessories</option>
                      <option>Grooming</option>
                      <option>Health & Wellness</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">SKU</label>
                    <input type="text" placeholder="e.g., PF-001" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea rows="4" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" placeholder="Product description..."></textarea>
                </div>
              </div>
            </div>

            {/* Pricing & Inventory */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Pricing & Inventory</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
                  <input type="number" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stock Quantity</label>
                  <input type="number" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Low Stock Alert</label>
                  <input type="number" placeholder="e.g., 10" className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none" />
                </div>
              </div>
            </div>

            {/* Product Images */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Product Images</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 mb-2">Drag and drop images here or click to browse</p>
                <button type="button" className="text-purple-600 hover:text-purple-700 font-medium">
                  Choose Images
                </button>
                <p className="text-xs text-gray-500 mt-2">Maximum 5 images, 2MB each</p>
              </div>
            </div>

            {/* Additional Options */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Additional Options</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
                  <span className="ml-2 text-gray-700">This product is featured</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
                  <span className="ml-2 text-gray-700">Enable product reviews</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
                  <span className="ml-2 text-gray-700">Available for express delivery</span>
                </label>
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex justify-end space-x-3">
            <button
              onClick={() => setShowAddModal(false)}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all font-medium flex items-center">
              <Save className="w-4 h-4 mr-2" />
              Save Product
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const mockProducts = [
    { id: 1, name: "Premium Dog Food - Chicken & Rice", category: "Food", price: 1500, stock: 45, sold: 234, sku: "PDF-001" },
    { id: 2, name: "Interactive Puzzle Toy for Cats", category: "Toys", price: 350, stock: 0, sold: 189, sku: "TOY-023" },
    { id: 3, name: "Luxury Memory Foam Pet Bed", category: "Accessories", price: 2500, stock: 12, sold: 98, sku: "BED-015" },
    { id: 4, name: "Professional Grooming Kit", category: "Grooming", price: 890, stock: 23, sold: 156, sku: "GRM-008" },
    { id: 5, name: "Organic Cat Treats - Salmon", category: "Food", price: 450, stock: 67, sold: 342, sku: "CTR-011" },
    { id: 6, name: "LED Safety Collar", category: "Accessories", price: 650, stock: 5, sold: 87, sku: "COL-019" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Seller Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">{realtimeData.seller.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <RefreshCw className="w-5 h-5" />
              </button>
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
                Add Product
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex space-x-1 p-1">
            {['overview', 'products', 'orders', 'analytics', 'reviews', 'settings'].map((tab) => (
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
                title="Today's Revenue"
                value={`₹${realtimeData.stats.revenue.today.toLocaleString()}`}
                change={15}
                icon={DollarSign}
                color="bg-green-500"
                subtitle="12 orders"
                trend
              />
              <StatCard
                title="Active Products"
                value={realtimeData.stats.products.active}
                change={-3}
                icon={Package}
                color="bg-blue-500"
                subtitle={`${realtimeData.stats.products.lowStock} low stock`}
                trend
              />
              <StatCard
                title="Pending Orders"
                value={realtimeData.stats.orders.pending}
                icon={Clock}
                color="bg-orange-500"
                subtitle="Process soon"
              />
              <StatCard
                title="Average Rating"
                value={realtimeData.seller.rating}
                icon={Star}
                color="bg-yellow-500"
                subtitle={`${realtimeData.seller.totalReviews} reviews`}
              />
            </div>

            {/* Revenue Chart & Top Products */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Trend */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Revenue Trend</h3>
                  <select className="text-sm border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 3 months</option>
                  </select>
                </div>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <BarChart3 className="w-16 h-16 text-gray-300" />
                  <p className="text-gray-500 ml-4">Revenue chart visualization</p>
                </div>
              </div>

              {/* Top Products */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Top Products</h3>
                  <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                    View All
                  </button>
                </div>
                <div className="space-y-3">
                  {realtimeData.topProducts.slice(0, 4).map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <span className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">{product.name}</p>
                          <p className="text-sm text-gray-600">{product.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800">₹{product.revenue.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">{product.sold} sold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Category Performance */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Category Performance</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {realtimeData.categories.map((category) => (
                  <div key={category.name} className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Tag className="w-6 h-6" />
                    </div>
                    <h4 className="font-medium text-gray-800">{category.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{category.count} products</p>
                    <p className="text-lg font-semibold text-purple-600 mt-2">₹{category.revenue.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {/* Filters and Controls */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                  <select 
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    <option value="food">Pet Food</option>
                    <option value="toys">Toys</option>
                    <option value="accessories">Accessories</option>
                    <option value="grooming">Grooming</option>
                  </select>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Product
                  </button>
                </div>
              </div>
              
              {/* Product List/Grid */}
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mockProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {mockProducts.map(product => (
                    <ProductListItem key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Orders</h3>
            <div className="text-center py-12">
              <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Order management coming soon</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddModal && <AddProductModal />}
    </div>
  );
}

export default SellerDashboard;