'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Heart, MessageCircle, Share2, Bookmark, TrendingUp, 
  Award, Camera, Video, Smile, Hash, Search, Filter,
  ThumbsUp, Clock, Eye, ChevronRight, Plus, Users,
  BookOpen, Lightbulb, Calendar, MapPin, Star
} from 'lucide-react';

// Mock data
const mockPosts = [
  {
    id: 1,
    author: {
      name: "Priya Sharma",
      avatar: "👩",
      badge: "Pet Parent",
      verified: true
    },
    category: "Success Story",
    title: "How Buddy Changed Our Lives",
    content: "Just wanted to share our amazing journey with Buddy! It's been 6 months since we adopted him from PetPals, and he has completely transformed our home. From being a shy puppy to now being the most confident and loving dog... ❤️",
    image: "🐕",
    images: ["🏠", "🎾", "🦴"],
    likes: 234,
    comments: 45,
    shares: 12,
    saved: 89,
    timeAgo: "2 hours ago",
    tags: ["#GoldenRetriever", "#AdoptionStory", "#HappyPet"]
  },
  {
    id: 2,
    author: {
      name: "Dr. Amit Verma",
      avatar: "👨‍⚕️",
      badge: "Veterinarian",
      verified: true
    },
    category: "Pet Care Tips",
    title: "5 Essential Vaccines Your Puppy Needs",
    content: "As a vet with 15 years of experience, I often see pet parents confused about vaccination schedules. Here's a simple guide: 1. DHPP (6-8 weeks), 2. Rabies (12-16 weeks)...",
    likes: 456,
    comments: 78,
    shares: 234,
    saved: 567,
    timeAgo: "5 hours ago",
    tags: ["#PetHealth", "#Vaccination", "#PuppyCare"]
  },
  {
    id: 3,
    author: {
      name: "Neha Patel",
      avatar: "👩",
      badge: "New Pet Parent",
      verified: false
    },
    category: "Question",
    title: "First-time cat owner - Need advice!",
    content: "Just adopted Luna (Persian, 3 months) yesterday! She's hiding under the bed and hasn't eaten much. Is this normal? Any tips to help her adjust? 🐈",
    image: "🐈",
    likes: 67,
    comments: 123,
    shares: 5,
    saved: 34,
    timeAgo: "1 hour ago",
    tags: ["#CatCare", "#NewPetParent", "#Help"]
  }
];

const trendingTopics = [
  { tag: "#PuppyTraining", posts: 234 },
  { tag: "#CatNutrition", posts: 189 },
  { tag: "#AdoptDontShop", posts: 567 },
  { tag: "#PetGrooming", posts: 145 },
  { tag: "#SeniorPets", posts: 89 }
];

const upcomingEvents = [
  {
    id: 1,
    title: "Mumbai Pet Adoption Drive",
    date: "Feb 15, 2024",
    location: "Juhu Beach",
    attendees: 234
  },
  {
    id: 2,
    title: "Free Vaccination Camp",
    date: "Feb 20, 2024",
    location: "Delhi NCR",
    attendees: 156
  }
];

const expertContributors = [
  { name: "Dr. Sarah Khan", role: "Veterinarian", avatar: "👩‍⚕️", posts: 45 },
  { name: "Raj Malhotra", role: "Dog Trainer", avatar: "👨", posts: 32 },
  { name: "Lisa Chen", role: "Pet Nutritionist", avatar: "👩", posts: 28 }
];

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Posts', icon: Hash },
    { id: 'stories', label: 'Success Stories', icon: Heart },
    { id: 'tips', label: 'Pet Care Tips', icon: Lightbulb },
    { id: 'questions', label: 'Q&A', icon: MessageCircle },
    { id: 'photos', label: 'Photo Gallery', icon: Camera }
  ];

  const PostCard = ({ post }) => {
    const [liked, setLiked] = useState(false);
    const [saved, setSaved] = useState(false);

    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        {/* Author Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="text-4xl mr-3">{post.author.avatar}</div>
            <div>
              <div className="flex items-center">
                <h4 className="font-semibold text-gray-800">{post.author.name}</h4>
                {post.author.verified && (
                  <div className="ml-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full text-xs font-medium">
                  {post.author.badge}
                </span>
                <span className="mx-2">•</span>
                <span>{post.timeAgo}</span>
              </div>
            </div>
          </div>
          <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            {post.category}
          </span>
        </div>

        {/* Post Content */}
        <h3 className="text-xl font-bold text-gray-800 mb-2">{post.title}</h3>
        <p className="text-gray-700 mb-4">{post.content}</p>

        {/* Images */}
        {post.image && (
          <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-xl p-8 mb-4 text-center">
            <span className="text-8xl">{post.image}</span>
          </div>
        )}

        {post.images && post.images.length > 0 && (
          <div className="grid grid-cols-3 gap-2 mb-4">
            {post.images.map((img, index) => (
              <div key={index} className="bg-gray-100 rounded-lg p-4 text-center">
                <span className="text-4xl">{img}</span>
              </div>
            ))}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag, index) => (
            <Link 
              key={index}
              href={`/community?tag=${encodeURIComponent(tag)}`}
              className="text-purple-600 hover:text-purple-700 text-sm font-medium"
            >
              {tag}
            </Link>
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setLiked(!liked)}
              className={`flex items-center space-x-2 ${liked ? 'text-red-500' : 'text-gray-600'} hover:text-red-500 transition-colors`}
            >
              <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
              <span className="text-sm font-medium">{post.likes + (liked ? 1 : 0)}</span>
            </button>
            <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-colors">
              <MessageCircle size={20} />
              <span className="text-sm font-medium">{post.comments}</span>
            </button>
            <button className="flex items-center space-x-2 text-gray-600 hover:text-green-500 transition-colors">
              <Share2 size={20} />
              <span className="text-sm font-medium">{post.shares}</span>
            </button>
          </div>
          <button 
            onClick={() => setSaved(!saved)}
            className={`${saved ? 'text-purple-600' : 'text-gray-600'} hover:text-purple-600 transition-colors`}
          >
            <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    );
  };

  const CreatePostModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Share with the Community</h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
            <select className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none">
              <option value="">Select a category</option>
              <option value="story">Success Story</option>
              <option value="tip">Pet Care Tip</option>
              <option value="question">Question</option>
              <option value="photo">Photo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
            <input
              type="text"
              placeholder="Give your post a catchy title..."
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Content</label>
            <textarea
              placeholder="Share your story, tip, or question..."
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none h-32"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Add Photos/Videos</label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
              <Camera className="mx-auto text-gray-400 mb-3" size={40} />
              <p className="text-gray-600">Click to upload or drag and drop</p>
              <p className="text-xs text-gray-500 mt-1">PNG, JPG, MP4 up to 10MB</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Tags</label>
            <input
              type="text"
              placeholder="Add tags (e.g., #PuppyTraining #GoldenRetriever)"
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={() => setShowCreatePost(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-all"
            >
              Cancel
            </button>
            <button className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
              Post to Community
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Hero Section */}
      <section className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Pet Lovers <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Community</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">Share stories, get advice, and connect with fellow pet parents</p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search posts, topics, or users..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-400 focus:outline-none"
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-3xl font-bold text-purple-600">15K+</div>
                <div className="text-gray-600">Active Members</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-pink-600">2.5K+</div>
                <div className="text-gray-600">Success Stories</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-600">500+</div>
                <div className="text-gray-600">Daily Posts</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">50+</div>
                <div className="text-gray-600">Expert Contributors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Category Tabs */}
            <div className="bg-white rounded-2xl shadow-lg mb-6 p-1">
              <div className="flex space-x-1">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex-1 flex items-center justify-center px-4 py-3 rounded-xl font-medium transition-all ${
                      selectedCategory === category.id
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <category.icon size={18} className="mr-2" />
                    <span className="hidden md:inline">{category.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Create Post Button */}
            <button
              onClick={() => setShowCreatePost(true)}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transition-all mb-6 flex items-center justify-center"
            >
              <Plus size={20} className="mr-2" />
              Share Your Story
            </button>

            {/* Posts Feed */}
            <div>
              {mockPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Load More */}
            <button className="w-full bg-white text-purple-600 py-3 rounded-xl font-semibold hover:bg-purple-50 transition-all">
              Load More Posts
            </button>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trending Topics */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <TrendingUp size={20} className="mr-2 text-purple-600" />
                Trending Topics
              </h3>
              <div className="space-y-3">
                {trendingTopics.map((topic, index) => (
                  <Link 
                    key={index}
                    href={`/community?tag=${encodeURIComponent(topic.tag)}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-purple-50 transition-all"
                  >
                    <span className="text-purple-600 font-medium">{topic.tag}</span>
                    <span className="text-sm text-gray-500">{topic.posts} posts</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Calendar size={20} className="mr-2 text-pink-600" />
                Upcoming Events
              </h3>
              <div className="space-y-4">
                {upcomingEvents.map(event => (
                  <div key={event.id} className="border-l-4 border-pink-500 pl-4">
                    <h4 className="font-semibold text-gray-800">{event.title}</h4>
                    <p className="text-sm text-gray-600 flex items-center mt-1">
                      <Clock size={14} className="mr-1" />
                      {event.date}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center">
                      <MapPin size={14} className="mr-1" />
                      {event.location}
                    </p>
                    <p className="text-sm text-purple-600 mt-1">
                      {event.attendees} attending
                    </p>
                  </div>
                ))}
              </div>
              <Link 
                href="/events"
                className="mt-4 text-purple-600 hover:text-purple-700 text-sm font-medium flex items-center"
              >
                View All Events <ChevronRight size={16} className="ml-1" />
              </Link>
            </div>

            {/* Expert Contributors */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Award size={20} className="mr-2 text-orange-600" />
                Expert Contributors
              </h3>
              <div className="space-y-3">
                {expertContributors.map((expert, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-3xl mr-3">{expert.avatar}</span>
                      <div>
                        <p className="font-medium text-gray-800">{expert.name}</p>
                        <p className="text-xs text-gray-600">{expert.role}</p>
                      </div>
                    </div>
                    <span className="text-xs text-purple-600">{expert.posts} posts</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Community Guidelines */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-3 flex items-center">
                <BookOpen size={20} className="mr-2" />
                Community Guidelines
              </h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Be kind and respectful to all members
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Share accurate information only
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  No spam or promotional content
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  Report any concerning behavior
                </li>
              </ul>
              <Link 
                href="/community/guidelines"
                className="mt-4 inline-block bg-white text-purple-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-all"
              >
                Read Full Guidelines
              </Link>
            </div>

            {/* Help Center */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Need Help?</h3>
              <div className="space-y-3">
                <Link 
                  href="/guides/first-time-owner"
                  className="block p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all"
                >
                  <p className="font-medium text-purple-700">First-Time Pet Owner Guide</p>
                </Link>
                <Link 
                  href="/guides/emergency"
                  className="block p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-all"
                >
                  <p className="font-medium text-red-700">Emergency Pet Care</p>
                </Link>
                <Link 
                  href="/vets/nearby"
                  className="block p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-all"
                >
                  <p className="font-medium text-green-700">Find Nearby Vets</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreatePost && <CreatePostModal />}
    </div>
  );
}