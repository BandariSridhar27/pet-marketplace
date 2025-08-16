'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Filter, MapPin, Star, Heart, Shield, Clock, CreditCard } from 'lucide-react';
import Header from '@/components/common/Header';

// Mock data for demonstration
const featuredPets = [
  {
    id: 1,
    name: "Buddy",
    breed: "Golden Retriever",
    age: "3 months",
    price: "₹35,000",
    location: "Mumbai, MH",
    image: "🐕",
    rating: 4.8,
    breeder: "Happy Tails Kennel",
    verified: true
  },
  {
    id: 2,
    name: "Luna",
    breed: "Persian Cat",
    age: "2 months",
    price: "₹25,000",
    location: "Delhi, DL",
    image: "🐈",
    rating: 4.9,
    breeder: "Purrfect Paws",
    verified: true
  },
  {
    id: 3,
    name: "Max",
    breed: "Labrador",
    age: "4 months",
    price: "₹30,000",
    location: "Bangalore, KA",
    image: "🐕‍🦺",
    rating: 4.7,
    breeder: "Loyal Companions",
    verified: true
  }
];

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-800 mb-6">
              Find Your Perfect
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"> Furry Friend</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Connect with verified breeders and find your ideal pet companion. 
              All breeders are AWBI certified for your peace of mind.
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto mb-8">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                <Search />
              </div>
              <input
                type="text"
                placeholder="Search by pet name, breed, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-lg border-2 border-purple-200 rounded-2xl focus:border-purple-400 focus:outline-none shadow-lg"
              />
              <button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl hover:shadow-lg transition-all">
                Search
              </button>
            </div>
            
            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {['all', 'dogs', 'cats', 'birds', 'rabbits'].map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 text-8xl opacity-10 animate-pulse">🐕</div>
        <div className="absolute top-32 right-20 text-6xl opacity-10 animate-bounce">🐈</div>
        <div className="absolute bottom-20 left-20 text-7xl opacity-10 animate-pulse">🐕‍🦺</div>
        <div className="absolute bottom-32 right-10 text-5xl opacity-10 animate-bounce">🐩</div>
      </section>
      
      {/* Stats Section */}
      <section className="py-12 bg-white bg-opacity-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-purple-400 text-center">
              <div className="text-3xl mb-2">🏆</div>
              <div className="text-2xl font-bold text-purple-600">500+</div>
              <div className="text-gray-600">Verified Breeders</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-pink-400 text-center">
              <div className="text-3xl mb-2">🐾</div>
              <div className="text-2xl font-bold text-pink-600">10,000+</div>
              <div className="text-gray-600">Happy Pets</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-orange-400 text-center">
              <div className="text-3xl mb-2">❤️</div>
              <div className="text-2xl font-bold text-orange-600">50,000+</div>
              <div className="text-gray-600">Happy Families</div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-green-400 text-center">
              <div className="text-3xl mb-2">💳</div>
              <div className="text-2xl font-bold text-green-600">EMI</div>
              <div className="text-gray-600">Available</div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Pets */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Featured Pets</h2>
            <p className="text-xl text-gray-600">Discover adorable pets looking for their forever homes</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPets.map((pet) => (
              <div key={pet.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:scale-105">
                <div className="relative h-48 bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center">
                  <div className="text-8xl">{pet.image}</div>
                  {pet.verified && (
                    <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center">
                      <Shield size={14} className="mr-1" />
                      AWBI Verified
                    </div>
                  )}
                  <button className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-red-50 transition-all">
                    <Heart size={20} className="text-gray-400 hover:text-red-500" />
                  </button>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xl font-bold text-gray-800">{pet.name}</h4>
                    <div className="flex items-center text-yellow-500">
                      <Star size={16} fill="currentColor" />
                      <span className="text-sm text-gray-600 ml-1">{pet.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-1">{pet.breed} • {pet.age}</p>
                  <div className="flex items-center text-gray-500 text-sm mb-3">
                    <MapPin size={14} className="mr-1" />
                    {pet.location}
                  </div>
                  <div className="text-2xl font-bold text-purple-600 mb-2">{pet.price}</div>
                  <div className="text-sm text-gray-500 mb-4">
                    <span className="mr-1">🏠</span>
                    {pet.breeder}
                  </div>
                  <Link 
                    href={`/pets/${pet.id}`}
                    className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-semibold text-center hover:shadow-lg transition-all"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link 
              href="/pets"
              className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Browse All Pets
            </Link>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-16 bg-white bg-opacity-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Why Choose PetPals?</h2>
            <p className="text-xl text-gray-600">We make pet adoption safe, simple, and secure</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Verified Breeders</h3>
              <p className="text-gray-600">All breeders are AWBI certified and thoroughly vetted</p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-r from-pink-500 to-orange-500 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Health Records</h3>
              <p className="text-gray-600">Complete vaccination and health history for every pet</p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Secure Payments</h3>
              <p className="text-gray-600">Safe transactions with EMI options available</p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock size={32} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">24/7 Support</h3>
              <p className="text-gray-600">Round-the-clock assistance for all your queries</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-12 text-white">
            <h2 className="text-4xl font-bold mb-4">Ready to Find Your Perfect Pet?</h2>
            <p className="text-xl mb-8 opacity-90">Join thousands of happy pet parents today</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/auth/signup"
                className="bg-white text-purple-600 px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Get Started
              </Link>
              <Link 
                href="/about"
                className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white hover:text-purple-600 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-2">🐾</span>
                <h3 className="text-xl font-bold">PetPals</h3>
              </div>
              <p className="text-gray-400">Your trusted partner in finding the perfect pet companion</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/pets" className="hover:text-white">Browse Pets</Link></li>
                <li><Link href="/breeders" className="hover:text-white">Find Breeders</Link></li>
                <li><Link href="/about" className="hover:text-white">About Us</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">For Breeders</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/breeder/signup" className="hover:text-white">Join as Breeder</Link></li>
                <li><Link href="/breeder/guidelines" className="hover:text-white">Guidelines</Link></li>
                <li><Link href="/breeder/verification" className="hover:text-white">Verification Process</Link></li>
                <li><Link href="/breeder/support" className="hover:text-white">Breeder Support</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Connect With Us</h4>
              <p className="text-gray-400 mb-4">Stay updated with our latest pets and offers</p>
              <div className="flex space-x-4">
                <button className="text-2xl hover:scale-110 transition-transform">📘</button>
                <button className="text-2xl hover:scale-110 transition-transform">📸</button>
                <button className="text-2xl hover:scale-110 transition-transform">🐦</button>
                <button className="text-2xl hover:scale-110 transition-transform">📧</button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 PetPals Marketplace. All rights reserved. Made with ❤️ for pet lovers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}