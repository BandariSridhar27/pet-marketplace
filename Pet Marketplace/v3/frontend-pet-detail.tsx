import React, { useState } from 'react';
import { 
  Heart, Share2, MapPin, Calendar, Shield, Truck, 
  CheckCircle, Star, MessageSquare, Phone, Mail,
  ChevronLeft, ChevronRight, ZoomIn, Info, Clock,
  Package, AlertCircle, Award, Users, Home
} from 'lucide-react';

const PetDetailPage = () => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState('about');

  // Mock pet data
  const pet = {
    id: 1,
    name: 'Max',
    breed: 'Golden Retriever',
    species: 'Dog',
    gender: 'Male',
    age: '3 months',
    ageMonths: 3,
    price: 35000,
    originalPrice: 40000,
    location: 'Mumbai, Maharashtra',
    description: 'Max is a friendly and playful Golden Retriever puppy looking for his forever home. He has been raised in a loving environment and is great with children and other pets. Max is very intelligent and has already started basic training.',
    temperament: 'Friendly, Playful, Intelligent',
    trainingStatus: 'Basic commands, House training in progress',
    specialNotes: 'Loves to play fetch, needs regular exercise',
    color: 'Golden',
    weight: 8.5,
    vaccinated: true,
    neutered: false,
    microchipped: true,
    registeredWith: 'Kennel Club of India',
    images: [
      { url: '🐕', alt: 'Max front view' },
      { url: '🦮', alt: 'Max side view' },
      { url: '🐕‍🦺', alt: 'Max playing' },
      { url: '🐩', alt: 'Max with toys' }
    ],
    healthRecords: [
      { type: 'Vaccination', date: '2024-01-05', description: 'DHPP vaccine', vet: 'Dr. Sharma' },
      { type: 'Deworming', date: '2024-01-10', description: 'Regular deworming', vet: 'Dr. Sharma' },
      { type: 'Health Checkup', date: '2024-01-15', description: 'General health examination', vet: 'Dr. Patel' }
    ],
    breeder: {
      id: 1,
      name: 'Happy Tails Kennel',
      rating: 4.8,
      reviews: 127,
      verified: true,
      memberSince: '2020',
      totalSold: 245,
      responseTime: '< 2 hours',
      location: 'Mumbai',
      specialization: 'Golden Retrievers, Labradors',
      description: 'Professional breeder with 15+ years of experience',
      licenseNumber: 'AWBI/2024/MH/12345'
    }
  };

  // Image Gallery Component
  const ImageGallery = () => (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl overflow-hidden h-96 flex items-center justify-center group">
        <span className="text-9xl">{pet.images[selectedImageIndex].url}</span>
        
        {/* Navigation Arrows */}
        {pet.images.length > 1 && (
          <>
            <button
              onClick={() => setSelectedImageIndex((prev) => (prev === 0 ? pet.images.length - 1 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setSelectedImageIndex((prev) => (prev === pet.images.length - 1 ? 0 : prev + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
        
        {/* Zoom Button */}
        <button className="absolute top-4 right-4 p-2 bg-white/80 rounded-full shadow-lg">
          <ZoomIn className="w-5 h-5" />
        </button>
      </div>
      
      {/* Thumbnail Images */}
      {pet.images.length > 1 && (
        <div className="flex space-x-2 overflow-x-auto">
          {pet.images.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImageIndex(index)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                selectedImageIndex === index ? 'border-purple-500 shadow-lg' : 'border-gray-200'
              }`}
            >
              <div className="w-full h-full bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center hover:scale-110 transition-transform">
                <span className="text-3xl">{image.url}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Health Records Component
  const HealthRecords = () => (
    <div className="space-y-3">
      {pet.healthRecords.map((record, index) => (
        <div key={index} className="bg-gray-50 rounded-lg p-4 flex items-start space-x-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-800">{record.type}</h4>
              <span className="text-sm text-gray-500">{record.date}</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{record.description}</p>
            <p className="text-sm text-gray-500 mt-1">By {record.vet}</p>
          </div>
        </div>
      ))}
    </div>
  );

  // Breeder Info Component
  const BreederInfo = () => (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{pet.breeder.name}</h3>
            {pet.breeder.verified && (
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                <Shield className="w-3 h-3 mr-1" />
                Verified
              </span>
            )}
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
              <span>{pet.breeder.rating} ({pet.breeder.reviews} reviews)</span>
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{pet.breeder.location}</span>
            </div>
          </div>
        </div>
        <button className="px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
          View Profile
        </button>
      </div>
      
      <p className="text-gray-700 mb-4">{pet.breeder.description}</p>
      
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-white rounded-lg p-3">
          <p className="text-gray-500">Member Since</p>
          <p className="font-medium">{pet.breeder.memberSince}</p>
        </div>
        <div className="bg-white rounded-lg p-3">
          <p className="text-gray-500">Pets Sold</p>
          <p className="font-medium">{pet.breeder.totalSold}+</p>
        </div>
        <div className="bg-white rounded-lg p-3">
          <p className="text-gray-500">Response Time</p>
          <p className="font-medium">{pet.breeder.responseTime}</p>
        </div>
        <div className="bg-white rounded-lg p-3">
          <p className="text-gray-500">License</p>
          <p className="font-medium text-xs">{pet.breeder.licenseNumber}</p>
        </div>
      </div>
    </div>
  );

  // Contact Modal
  const ContactModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Contact Breeder</h3>
        
        <div className="space-y-4">
          <button className="w-full flex items-center justify-between p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <div className="flex items-center">
              <Phone className="w-5 h-5 text-green-600 mr-3" />
              <span className="font-medium">Call Breeder</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          
          <button className="w-full flex items-center justify-between p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <div className="flex items-center">
              <MessageSquare className="w-5 h-5 text-blue-600 mr-3" />
              <span className="font-medium">Send Message</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          
          <button className="w-full flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <div className="flex items-center">
              <Mail className="w-5 h-5 text-purple-600 mr-3" />
              <span className="font-medium">Email Inquiry</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800">Safety Tip</p>
              <p className="text-yellow-700 mt-1">
                Always meet the breeder in person and verify all documents before making any payment.
              </p>
            </div>
          </div>
        </div>
        
        <button
          onClick={() => setShowContactModal(false)}
          className="w-full mt-6 px-4 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <a href="/" className="hover:text-purple-600">Home</a>
          <span>/</span>
          <a href="/pets" className="hover:text-purple-600">Pets</a>
          <span>/</span>
          <a href={`/pets?species=${pet.species.toLowerCase()}`} className="hover:text-purple-600">{pet.species}s</a>
          <span>/</span>
          <span className="text-gray-800">{pet.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Images */}
          <div>
            <ImageGallery />
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">{pet.name}</h1>
                  <p className="text-lg text-gray-600">{pet.breed}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    className={`p-3 rounded-full border-2 transition-all ${
                      isWishlisted 
                        ? 'bg-red-50 border-red-200 text-red-500' 
                        : 'bg-white border-gray-200 text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                  <button className="p-3 bg-white rounded-full border-2 border-gray-200 text-gray-600 hover:text-purple-600 transition-colors">
                    <Share2 className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline space-x-3 mb-4">
                <span className="text-3xl font-bold text-purple-600">₹{pet.price.toLocaleString()}</span>
                {pet.originalPrice && (
                  <>
                    <span className="text-xl text-gray-400 line-through">₹{pet.originalPrice.toLocaleString()}</span>
                    <span className="bg-red-500 text-white px-2 py-1 rounded text-sm font-medium">
                      {Math.round((pet.originalPrice - pet.price) / pet.originalPrice * 100)}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="flex items-center space-x-2 text-gray-700">
                  <Info className="w-5 h-5 text-gray-400" />
                  <span>{pet.gender} • {pet.age}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <span>{pet.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Award className="w-5 h-5 text-gray-400" />
                  <span>{pet.registeredWith}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-700">
                  <Package className="w-5 h-5 text-gray-400" />
                  <span>{pet.weight} kg</span>
                </div>
              </div>

              {/* Health Badges */}
              <div className="flex flex-wrap gap-2 mb-6">
                {pet.vaccinated && (
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Vaccinated
                  </span>
                )}
                {pet.microchipped && (
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                    <Shield className="w-4 h-4 mr-1" />
                    Microchipped
                  </span>
                )}
                {!pet.neutered && (
                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                    Not Neutered
                  </span>
                )}
              </div>

              {/* CTA Buttons */}
              <div className="flex space-x-3">
                <button className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                  Buy Now
                </button>
                <button
                  onClick={() => setShowContactModal(true)}
                  className="flex-1 px-6 py-3 border-2 border-purple-500 text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
                >
                  Contact Breeder
                </button>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
              <div className="text-center">
                <Shield className="w-8 h-8 text-green-600 mx-auto mb-1" />
                <p className="text-xs text-gray-600">Verified Breeder</p>
              </div>
              <div className="text-center">
                <Truck className="w-8 h-8 text-blue-600 mx-auto mb-1" />
                <p className="text-xs text-gray-600">Safe Delivery</p>
              </div>
              <div className="text-center">
                <Home className="w-8 h-8 text-purple-600 mx-auto mb-1" />
                <p className="text-xs text-gray-600">Home Raised</p>
              </div>
            </div>

            {/* Tabs */}
            <div>
              <div className="flex space-x-1 border-b">
                {['about', 'health', 'breeder'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 font-medium capitalize transition-all ${
                      activeTab === tab
                        ? 'text-purple-600 border-b-2 border-purple-600'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="pt-6">
                {activeTab === 'about' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
                      <p className="text-gray-700 leading-relaxed">{pet.description}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Temperament</h3>
                      <p className="text-gray-700">{pet.temperament}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Training Status</h3>
                      <p className="text-gray-700">{pet.trainingStatus}</p>
                    </div>
                    
                    {pet.specialNotes && (
                      <div>
                        <h3 className="font-semibold text-gray-800 mb-2">Special Notes</h3>
                        <p className="text-gray-700">{pet.specialNotes}</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'health' && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-4">Health Records</h3>
                    <HealthRecords />
                  </div>
                )}

                {activeTab === 'breeder' && (
                  <BreederInfo />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Pets Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Similar Pets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Similar pet cards would go here */}
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && <ContactModal />}
    </div>
  );
};

export default PetDetailPage;