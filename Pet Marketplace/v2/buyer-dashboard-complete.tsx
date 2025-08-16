import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Heart, ShoppingCart, Package, Truck, 
  Star, MapPin, Shield, Clock, CreditCard, MessageSquare,
  Home, User, Bell, Settings, ChevronRight, Grid, List,
  DollarSign, Calendar, TrendingUp, AlertCircle, CheckCircle,
  XCircle, Eye, ArrowRight, Tag, Zap, Phone, Mail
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

// Mock user data
const mockUserData = {
  id: 1,
  name: "Rajesh Kumar",
  email: "rajesh@example.com",
  phone: "+91 9876543210",
  avatar: null,
  location: "Mumbai, Maharashtra",
  memberSince: "2023-06-15",
  wishlist: [1, 3, 5],
  recentlyViewed: [2, 4, 6],
  notifications: 3
};

// Mock marketplace data
const mockMarketplaceData = {
  pets: [
    {
      id: 1,
      type: 'pet',
      name: "Buddy",
      breed: "Golden Retriever",
      age: "3 months",
      price: 35000,
      location: "Mumbai, MH",
      breeder: {
        id: 1,
        name: "Happy Tails Kennel",
        verified: true,
        rating: 4.8,
        reviews: 23
      },
      images: ["🐕"],
      healthRecords: true,
      vaccinated: true,
      views: 245,
      available: true
    },
    {
      id: 2,
      type: 'pet',
      name: "Luna",
      breed: "Persian Cat",
      age: "2 months",
      price: 25000,
      location: "Delhi, DL",
      breeder: {
        id: 2,
        name: "Purrfect Paws",
        verified: true,
        rating: 4.9,
        reviews: 18
      },
      images: ["🐈"],
      healthRecords: true,
      vaccinated: true,
      views: 189,
      available: true
    },
    {
      id: 3,
      type: 'pet',
      name: "Max",
      breed: "Labrador",
      age: "4 months",
      price: 30000,
      location: "Bangalore, KA",
      breeder: {
        id: 3,
        name: "Loyal Companions",
        verified: true,
        rating: 4.7,
        reviews: 31
      },
      images: ["🐕‍🦺"],
      healthRecords: true,
      vaccinated: true,
      views: 312,
      available: true
    }
  ],
  products: [
    {
      id: 101,
      type: 'product',
      name: "Premium Dog Food - Chicken & Rice 5kg",
      category: "Food",
      price: 1500,
      comparePrice: 1800,
      seller: {
        id: 11,
        name: "PetCare Essentials",
        rating: 4.6,
        reviews: 89
      },
      images: ["📦"],
      stock: 45,
      sold: 234,
      available: true
    },
    {
      id: 102,
      type: 'product',
      name: "Interactive Cat Toy Set",
      category: "Toys",
      price: 350,
      comparePrice: 450,
      seller: {
        id: 12,
        name: "Happy Pet Store",
        rating: 4.5,
        reviews: 67
      },
      images: ["🎾"],
      stock: 23,
      sold: 156,
      available: true
    },
    {
      id: 103,
      type: 'product',
      name: "Comfortable Pet Bed - Large",
      category: "Accessories",
      price: 2500,
      comparePrice: 3000,
      seller: {
        id: 11,
        name: "PetCare Essentials",
        rating: 4.6,
        reviews: 89
      },
      images: ["🛏️"],
      stock: 12,
      sold: 98,
      available: true
    }
  ],
  orders: [
    {
      id: 1,
      type: 'pet',
      itemId: 1,
      itemName: "Buddy - Golden Retriever",
      amount: 35000,
      status: "in_transit",
      orderDate: "2024-01-20",
      deliveryDate: "2024-01-25",
      trackingNumber: "PET123456",
      escrowStatus: "active",
      seller: "Happy Tails Kennel"
    },
    {
      id: 2,
      type: 'product',
      itemId: 101,
      itemName: "Premium Dog Food - 5kg",
      quantity: 2,
      amount: 3000,
      status: "delivered",
      orderDate: "2024-01-15",
      deliveryDate: "2024-01-17",
      trackingNumber: "PRD789012",
      seller: "PetCare Essentials"
    }
  ]
};

function BuyerDashboard() {
  const [activeTab, setActiveTab] = useState('browse');
  const [viewType, setViewType] = useState('grid');
  const [filterType, setFilterType] = useState('all'); // all, pets, products
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [wishlist, setWishlist] = useState(mockUserData.wishlist);
  const [cart, setCart] = useState([]);
  const [notifications, setNotifications] = useState(mockUserData.notifications);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  // Combine pets and products for unified browsing
  const allItems = [...mockMarketplaceData.pets, ...mockMarketplaceData.products];

  // Filter items based on criteria
  const filteredItems = allItems.filter(item => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (item.price < priceRange.min || item.price > priceRange.max) return false;
    if (selectedCategory !== 'all' && item.type === 'product' && item.category !== selectedCategory) return false;
    return true;
  });

  // Real-time updates
  useEffect(() => {
    const unsubscribe = mockWebSocket.subscribe(({ event, data }) => {
      if (event === 'price_update' || event === 'new_listing' || event === 'order_update') {
        setNotifications(prev => prev + 1);
      }
    });

    return unsubscribe;
  }, []);

  const toggleWishlist = (itemId) => {
    setWishlist(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const addToCart = (item) => {
    if (item.type === 'product') {
      setCart(prev => {
        const existing = prev.find(i => i.id === item.id);
        if (existing) {
          return prev.map(i => 
            i.id === item.id 
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
    } else {
      // For pets, go directly to purchase
      setSelectedItem(item);
      setShowPurchaseModal(true);
    }
  };

  const ItemCard = ({ item }) => {
    const isInWishlist = wishlist.includes(item.id);
    const isPet = item.type === 'pet';
    
    return (
      <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden group">
        <div className="relative">
          <div className="aspect-w-16 aspect-h-12 bg-gray-100 flex items-center justify-center p-8">
            <span className="text-6xl">{item.images[0]}</span>
          </div>
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col space-y-2">
            {isPet && item.healthRecords && (
              <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                Health Records
              </span>
            )}
            {!isPet && item.comparePrice && (
              <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                {Math.round((1 - item.price / item.comparePrice) * 100)}% OFF
              </span>
            )}
          </div>
          
          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(item.id);
            }}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all"
          >
            <Heart className={`w-5 h-5 ${isInWishlist ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
          </button>
          
          {/* Quick View on Hover */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button
              onClick={() => setSelectedItem(item)}
              className="bg-white text-purple-600 px-4 py-2 rounded-lg font-medium hover:bg-purple-50 transition-all transform -translate-y-2 group-hover:translate-y-0"
            >
              <Eye className="w-4 h-4 inline mr-2" />
              Quick View
            </button>
          </div>
        </div>
        
        <div className="p-4">
          <div className="mb-2">
            <h3 className="font-semibold text-gray-800 text-lg">{item.name}</h3>
            {isPet ? (
              <p className="text-sm text-gray-600">{item.breed} • {item.age}</p>
            ) : (
              <p className="text-sm text-gray-600">{item.category}</p>
            )}
          </div>
          
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-2xl font-bold text-purple-600">₹{item.price.toLocaleString()}</p>
              {!isPet && item.comparePrice && (
                <p className="text-sm text-gray-500 line-through">₹{item.comparePrice.toLocaleString()}</p>
              )}
            </div>
            <div className="text-right">
              {isPet ? (
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-1" />
                  {item.location}
                </div>
              ) : (
                <p className="text-sm text-gray-600">{item.stock} in stock</p>
              )}
            </div>
          </div>
          
          {/* Seller/Breeder Info */}
          <div className="flex items-center justify-between mb-3 pb-3 border-b">
            <div className="flex items-center space-x-2">
              {isPet && item.breeder.verified && (
                <Shield className="w-4 h-4 text-green-500" />
              )}
              <span className="text-sm text-gray-700">
                {isPet ? item.breeder.name : item.seller.name}
              </span>
            </div>
            <div className="flex items-center text-sm">
              <Star className="w-4 h-4 text-yellow-500 mr-1" />
              <span className="font-medium">
                {isPet ? item.breeder.rating : item.seller.rating}
              </span>
              <span className="text-gray-500 ml-1">
                ({isPet ? item.breeder.reviews : item.seller.reviews})
              </span>
            </div>
          </div>
          
          {/* Action Button */}
          <button
            onClick={() => addToCart(item)}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-medium hover:shadow-lg transition-all flex items-center justify-center"
          >
            {isPet ? (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Buy Now
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  const OrderCard = ({ order }) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-700',
      processing: 'bg-blue-100 text-blue-700',
      in_transit: 'bg-purple-100 text-purple-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };

    return (
      <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h4 className="font-semibold text-gray-800 text-lg">{order.itemName}</h4>
            <p className="text-sm text-gray-600">Order #{order.id} • {order.seller}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
            {order.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-sm text-gray-600">Amount</p>
            <p className="font-semibold">₹{order.amount.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Order Date</p>
            <p className="font-medium">{order.orderDate}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Delivery Date</p>
            <p className="font-medium">{order.deliveryDate || 'Pending'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Tracking</p>
            <p className="font-medium text-purple-600">{order.trackingNumber}</p>
          </div>
        </div>
        
        {order.escrowStatus && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Shield className="w-5 h-5 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-800">
                  Payment in Escrow - Will be released after delivery confirmation
                </span>
              </div>
              {order.status === 'delivered' && (
                <button className="text-sm bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors">
                  Release Payment
                </button>
              )}
            </div>
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <button className="text-purple-600 hover:text-purple-700 font-medium flex items-center">
            <Truck className="w-4 h-4 mr-1" />
            Track Order
          </button>
          <button className="text-gray-600 hover:text-gray-700 font-medium flex items-center">
            <MessageSquare className="w-4 h-4 mr-1" />
            Contact Seller
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold text-gray-800">PetPals Marketplace</h1>
              
              {/* Search Bar */}
              <div className="relative w-96 hidden md:block">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search pets, products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Cart */}
              <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cart.reduce((sum, item) => sum + (item.quantity || 1), 0)}
                  </span>
                )}
              </button>
              
              {/* Notifications */}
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
              
              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-800">{mockUserData.name}</p>
                  <p className="text-xs text-gray-500">{mockUserData.location}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-sm h-screen sticky top-16 hidden lg:block">
          <nav className="p-4">
            <ul className="space-y-2">
              {[
                { id: 'browse', label: 'Browse', icon: Grid },
                { id: 'orders', label: 'My Orders', icon: Package },
                { id: 'wishlist', label: 'Wishlist', icon: Heart },
                { id: 'messages', label: 'Messages', icon: MessageSquare },
                { id: 'profile', label: 'Profile', icon: User },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                        activeTab === item.id
                          ? 'bg-purple-50 text-purple-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                      {item.id === 'wishlist' && wishlist.length > 0 && (
                        <span className="ml-auto bg-purple-100 text-purple-600 text-xs px-2 py-0.5 rounded-full">
                          {wishlist.length}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === 'browse' && (
            <div>
              {/* Filters Bar */}
              <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    {/* Type Filter */}
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                    >
                      <option value="all">All Items</option>
                      <option value="pet">Pets Only</option>
                      <option value="product">Products Only</option>
                    </select>
                    
                    {/* Category Filter (for products) */}
                    {filterType !== 'pet' && (
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                      >
                        <option value="all">All Categories</option>
                        <option value="Food">Pet Food</option>
                        <option value="Toys">Toys</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Grooming">Grooming</option>
                        <option value="Health">Health</option>
                      </select>
                    )}
                    
                    {/* Price Range */}
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min}
                        onChange={(e) => setPriceRange({...priceRange, min: parseInt(e.target.value) || 0})}
                        className="w-24 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                      />
                      <span className="text-gray-500">-</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max}
                        onChange={(e) => setPriceRange({...priceRange, max: parseInt(e.target.value) || 100000})}
                        className="w-24 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  
                  {/* View Toggle */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewType('grid')}
                      className={`p-2 rounded-lg ${viewType === 'grid' ? 'bg-purple-100 text-purple-600' : 'text-gray-400'}`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewType('list')}
                      className={`p-2 rounded-lg ${viewType === 'list' ? 'bg-purple-100 text-purple-600' : 'text-gray-400'}`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Results Count */}
              <div className="mb-4">
                <p className="text-gray-600">
                  Showing <span className="font-semibold">{filteredItems.length}</span> results
                </p>
              </div>

              {/* Items Grid */}
              <div className={viewType === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                : "space-y-4"
              }>
                {filteredItems.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h2>
              <div className="space-y-4">
                {mockMarketplaceData.orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">My Wishlist</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {allItems
                  .filter(item => wishlist.includes(item.id))
                  .map((item) => (
                    <ItemCard key={item.id} item={item} />
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Quick View Modal */}
      {selectedItem && !showPurchaseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{selectedItem.name}</h2>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="bg-gray-100 rounded-xl p-16 flex items-center justify-center">
                    <span className="text-8xl">{selectedItem.images[0]}</span>
                  </div>
                </div>
                
                <div>
                  <div className="mb-6">
                    <p className="text-3xl font-bold text-purple-600 mb-2">
                      ₹{selectedItem.price.toLocaleString()}
                    </p>
                    {selectedItem.type === 'pet' ? (
                      <p className="text-gray-600">{selectedItem.breed} • {selectedItem.age}</p>
                    ) : (
                      <p className="text-gray-600">{selectedItem.category}</p>
                    )}
                  </div>
                  
                  <div className="space-y-4 mb-6">
                    {selectedItem.type === 'pet' ? (
                      <>
                        <div className="flex items-center space-x-2">
                          <MapPin className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-700">{selectedItem.location}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-5 h-5 text-green-500" />
                          <span className="text-gray-700">AWBI Verified Breeder</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                          <span className="text-gray-700">Health Records Available</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-2">
                          <Package className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-700">{selectedItem.stock} units in stock</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Truck className="w-5 h-5 text-gray-400" />
                          <span className="text-gray-700">Free delivery above ₹500</span>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => {
                        addToCart(selectedItem);
                        setSelectedItem(null);
                      }}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                    >
                      {selectedItem.type === 'pet' ? 'Proceed to Buy' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => toggleWishlist(selectedItem.id)}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        wishlist.includes(selectedItem.id)
                          ? 'border-red-500 text-red-500'
                          : 'border-gray-300 text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <Heart className={`w-6 h-6 ${wishlist.includes(selectedItem.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyerDashboard;