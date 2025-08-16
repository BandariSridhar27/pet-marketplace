'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Heart, ShoppingBag, Search, Clock, Star, Camera, 
  Calendar, MapPin, Bell, TrendingUp, Award, Users,
  PawPrint, Home, Settings, ChevronRight, Package,
  MessageCircle, BookOpen, Shield, Sparkles
} from 'lucide-react';

// Mock data - in real app, this would come from API
const mockUserData = {
  name: "Ananya Sharma",
  email: "ananya@example.com",
  joinDate: "2024-01-15",
  avatar: "👩",
  profileCompletion: 85,
  stats: {
    adoptedPets: 2,
    wishlistCount: 5,
    savedSearches: 3,
    communityPosts: 12,
    helpfulVotes: 45
  },
  recentActivity: [
    {
      id: 1,
      type: 'adoption',
      title: 'Adopted Buddy',
      description: 'Golden Retriever puppy',
      date: '2024-01-20',
      icon: '🐕'
    },
    {
      id: 2,
      type: 'review',
      title: 'Left a review',
      description: 'Rated Happy Tails Kennel 5 stars',
      date: '2024-01-22',
      icon: '⭐'
    },
    {
      id: 3,
      type: 'community',
      title: 'Shared success story',
      description: 'Posted about Buddy\'s first day home',
      date: '2024-01-25',
      icon: '📝'
    }
  ],
  myPets: [
    {
      id: 1,
      name: "Buddy",
      breed: "Golden Retriever",
      adoptedDate: "2024-01-20",
      age: "6 months",
      image: "🐕",
      nextVetVisit: "2024-02-15",
      vaccinesDue: true
    },
    {
      id: 2,
      name: "Luna",
      breed: "Persian Cat",
      adoptedDate: "2023-11-10",
      age: "1 year",
      image: "🐈",
      nextVetVisit: "2024-03-01",
      vaccinesDue: false
    }
  ],
  wishlist: [
    {
      id: 3,
      name: "Max",
      breed: "Labrador",
      price: "₹30,000",
      image: "🐕‍🦺",
      breeder: "Loyal Companions"
    },
    {
      id: 4,
      name: "Bella",
      breed: "Beagle",
      price: "₹25,000",
      image: "🐕",
      breeder: "Happy Paws"
    }
  ],
  savedSearches: [
    { id: 1, query: "Golden Retriever puppies in Mumbai", count: 12 },
    { id: 2, query: "Persian cats under 25000", count: 8 },
    { id: 3, query: "Hypoallergenic dogs", count: 15 }
  ]
};

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const ProfileCompletionCard = () => {
    const steps = [
      { label: 'Basic Info', completed: true },
      { label: 'Phone Verified', completed: true },
      { label: 'Address Added', completed: true },
      { label: 'Pet Preferences', completed: false },
      { label: 'Profile Photo', completed: false }
    ];

    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Complete Your Profile</h3>
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Profile Completion</span>
              <span className="text-sm font-semibold text-purple-600">{mockUserData.profileCompletion}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                style={{ width: `${mockUserData.profileCompletion}%` }}
              />
            </div>
          </div>
        </div>
        <div className="space-y-2">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center text-sm">
              {step.completed ? (
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white text-xs">✓</span>
                </div>
              ) : (
                <div className="w-5 h-5 border-2 border-gray-300 rounded-full mr-3" />
              )}
              <span className={step.completed ? 'text-gray-600' : 'text-gray-400'}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
        <Link 
          href="/profile/edit"
          className="mt-4 text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center"
        >
          Complete Profile <ChevronRight size={16} className="ml-1" />
        </Link>
      </div>
    );
  };

  const QuickActionCard = ({ icon: Icon, title, description, link, color }) => (
    <Link 
      href={link}
      className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all group"
    >
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <h4 className="font-semibold text-gray-800 mb-1 group-hover:text-purple-600 transition-colors">
        {title}
      </h4>
      <p className="text-sm text-gray-600">{description}</p>
    </Link>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <div className="text-6xl">{mockUserData.avatar}</div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  Welcome back, {mockUserData.name.split(' ')[0]}!
                </h1>
                <p className="text-gray-600">Pet parent since {new Date(mockUserData.joinDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                <div className="flex items-center mt-2 space-x-3">
                  <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                    <PawPrint size={16} className="mr-1" /> {mockUserData.stats.adoptedPets} Pets Adopted
                  </span>
                  <span className="bg-pink-100 text-pink-600 px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                    <Heart size={16} className="mr-1" /> Active Pet Parent
                  </span>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <Link 
                href="/pets"
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Find a Pet
              </Link>
              <Link 
                href="/community/share"
                className="bg-white border-2 border-purple-500 text-purple-600 px-6 py-3 rounded-xl font-semibold hover:bg-purple-50 transition-all"
              >
                Share Story
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-lg text-center">
            <div className="text-3xl mb-2">🐾</div>
            <div className="text-2xl font-bold text-purple-600">{mockUserData.stats.adoptedPets}</div>
            <div className="text-sm text-gray-600">My Pets</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg text-center">
            <div className="text-3xl mb-2">❤️</div>
            <div className="text-2xl font-bold text-pink-600">{mockUserData.stats.wishlistCount}</div>
            <div className="text-sm text-gray-600">Wishlist</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg text-center">
            <div className="text-3xl mb-2">🔍</div>
            <div className="text-2xl font-bold text-blue-600">{mockUserData.stats.savedSearches}</div>
            <div className="text-sm text-gray-600">Saved Searches</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg text-center">
            <div className="text-3xl mb-2">📝</div>
            <div className="text-2xl font-bold text-green-600">{mockUserData.stats.communityPosts}</div>
            <div className="text-sm text-gray-600">Posts</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg text-center">
            <div className="text-3xl mb-2">👍</div>
            <div className="text-2xl font-bold text-orange-600">{mockUserData.stats.helpfulVotes}</div>
            <div className="text-sm text-gray-600">Helpful Votes</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2">
            {/* Navigation Tabs */}
            <div className="bg-white rounded-2xl shadow-lg mb-6">
              <div className="flex border-b">
                {[
                  { id: 'overview', label: 'Overview', icon: Home },
                  { id: 'mypets', label: 'My Pets', icon: PawPrint },
                  { id: 'wishlist', label: 'Wishlist', icon: Heart },
                  { id: 'activity', label: 'Activity', icon: Clock }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center px-6 py-4 font-medium transition-all flex-1 justify-center ${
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

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <QuickActionCard
                          icon={Search}
                          title="Find Your Next Pet"
                          description="Browse available pets near you"
                          link="/pets"
                          color="bg-gradient-to-r from-purple-500 to-pink-500"
                        />
                        <QuickActionCard
                          icon={Calendar}
                          title="Pet Care Calendar"
                          description="Track vaccinations & appointments"
                          link="/care/calendar"
                          color="bg-gradient-to-r from-blue-500 to-cyan-500"
                        />
                        <QuickActionCard
                          icon={MessageCircle}
                          title="Join Discussions"
                          description="Connect with other pet parents"
                          link="/community"
                          color="bg-gradient-to-r from-green-500 to-emerald-500"
                        />
                        <QuickActionCard
                          icon={BookOpen}
                          title="Pet Care Guides"
                          description="Learn about pet care & training"
                          link="/guides"
                          color="bg-gradient-to-r from-orange-500 to-red-500"
                        />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
                      <div className="space-y-3">
                        {mockUserData.recentActivity.map(activity => (
                          <div key={activity.id} className="flex items-start p-4 bg-gray-50 rounded-xl">
                            <div className="text-3xl mr-4">{activity.icon}</div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800">{activity.title}</h4>
                              <p className="text-sm text-gray-600">{activity.description}</p>
                              <p className="text-xs text-gray-500 mt-1">{activity.date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* My Pets Tab */}
                {activeTab === 'mypets' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">My Furry Family</h3>
                    {mockUserData.myPets.length > 0 ? (
                      <div className="space-y-4">
                        {mockUserData.myPets.map(pet => (
                          <div key={pet.id} className="bg-gray-50 rounded-2xl p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center space-x-4">
                                <div className="text-6xl">{pet.image}</div>
                                <div>
                                  <h4 className="text-xl font-bold text-gray-800">{pet.name}</h4>
                                  <p className="text-gray-600">{pet.breed} • {pet.age}</p>
                                  <p className="text-sm text-gray-500">Adopted on {pet.adoptedDate}</p>
                                  
                                  <div className="mt-3 space-y-2">
                                    <div className="flex items-center text-sm">
                                      <Calendar size={16} className="mr-2 text-blue-500" />
                                      <span className="text-gray-700">Next vet visit: {pet.nextVetVisit}</span>
                                    </div>
                                    {pet.vaccinesDue && (
                                      <div className="flex items-center text-sm">
                                        <Bell size={16} className="mr-2 text-orange-500" />
                                        <span className="text-orange-600 font-medium">Vaccines due soon!</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Link 
                                  href={`/pets/${pet.id}/health`}
                                  className="block text-center bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-all text-sm"
                                >
                                  Health Records
                                </Link>
                                <Link 
                                  href={`/pets/${pet.id}/gallery`}
                                  className="block text-center bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-all text-sm"
                                >
                                  Photo Gallery
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">🐾</div>
                        <h4 className="text-xl font-semibold text-gray-800 mb-2">No pets yet</h4>
                        <p className="text-gray-600 mb-6">Start your pet parenting journey today!</p>
                        <Link 
                          href="/pets"
                          className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                        >
                          Find a Pet
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Wishlist Tab */}
                {activeTab === 'wishlist' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">My Wishlist</h3>
                    {mockUserData.wishlist.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {mockUserData.wishlist.map(pet => (
                          <div key={pet.id} className="bg-white border rounded-xl p-4 hover:shadow-lg transition-all">
                            <div className="flex items-center justify-between mb-3">
                              <div className="text-4xl">{pet.image}</div>
                              <button className="text-red-500 hover:text-red-600">
                                <Heart size={20} fill="currentColor" />
                              </button>
                            </div>
                            <h4 className="font-semibold text-gray-800">{pet.name}</h4>
                            <p className="text-sm text-gray-600">{pet.breed}</p>
                            <p className="text-lg font-bold text-purple-600 mt-2">{pet.price}</p>
                            <p className="text-xs text-gray-500">{pet.breeder}</p>
                            <Link 
                              href={`/pets/${pet.id}`}
                              className="mt-3 block text-center bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 transition-all"
                            >
                              View Details
                            </Link>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">💔</div>
                        <h4 className="text-xl font-semibold text-gray-800 mb-2">Your wishlist is empty</h4>
                        <p className="text-gray-600 mb-6">Save pets you love for later!</p>
                        <Link 
                          href="/pets"
                          className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                        >
                          Browse Pets
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Activity Tab */}
                {activeTab === 'activity' && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Your Activity Timeline</h3>
                    <div className="space-y-4">
                      {mockUserData.recentActivity.map((activity, index) => (
                        <div key={activity.id} className="flex items-start">
                          <div className="flex flex-col items-center mr-4">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <span className="text-xl">{activity.icon}</span>
                            </div>
                            {index < mockUserData.recentActivity.length - 1 && (
                              <div className="w-0.5 h-16 bg-gray-300 mt-2"></div>
                            )}
                          </div>
                          <div className="flex-1 pb-8">
                            <h4 className="font-semibold text-gray-800">{activity.title}</h4>
                            <p className="text-sm text-gray-600">{activity.description}</p>
                            <p className="text-xs text-gray-500 mt-1">{activity.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ProfileCompletionCard />

            {/* Saved Searches */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Search size={20} className="mr-2" />
                Saved Searches
              </h3>
              <div className="space-y-3">
                {mockUserData.savedSearches.map(search => (
                  <Link 
                    key={search.id}
                    href={`/pets?q=${encodeURIComponent(search.query)}`}
                    className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
                  >
                    <p className="text-sm font-medium text-gray-700">{search.query}</p>
                    <p className="text-xs text-purple-600">{search.count} new matches</p>
                  </Link>
                ))}
              </div>
              <Link 
                href="/searches"
                className="mt-4 text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center"
              >
                Manage Searches <ChevronRight size={16} className="ml-1" />
              </Link>
            </div>

            {/* Pet Care Tips */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
              <div className="flex items-center mb-3">
                <Sparkles size={24} className="mr-2" />
                <h3 className="text-lg font-semibold">Pet Care Tip</h3>
              </div>
              <p className="text-sm mb-4">
                Did you know? Regular grooming not only keeps your pet looking good but also helps you check for any unusual lumps or skin issues early.
              </p>
              <Link 
                href="/guides/grooming"
                className="inline-block bg-white text-purple-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-all"
              >
                Learn More
              </Link>
            </div>

            {/* Community Highlight */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Users size={20} className="mr-2" />
                Community Highlight
              </h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="text-3xl mr-3">👨</div>
                  <div>
                    <p className="font-medium text-gray-800">Rahul's Story</p>
                    <p className="text-xs text-gray-600">How Max changed my life</p>
                  </div>
                </div>
                <p className="text-sm text-gray-700">
                  "Adopting Max was the best decision I ever made. He brings so much joy..."
                </p>
                <Link 
                  href="/community/stories/123"
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                >
                  Read Full Story →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}