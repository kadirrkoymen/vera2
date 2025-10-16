import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTranslation } from '../utils/i18n';

const OnboardingManualLocation = () => {
  const { t } = useTranslation();
  const [selectedCity, setSelectedCity] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const cities = [
    'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep',
    'Şanlıurfa', 'Kocaeli', 'Mersin', 'Diyarbakır', 'Hatay', 'Manisa', 'Kayseri',
    'Samsun', 'Balıkesir', 'Kahramanmaraş', 'Van', 'Aydın', 'Denizli', 'Sakarya',
    'Muğla', 'Eskişehir', 'Tekirdağ', 'Ordu', 'Edirne', 'Elazığ', 'Malatya',
    'Erzurum', 'Trabzon', 'Çorum', 'Afyonkarahisar', 'Kütahya', 'Tokat'
  ];

  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleContinue = async () => {
    if (!selectedCity) return;
    
    setIsSubmitting(true);
    setError('');
    
    try {
      // Önce localStorage'a kaydet
      localStorage.setItem('onboarding_location', JSON.stringify({ city: selectedCity }));
      
      console.log('✅ City data saved to localStorage, will be transferred after verification');
      
      // Her durumda bir sonraki adıma geç
      navigate('/onboarding-name');
      
    } catch (error: any) {
      console.warn('⚠️ General error, continuing with localStorage:', error);
      localStorage.setItem('onboarding_location', JSON.stringify({ city: selectedCity }));
      navigate('/onboarding-name');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white safe-area-top">
      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => navigate('/onboarding-location-permission')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 py-8">
        <div className="max-w-sm mx-auto">
          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
            {t('onboarding.location.whichCity') || 'Which city are you in?'}
          </h1>
          
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            {t('onboarding.location.selectCityDescription') || 'Select your city so we can show you people nearby'}
          </p>

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t('onboarding.location.searchCity') || 'Search city...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 text-lg"
            />
          </div>

          {/* Cities List */}
          <div className="space-y-2 mb-8 max-h-96 overflow-y-auto">
            {filteredCities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`w-full text-left p-4 rounded-xl transition-colors ${
                  selectedCity === city
                    ? 'bg-blue-50 border-2 border-blue-500'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <MapPin className={`w-5 h-5 ${
                    selectedCity === city ? 'text-blue-500' : 'text-gray-400'
                  }`} />
                  <span className={`font-medium ${
                    selectedCity === city ? 'text-blue-600' : 'text-gray-700'
                  }`}>
                    {city}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="text-red-700 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            disabled={!selectedCity || isSubmitting}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-colors ${
              selectedCity && !isSubmitting
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t('common.loading')}...</span>
              </div>
            ) : (
              t('common.continue')
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingManualLocation;