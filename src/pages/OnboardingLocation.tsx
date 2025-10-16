import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';

const OnboardingLocation = () => {
  const [selectedCity, setSelectedCity] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Check authentication
  useEffect(() => {
    const isAuthenticated = localStorage.getItem('demo_authenticated');
    if (!isAuthenticated) {
      navigate('/register');
    }
  }, [navigate]);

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
      // Get current user from auth
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Update profile in Supabase
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            city: selectedCity,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id);

        if (updateError) {
          console.error('❌ Profile update error:', updateError);
          // Fallback to localStorage
          const demoUser = {
            id: user.id,
            city: selectedCity,
            updated_at: new Date().toISOString()
          };
          localStorage.setItem('demo_user', JSON.stringify(demoUser));
        } else {
          console.log('✅ City updated in Supabase:', selectedCity);
        }
      }
      
      localStorage.setItem('onboarding_location', JSON.stringify({ city: selectedCity }));
      
      navigate('/onboarding-gender');
    } catch (error: any) {
      console.error('❌ Error saving location:', error);
      setError('Konum kaydedilemedi, tekrar deneyin');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white safe-area-top">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-100">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-lg font-semibold text-gray-800">Konum</h1>
        <div className="w-10" />
      </div>

      <div className="p-6">
        {/* Progress */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex space-x-2">
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Hangi şehirdesin?
          </h2>
          <p className="text-gray-600">
            Size yakındaki kişileri gösterebilmemiz için şehrinizi seçin
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Şehir ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-pink-500 text-lg"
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
                  ? 'bg-pink-50 border-2 border-pink-500'
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <MapPin className={`w-5 h-5 ${
                  selectedCity === city ? 'text-pink-500' : 'text-gray-400'
                }`} />
                <span className={`font-medium ${
                  selectedCity === city ? 'text-pink-600' : 'text-gray-700'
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
          className={`w-full py-4 rounded-full font-bold text-lg transition-colors ${
            selectedCity && !isSubmitting
              ? 'bg-pink-500 text-white hover:bg-pink-600'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? 'Kaydediliyor...' : 'Devam Et'}
        </button>
      </div>
    </div>
  );
};

export default OnboardingLocation;