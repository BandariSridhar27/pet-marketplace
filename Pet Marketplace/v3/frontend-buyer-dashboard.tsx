import React, { useState } from 'react';
import { 
  Heart, ShoppingBag, Clock, Star, Package, 
  ChevronRight, Search, Filter, MapPin, Calendar,
  MessageSquare, Phone, Mail, Share2, Bell,
  CreditCard, Truck, Shield, CheckCircle
} from 'lucide-react';

const BuyerDashboard = () => {
  const [activeTab, setActiveTab] = useState('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    species: 'all',
    breed: '',
    priceRange: 'all',
    location: '',
    vaccinated: false
  });

  // Mock user data
  const userData = {
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    phone: '+91 98765 43210',
    location: 'Mumbai, Maharashtra',
    joinDate: 'January 2024',
    avatar: '👤',
    stats: {
      wishlist: 5,
      orders: 2,
      spent: 85000,
      saved: 12000
    }
  };

  // Mock pet listings
  const [petListings] = useState([
    {
      id: 1,
      name: 'Max',
      breed: 'Golden Retriever',
      age: '3 months',
      price: 35000,
      originalPrice: 40000,
      location: 'Mumbai',
      breeder: 'Happy Tails Kennel',
      rating: 4.8,
      reviews: 45,
      vaccinated: true,
      image: '🐕',
      distance: '5 km',
      available: true
    },
    {
      id: 2,
      name: 'Luna',
      breed: 'Persian Cat',
      age: '2 months',
      price: 25000,
      location: 'Thane',
      breeder: 'Purrfect Paws',
      rating: 4.6,
      reviews: 32,
      vaccinated: true,
      image: '🐈',
      distance: '12 km',
      available: true
    },
    {
      id: 3,
      name: 'Rocky',
      breed: 'German Shepherd',
      age: '4 months',
      price: 42000,
      location: 'Pune',
      breeder: 'Elite Breeders',
      rating: 4.9,
      reviews: 67,
      vaccinated: false,
      image: '🐕‍🦺',
      distance: '45 km',
      available: true
    }
  ]);

  // Mock wishlist
  const [wishlist] = useState([
    { id: 1, name: 'Buddy', breed: 'Labrador', price: 30000, image: '🐕' },
    { id: 2, name: 'Mittens', breed: 'British Shorthair', price: 28000, image: '🐈' }
  ]);

  // Mock orders
  const [orders] = useState([
    {
      id: 'ORD001',
      pet: 'Charlie',
      breed: 'Beagle',
      price: 32000,
      status: 'in_transit',
      orderDate: '2024-01-15',
      expectedDelivery: '2024-01-22',
      breeder: 'Happy Tails Kennel'
    },
    {
      id: 'ORD002',
      pet: 'Whiskers',
      breed: 'Maine Coon',
      price: 35000,
      status: 'delivered',
      orderDate: '2024-01-05',
      deliveryDate: '2024-01-10',
      breeder: 'Purrfect Paws'
    }
  ]);

  // Pet Card Component
  const PetCard = ({ pet, showWishlist = true }) => {
    const [isWishlisted, setIsWishlisted] = useState(false);

    return (
      <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all group">
        <div className="relative">
          <div className="h-56 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
            <span className="text-7xl group-hover:scale-110 transition-transform">{pet.image}</span>
          </div>
          
          {showWishlist && (
            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
            </button>
          )}
          
          {pet.vaccinated && (
            <span className="absolute top-3 left-3 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium flex items-center">
              <CheckCircle className="w-3 h-3 mr-1" />
              Vaccinated
            </span>
          )}
          
          {pet.originalPrice && (
            <span className="absolute bottom-3 left-3 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
              {Math.round((pet.originalPrice - pet.price) / pet.originalPrice * 100)}% OFF
            </span>
          )}
        </div>
        
        <div className="p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{pet.name}</h3>
            <span className="text-xl font-bold text-purple-600">₹{pet.price.toLocaleString()}</span>
          </div>
          
          {pet.originalPrice && (
            <p className="text-sm text-gray-500 line-through mb-2">₹{pet.originalPrice.toLocaleString()}</p>
          )}
          
          <p className="text-gray-600 text-sm mb-3">{pet.breed} • {pet.age}</p>
          
          <div className="flex items-center text-sm text-gray-500 mb-3">
            <MapPin className="w-4 h-4 mr-1" />
            {pet.location} • {pet.distance}
          </div>
          
          <div className="border-t pt-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium text-gray-700">{pet.breeder}</p>
                <div className="flex items-center mt-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm text-gray-600 ml-1">{pet.rating} ({pet.reviews})</span>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <button className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all">
                View Details
              </button>
              <button className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <MessageSquare className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Order Card Component
  const OrderCard = ({ order }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-500">Order #{order.id}</p>
          <h3 className="text-lg font-semibold text-gray-800">{order.pet}</h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
          order.status === 'in_transit' ? 'bg-blue-100 text-blue-700' :
          'bg-yellow-100 text-yellow-700'
        }`}>
          {order.status.replace('_', ' ')}
        </span>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Breed:</span>
          <span className="font-medium">{order.breed}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Price:</span>
          <span className="font-medium">₹{order.price.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Breeder:</span>
          <span className="font-medium">{order.breeder}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Order Date:</span>
          <span className="font-medium">{order.orderDate}</span>
        </div>
        {order.status === 'in_transit' && (
          <div className="flex justify-between">
            <span className="text-gray-600">Expected Delivery:</span>
            <span className="font-medium text-blue-600">{order.expectedDelivery}</span>
          </div>
        )}
      </div>
      
      <div className="mt-4 pt-4 border-t flex space-x-2">
        <button className="flex-1 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors">
          Track Order
        </button>
        <button className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          Contact Breeder
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* User Header */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl">
                {userData.avatar}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Welcome, {userData.name}!</h1>
                <p className="text-gray-600">Member since {userData.joinDate}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-6 h-6" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                Edit Profile
              </button>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{userData.stats.wishlist}</p>
              <p className="text-sm text-gray-600">In Wishlist</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{userData.stats.orders}</p>
              <p className="text-sm text-gray-600">Orders</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">₹{(userData.stats.spent / 1000).toFixed(0)}K</p>
              <p className="text-sm text-gray-600">Total Spent</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">₹{(userData.stats.saved / 1000).toFixed(0)}K</p>
              <p className="text-sm text-gray-600">Total Saved</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-white rounded-lg p-1 shadow-sm">
          {['browse', 'wishlist', 'orders', 'compare'].map((tab) => (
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

        {/* Browse Tab */}
        {activeTab === 'browse' && (
          <div>
            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[300px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search by breed, location, or breeder..."
                      className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
                
                <select 
                  className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  value={selectedFilters.species}
                  onChange={(e) => setSelectedFilters({...selectedFilters, species: e.target.value})}
                >
                  <option value="all">All Species</option>
                  <option value="dog">Dogs</option>
                  <option value="cat">Cats</option>
                  <option value="bird">Birds</option>
                  <option value="rabbit">Rabbits</option>
                </select>
                
                <select 
                  className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  value={selectedFilters.priceRange}
                  onChange={(e) => setSelectedFilters({...selectedFilters, priceRange: e.target.value})}
                >
                  <option value="all">Any Price</option>
                  <option value="0-20000">Under ₹20,000</option>
                  <option value="20000-40000">₹20,000 - ₹40,000</option>
                  <option value="40000-60000">₹40,000 - ₹60,000</option>
                  <option value="60000+">Above ₹60,000</option>
                </select>
                
                <button className="px-6 py-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  More Filters
                </button>
              </div>
              
              {/* Quick Filters */}
              <div className="flex flex-wrap gap-2 mt-4">
                <button className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  Vaccinated Only
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                  Near Me
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                  Verified Breeders
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
                  On Sale
                </button>
              </div>
            </div>

            {/* Featured Banner */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-8 mb-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Find Your Perfect Companion</h2>
                  <p className="mb-4">Browse from 500+ verified pets from trusted breeders</p>
                  <div className="flex space-x-4">
                    <div className="flex items-center">
                      <Shield className="w-5 h-5 mr-2" />
                      <span>100% Verified</span>
                    </div>
                    <div className="flex items-center">
                      <Truck className="w-5 h-5 mr-2" />
                      <span>Safe Delivery</span>
                    </div>
                    <div className="flex items-center">
                      <CreditCard className="w-5 h-5 mr-2" />
                      <span>Secure Payment</span>
                    </div>
                  </div>
                </div>
                <div className="text-7xl">🐾</div>
              </div>
            </div>

            {/* Pet Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {petListings.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((pet) => (
                  <PetCard key={pet.id} pet={pet} showWishlist={false} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Your wishlist is empty</h3>
                <p className="text-gray-600 mb-6">Start adding pets you love to your wishlist</p>
                <button 
                  onClick={() => setActiveTab('browse')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Browse Pets
                </button>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            {orders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No orders yet</h3>
                <p className="text-gray-600 mb-6">Your order history will appear here</p>
                <button 
                  onClick={() => setActiveTab('browse')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Start Shopping
                </button>
              </div>
            )}
          </div>
        )}

        {/* Compare Tab */}
        {activeTab === 'compare' && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Compare Pets</h3>
              <p className="text-gray-600 mb-6">
                Add pets to compare their features, prices, and breeder ratings side by side
              </p>
              <button 
                onClick={() => setActiveTab('browse')}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Browse Pets to Compare
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyerDashboard;