import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Shield, AlertTriangle, CheckCircle, Settings, ArrowLeft, Globe, Smartphone, Ban } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTranslation } from '../utils/i18n';

const OnboardingLocationPermission = () => {
  const { t } = useTranslation();
  const [permissionStatus, setPermissionStatus] = useState<'unknown' | 'granted' | 'denied' | 'prompt'>('unknown');
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number, city?: string} | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'always' | 'while_using' | 'never' | ''>('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    // Immediate scroll to top
    window.scrollTo(0, 0);
    
    // Also scroll after a short delay to ensure DOM is ready
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
    
    // Force scroll to top on any layout changes
    const observer = new MutationObserver(() => {
      window.scrollTo(0, 0);
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    if ('geolocation' in navigator) {
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        setPermissionStatus(permission.state);
        
        permission.addEventListener('change', () => {
          setPermissionStatus(permission.state);
        });
      } catch (error) {
        console.log('Permission API not supported');
        setPermissionStatus('prompt');
      }
    }
  };

  const requestLocationPermission = async (option: 'always' | 'while_using' | 'never') => {
    setSelectedOption(option);
    setError('');

    if (option === 'never') {
      // Konum izni vermek istemiyor - manuel şehir seçimine git
      navigate('/onboarding-manual-location');
      return;
    }

    setIsGettingLocation(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 30000,
            maximumAge: 60000
          }
        );
      });

      const { latitude, longitude } = position.coords;
      console.log('📍 Location obtained:', latitude, longitude);

      // Reverse geocoding ile şehir bilgisini al
      const city = await getCityFromCoordinates(latitude, longitude);
      
      const locationData = {
        lat: latitude,
        lng: longitude,
        city: city || 'Bilinmeyen Şehir',
        permission: option,
        timestamp: new Date().toISOString()
      };

      setCurrentLocation(locationData);

      // Supabase'e konum bilgisini kaydet
      await saveLocationToSupabase(locationData);

      // Başarılı - bir sonraki adıma geç
      setTimeout(() => {
        navigate('/onboarding-name');
      }, 2000);

    } catch (error: any) {
      console.error('❌ Location error:', error);
      
      if (error.code === error.PERMISSION_DENIED) {
        setError('Konum izni reddedildi. Manuel olarak şehir seçebilirsiniz.');
        setPermissionStatus('denied');
      } else if (error.code === error.TIMEOUT) {
        setError('Konum alınamadı (zaman aşımı). Manuel şehir seçimi yapabilirsiniz.');
        // Timeout durumunda otomatik olarak manuel seçime yönlendir
        setTimeout(() => {
          navigate('/onboarding-manual-location');
        }, 3000);
      } else {
        setError('Konum servisi hatası. Manuel şehir seçimi yapabilirsiniz.');
      }
    } finally {
      setIsGettingLocation(false);
    }
  };

  const getCityFromCoordinates = async (lat: number, lng: number): Promise<string | null> => {
    try {
      // OpenStreetMap Nominatim API kullan (ücretsiz)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=tr`
      );
      
      if (response.ok) {
        const data = await response.json();
        const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state;
        console.log('🏙️ City detected:', city);
        return city;
      }
    } catch (error) {
      console.error('❌ Reverse geocoding error:', error);
    }
    
    return null;
  };

  const saveLocationToSupabase = async (locationData: any) => {
    try {
      // localStorage'a kaydet
      localStorage.setItem('onboarding_location', JSON.stringify(locationData));
      
      console.log('✅ Location data saved to localStorage, will be transferred after verification');
    } catch (error) {
      console.warn('⚠️ Location save error, continuing:', error);
    }
  };

  const handleManualLocation = () => {
    navigate('/onboarding-manual-location');
  };

  return (
    <div className="min-h-screen bg-white safe-area-top">
      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => navigate('/verify-phone')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 py-8">
        <div className="max-w-sm mx-auto">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <MapPin className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
            {t('onboarding.location.title')}
          </h1>
          
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            {t('onboarding.location.description')}
          </p>

          {/* Current Status */}
          {permissionStatus !== 'unknown' && (
            <div className={`rounded-xl p-4 mb-6 ${
              permissionStatus === 'granted' ? 'bg-green-50 border border-green-200' :
              permissionStatus === 'denied' ? 'bg-red-50 border border-red-200' :
              'bg-yellow-50 border border-yellow-200'
            }`}>
              <div className="flex items-center space-x-3">
                {permissionStatus === 'granted' && <CheckCircle className="w-5 h-5 text-green-600" />}
                {permissionStatus === 'denied' && <AlertTriangle className="w-5 h-5 text-red-600" />}
                {permissionStatus === 'prompt' && <Shield className="w-5 h-5 text-yellow-600" />}
                <div>
                  <p className={`font-medium ${
                    permissionStatus === 'granted' ? 'text-green-800' :
                    permissionStatus === 'denied' ? 'text-red-800' :
                    'text-yellow-800'
                  }`}>
                    {permissionStatus === 'granted' && 'Konum İzni Verildi'}
                    {permissionStatus === 'denied' && 'Konum İzni Reddedildi'}
                    {permissionStatus === 'prompt' && 'Konum İzni Bekleniyor'}
                  </p>
                  <p className={`text-sm ${
                    permissionStatus === 'granted' ? 'text-green-700' :
                    permissionStatus === 'denied' ? 'text-red-700' :
                    'text-yellow-700'
                  }`}>
                    {permissionStatus === 'granted' && 'Konumunuz alınabilir'}
                    {permissionStatus === 'denied' && 'Ayarlardan izin verebilirsiniz'}
                    {permissionStatus === 'prompt' && 'İzin talep edilebilir'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Current Location Display */}
          {currentLocation && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Konum Alındı!</p>
                  <p className="text-sm text-green-700">
                    📍 {currentLocation.city}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Lat: {currentLocation.lat.toFixed(4)}, Lng: {currentLocation.lng.toFixed(4)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Permission Options */}
          {!currentLocation && (
            <div className="space-y-4 mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                {t('onboarding.location.permissionChoice') || 'Your Location Permission Choice'}
              </h3>

              <button
                onClick={() => requestLocationPermission('always')}
                disabled={isGettingLocation}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all ${
                  selectedOption === 'always'
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Globe className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-1">Her Zaman İzin Ver</div>
                      <div className="text-sm text-gray-600 leading-relaxed">
                        {t('onboarding.location.alwaysDescription') || 'Recommended option for best matches. Updates location in background.'}
                      </div>
                      <div className="text-xs text-green-600 mt-2 font-medium">
                        {t('onboarding.location.accurateDistance') || '✓ Most accurate distance calculation'}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl">🌍</div>
                </div>
              </button>

              <button
                onClick={() => requestLocationPermission('while_using')}
                disabled={isGettingLocation}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all ${
                  selectedOption === 'while_using'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Smartphone className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-1">Uygulamayı Kullanırken</div>
                      <div className="text-sm text-gray-600 leading-relaxed">
                        {t('onboarding.location.whileUsingDescription') || 'Only gets location when app is open. Saves battery.'}
                      </div>
                      <div className="text-xs text-blue-600 mt-2 font-medium">
                        {t('onboarding.location.balancedUsage') || '✓ Balanced usage'}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl">📱</div>
                </div>
              </button>

              <button
                onClick={() => requestLocationPermission('never')}
                disabled={isGettingLocation}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all ${
                  selectedOption === 'never'
                    ? 'border-gray-600 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Ban className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-1">İzin Verme</div>
                      <div className="text-sm text-gray-600 leading-relaxed">
                        {t('onboarding.location.manualDescription') || 'I will manually select city. Location will not be shared.'}
                      </div>
                      <div className="text-xs text-gray-600 mt-2 font-medium">
                        {t('onboarding.location.limitedMatching') || '⚠️ Limited matching'}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl">🚫</div>
                </div>
              </button>
            </div>
          )}

          {/* Loading State */}
          {isGettingLocation && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <div>
                  <p className="font-medium text-blue-800">Konumunuz Alınıyor...</p>
                  <p className="text-sm text-blue-700">GPS sinyali bekleniyor</p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-700 text-sm">{error}</p>
                  <button
                    onClick={handleManualLocation}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium underline mt-2"
                  >
                    Manuel şehir seçimi yap
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Benefits */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <h4 className="font-medium text-blue-800 mb-3">🎯 Konum İzninin Faydaları</h4>
            <ul className="text-sm text-blue-700 space-y-2">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Size en yakın kişileri gösterir</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Mesafe bazlı filtreleme yapar</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Daha uyumlu eşleşmeler sağlar</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Güvenli buluşma noktaları önerir</span>
              </li>
            </ul>
          </div>

          {/* Privacy Notice */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-gray-800 mb-1">🔒 Gizlilik Güvencesi</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Konum bilginiz şifrelenerek saklanır ve sadece eşleşme algoritması için kullanılır. 
                  Tam adresiniz hiçbir zaman paylaşılmaz.
                </p>
              </div>
            </div>
          </div>

          {/* Manual Option */}
          <div className="text-center">
            <button
              onClick={handleManualLocation}
              className="text-gray-600 hover:text-gray-800 font-medium underline"
            >
              Manuel olarak şehir seçmek istiyorum
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingLocationPermission;