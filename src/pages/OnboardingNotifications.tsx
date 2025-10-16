import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, X, CheckCircle, Navigation, Search } from 'lucide-react';

const OnboardingNotifications = () => {
  const navigate = useNavigate();
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lng: number, address: string} | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Türkiye'nin büyük şehirleri ve koordinatları
  const turkishCities = [
    { name: 'İstanbul', lat: 41.0082, lng: 28.9784, region: 'Marmara' },
    { name: 'Ankara', lat: 39.9334, lng: 32.8597, region: 'İç Anadolu' },
    { name: 'İzmir', lat: 38.4192, lng: 27.1287, region: 'Ege' },
    { name: 'Bursa', lat: 40.1826, lng: 29.0665, region: 'Marmara' },
    { name: 'Antalya', lat: 36.8969, lng: 30.7133, region: 'Akdeniz' },
    { name: 'Adana', lat: 37.0000, lng: 35.3213, region: 'Akdeniz' },
    { name: 'Konya', lat: 37.8667, lng: 32.4833, region: 'İç Anadolu' },
    { name: 'Gaziantep', lat: 37.0662, lng: 37.3833, region: 'Güneydoğu Anadolu' },
    { name: 'Kayseri', lat: 38.7312, lng: 35.4787, region: 'İç Anadolu' },
    { name: 'Eskişehir', lat: 39.7767, lng: 30.5206, region: 'İç Anadolu' },
    { name: 'Samsun', lat: 41.2928, lng: 36.3313, region: 'Karadeniz' },
    { name: 'Trabzon', lat: 41.0015, lng: 39.7178, region: 'Karadeniz' },
    { name: 'Denizli', lat: 37.7765, lng: 29.0864, region: 'Ege' },
    { name: 'Mersin', lat: 36.8000, lng: 34.6333, region: 'Akdeniz' }
  ];

  const filteredCities = turkishCities.filter(city =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLocationSetup = () => {
    setShowLocationModal(true);
  };

  const handleCurrentLocation = async () => {
    setIsGettingLocation(true);
    
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          }
        );
      });

      const { latitude, longitude } = position.coords;
      
      // Reverse geocoding ile adres al
      const address = await getCityFromCoordinates(latitude, longitude);
      
      setSelectedLocation({
        lat: latitude,
        lng: longitude,
        address: address || 'Mevcut Konumunuz'
      });

    } catch (error) {
      console.error('Konum alınamadı:', error);
      alert('Konum alınamadı. Lütfen manuel olarak şehir seçin.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const getCityFromCoordinates = async (lat: number, lng: number): Promise<string | null> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=tr`
      );
      
      if (response.ok) {
        const data = await response.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state;
        return city;
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
    
    return null;
  };

  const handleCitySelect = (city: any) => {
    setSelectedLocation({
      lat: city.lat,
      lng: city.lng,
      address: city.name
    });
  };

  const handleConfirmLocation = () => {
    if (selectedLocation) {
      // Konum bilgisini kaydet
      localStorage.setItem('onboarding_location', JSON.stringify({
        city: selectedLocation.address,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        timestamp: new Date().toISOString()
      }));
      
      setShowLocationModal(false);
      
      // Bir sonraki adıma geç
      setTimeout(() => {
        navigate('/onboarding-name');
      }, 500);
    }
  };

  const handleNotNow = () => {
    navigate('/onboarding-name');
  };

  return (
    <div className="min-h-screen bg-white safe-area-top flex flex-col">
      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12">
        {/* Illustration */}
        <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mb-12">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
            <MapPin className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          Size yakındaki kişileri gösterelim
        </h1>

        {/* Description */}
        <p className="text-gray-600 text-center leading-relaxed mb-12 max-w-sm">
          Konumunuzu ayarlayarak size en yakın ve uyumlu kişilerle tanışma şansınızı artırın.
        </p>

        {/* Selected Location Display */}
        {selectedLocation && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 w-full max-w-sm">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Konum Seçildi</p>
                <p className="text-sm text-green-700">📍 {selectedLocation.address}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Buttons */}
      <div className="px-6 pb-8 safe-area-bottom space-y-4">
        <button
          onClick={handleLocationSetup}
          className="w-full bg-blue-600 text-white py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
        >
          <MapPin className="w-5 h-5" />
          <span>Lokasyonu Ayarla</span>
        </button>
        
        <button
          onClick={handleNotNow}
          className="w-full text-gray-600 py-4 font-medium text-lg"
        >
          Şimdi değil
        </button>
      </div>

      {/* Location Selection Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">Konumunuzu Seçin</h2>
                  <p className="text-sm text-gray-600">Size yakındaki kişileri gösterebilmemiz için</p>
                </div>
              </div>
              <button
                onClick={() => setShowLocationModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Map Area */}
            <div className="relative h-64 bg-gradient-to-br from-blue-100 to-blue-200">
              {/* Simulated Map */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 opacity-20"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <MapPin className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-blue-800 font-medium">
                    {selectedLocation ? selectedLocation.address : 'Konum Seçin'}
                  </p>
                </div>
              </div>
              
              {/* Map Grid Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="grid grid-cols-8 grid-rows-8 h-full">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div key={i} className="border border-blue-300"></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Location Options */}
            <div className="p-6">
              {/* Current Location Button */}
              <button
                onClick={handleCurrentLocation}
                disabled={isGettingLocation}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 mb-4"
              >
                {isGettingLocation ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Konum Alınıyor...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-5 h-5" />
                    <span>Tam Konum: Açık</span>
                  </>
                )}
              </button>

              {/* Search Cities */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Şehir ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* City List */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {filteredCities.map((city) => (
                  <button
                    key={city.name}
                    onClick={() => handleCitySelect(city)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedLocation?.address === city.name
                        ? 'bg-blue-50 border-2 border-blue-500'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{city.name}</p>
                        <p className="text-sm text-gray-600">{city.region}</p>
                      </div>
                      {selectedLocation?.address === city.name && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowLocationModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleConfirmLocation}
                  disabled={!selectedLocation}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-colors ${
                    selectedLocation
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Onayla
                </button>
              </div>

              {/* Permission Options */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-medium text-gray-800 mb-3">Konum İzni Seçenekleri</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      if (selectedLocation) {
                        localStorage.setItem('location_permission', 'always');
                        handleConfirmLocation();
                      }
                    }}
                    className="w-full text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <p className="font-medium text-blue-800">Bir Kez İzin Ver</p>
                    <p className="text-sm text-blue-700">Sadece bu sefer için konum kullan</p>
                  </button>
                  
                  <button
                    onClick={() => {
                      if (selectedLocation) {
                        localStorage.setItem('location_permission', 'while_using');
                        handleConfirmLocation();
                      }
                    }}
                    className="w-full text-left p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <p className="font-medium text-green-800">Uygulamayı Kullanırken İzin Ver</p>
                    <p className="text-sm text-green-700">Uygulama açıkken konum kullan</p>
                  </button>
                  
                  <button
                    onClick={() => {
                      if (selectedLocation) {
                        localStorage.setItem('location_permission', 'never');
                        handleConfirmLocation();
                      }
                    }}
                    className="w-full text-left p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <p className="font-medium text-gray-800">İzin Verme</p>
                    <p className="text-sm text-gray-700">Sadece şehir bilgisi kullan</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingNotifications;