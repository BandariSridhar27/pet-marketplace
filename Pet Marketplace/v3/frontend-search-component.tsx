import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Filter, MapPin, X, ChevronDown, 
  Sliders, Check, Loader, TrendingUp, Clock,
  Star, Shield, Heart, DollarSign
} from 'lucide-react';

const SearchAndFilter = ({ onSearch, onFilterChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const searchRef = useRef(null);

  // Filter states
  const [filters, setFilters] = useState({
    species: 'all',
    breed: '',
    priceMin: '',
    priceMax: '',
    ageMin: '',
    ageMax: '',
    gender: 'all',
    vaccinated: null,
    neutered: null,
    location: '',
    radius: 50,
    breederVerified: false,
    sortBy: 'relevance'
  });

  // Active filter count
  const activeFilterCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'sortBy') return false;
    if (key === 'species' && value === 'all') return false;
    if (key === 'gender' && value === 'all') return false;
    if (key === 'radius' && value === 50) return false;
    return value !== '' && value !== null && value !== false;
  }).length;

  // Mock suggestions (in real app, fetch from API)
  const mockSuggestions = [
    { type: 'breed', value: 'Golden Retriever', label: '🔍 Golden Retriever', count: 24 },
    { type: 'breed', value: 'German Shepherd', label: '🔍 German Shepherd', count: 18 },
    { type: 'breeder', value: 'Happy Tails Kennel', label: '🏪 Happy Tails Kennel', count: 15 },
    { type: 'pet', value: 'Golden puppies', label: '🐾 Golden puppies', count: 12 }
  ];

  // Handle search input
  const handleSearchInput = (value) => {
    setSearchQuery(value);
    if (value.length >= 2) {
      setShowSuggestions(true);
      // Filter suggestions based on input
      const filtered = mockSuggestions.filter(s => 
        s.value.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  // Handle search submit
  const handleSearch = () => {
    setShowSuggestions(false);
    setIsSearching(true);
    
    // Call parent callback
    if (onSearch) {
      onSearch(searchQuery);
    }
    
    setTimeout(() => setIsSearching(false), 1000);
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  // Reset filters
  const resetFilters = () => {
    const defaultFilters = {
      species: 'all',
      breed: '',
      priceMin: '',
      priceMax: '',
      ageMin: '',
      ageMax: '',
      gender: 'all',
      vaccinated: null,
      neutered: null,
      location: '',
      radius: 50,
      breederVerified: false,
      sortBy: 'relevance'
    };
    setFilters(defaultFilters);
    if (onFilterChange) {
      onFilterChange(defaultFilters);
    }
  };

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter Modal Component
  const FilterModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-4 pt-20 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Filters</h2>
          <button
            onClick={() => setShowFilters(false)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Species */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Species</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {['all', 'dog', 'cat', 'bird', 'rabbit'].map((species) => (
                <button
                  key={species}
                  onClick={() => handleFilterChange('species', species)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all capitalize ${
                    filters.species === species
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {species === 'all' ? 'All Species' : species}
                </button>
              ))}
            </div>
          </div>

          {/* Breed */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Breed</label>
            <input
              type="text"
              placeholder="Enter breed name"
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
              value={filters.breed}
              onChange={(e) => handleFilterChange('breed', e.target.value)}
            />
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Price Range (₹)</label>
            <div className="flex items-center space-x-3">
              <input
                type="number"
                placeholder="Min"
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={filters.priceMin}
                onChange={(e) => handleFilterChange('priceMin', e.target.value)}
              />
              <span className="text-gray-500">to</span>
              <input
                type="number"
                placeholder="Max"
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={filters.priceMax}
                onChange={(e) => handleFilterChange('priceMax', e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                { label: 'Under ₹20k', min: 0, max: 20000 },
                { label: '₹20k-40k', min: 20000, max: 40000 },
                { label: '₹40k-60k', min: 40000, max: 60000 },
                { label: 'Above ₹60k', min: 60000, max: '' }
              ].map((range) => (
                <button
                  key={range.label}
                  onClick={() => {
                    handleFilterChange('priceMin', range.min.toString());
                    handleFilterChange('priceMax', range.max.toString());
                  }}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          {/* Age Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Age (months)</label>
            <div className="flex items-center space-x-3">
              <input
                type="number"
                placeholder="Min"
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={filters.ageMin}
                onChange={(e) => handleFilterChange('ageMin', e.target.value)}
              />
              <span className="text-gray-500">to</span>
              <input
                type="number"
                placeholder="Max"
                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={filters.ageMax}
                onChange={(e) => handleFilterChange('ageMax', e.target.value)}
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Gender</label>
            <div className="grid grid-cols-3 gap-2">
              {['all', 'male', 'female'].map((gender) => (
                <button
                  key={gender}
                  onClick={() => handleFilterChange('gender', gender)}
                  className={`px-4 py-2 rounded-lg border-2 transition-all capitalize ${
                    filters.gender === gender
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {gender === 'all' ? 'Any Gender' : gender}
                </button>
              ))}
            </div>
          </div>

          {/* Health Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Health Status</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  checked={filters.vaccinated === true}
                  onChange={(e) => handleFilterChange('vaccinated', e.target.checked ? true : null)}
                />
                <span className="text-gray-700">Vaccinated Only</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  checked={filters.neutered === true}
                  onChange={(e) => handleFilterChange('neutered', e.target.checked ? true : null)}
                />
                <span className="text-gray-700">Neutered/Spayed Only</span>
              </label>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <div className="space-y-3">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Enter city or state"
                  className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                />
              </div>
              
              {filters.location && (
                <div>
                  <label className="block text-sm text-gray-600 mb-2">
                    Within {filters.radius} km
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="10"
                    value={filters.radius}
                    onChange={(e) => handleFilterChange('radius', parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>10 km</span>
                    <span>200 km</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Verified Breeder */}
          <div>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                checked={filters.breederVerified}
                onChange={(e) => handleFilterChange('breederVerified', e.target.checked)}
              />
              <span className="text-gray-700 font-medium">Verified Breeders Only</span>
              <Shield className="w-4 h-4 text-green-600" />
            </label>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white p-6 border-t flex items-center justify-between">
          <button
            onClick={resetFilters}
            className="text-gray-600 hover:text-gray-800 font-medium"
          >
            Reset All
          </button>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowFilters(false)}
              className="px-6 py-2 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => setShowFilters(false)}
              className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        {/* Search Bar */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[300px] relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by breed, location, or breeder..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              {isSearching && (
                <Loader className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-500 w-5 h-5 animate-spin" />
              )}
            </div>

            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg z-10">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSearchQuery(suggestion.value);
                      setShowSuggestions(false);
                      handleSearch();
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center justify-between group"
                  >
                    <span>{suggestion.label}</span>
                    <span className="text-sm text-gray-500 group-hover:text-gray-700">
                      {suggestion.count} results
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(true)}
            className="px-6 py-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center relative"
          >
            <Filter className="w-5 h-5 mr-2" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="relative">
            <button className="px-6 py-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center">
              <Sliders className="w-5 h-5 mr-2" />
              Sort by
              <ChevronDown className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={() => handleFilterChange('vaccinated', !filters.vaccinated)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filters.vaccinated
                ? 'bg-purple-100 text-purple-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Check className="w-4 h-4 inline mr-1" />
            Vaccinated
          </button>
          
          <button
            onClick={() => handleFilterChange('breederVerified', !filters.breederVerified)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filters.breederVerified
                ? 'bg-purple-100 text-purple-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Shield className="w-4 h-4 inline mr-1" />
            Verified Breeders
          </button>

          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
            <MapPin className="w-4 h-4 inline mr-1" />
            Near Me
          </button>

          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
            <DollarSign className="w-4 h-4 inline mr-1" />
            On Sale
          </button>

          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
            <TrendingUp className="w-4 h-4 inline mr-1" />
            Popular
          </button>

          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
            <Clock className="w-4 h-4 inline mr-1" />
            New Arrivals
          </button>
        </div>

        {/* Active Filters Display */}
        {activeFilterCount > 0 && (
          <div className="flex items-center flex-wrap gap-2 mt-4 pt-4 border-t">
            <span className="text-sm text-gray-600">Active filters:</span>
            
            {filters.species !== 'all' && (
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center">
                {filters.species}
                <button
                  onClick={() => handleFilterChange('species', 'all')}
                  className="ml-2 hover:text-purple-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filters.breed && (
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center">
                {filters.breed}
                <button
                  onClick={() => handleFilterChange('breed', '')}
                  className="ml-2 hover:text-purple-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {(filters.priceMin || filters.priceMax) && (
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm flex items-center">
                ₹{filters.priceMin || '0'} - {filters.priceMax || '∞'}
                <button
                  onClick={() => {
                    handleFilterChange('priceMin', '');
                    handleFilterChange('priceMax', '');
                  }}
                  className="ml-2 hover:text-purple-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              onClick={resetFilters}
              className="text-purple-600 hover:text-purple-700 text-sm font-medium ml-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {showFilters && <FilterModal />}
    </>
  );
};

export default SearchAndFilter;