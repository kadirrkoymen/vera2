import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, X, ArrowLeft, Phone, MessageCircle, Globe } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import LanguageSelector from '../components/LanguageSelector';
import { useTranslation } from '../utils/i18n';

const countries = [
  { code: 'TR', name: 'Türkiye', dialCode: '+90', flag: '🇹🇷' },
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷' },
];

const Register = () => {
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showCountrySelect, setShowCountrySelect] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { sendOTP } = useAuth();
  const { t } = useTranslation();

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const formatPhoneDisplay = (phone: string) => {
    if (!phone) return '';
    if (phone.length <= 3) return phone;
    if (phone.length <= 6) return `${phone.slice(0, 3)} ${phone.slice(3)}`;
    if (phone.length <= 8) return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`;
    return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6, 8)} ${phone.slice(8)}`;
  };

  const handleSendSMS = async () => {
    if (!phoneNumber || phoneNumber.length !== 10) {
      setError('Lütfen geçerli bir telefon numarası girin');
      return;
    }

    // SADECE KAYIT sayfasında duplicate kontrolü yap
    const registeredPhones = JSON.parse(localStorage.getItem('registered_phones') || '[]');
    
    if (registeredPhones.includes(phoneNumber)) {
      setError('Bu telefon numarası ile zaten kayıtlı bir hesap var. Giriş yapmayı deneyin.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const fullPhoneNumber = `${selectedCountry.dialCode}${phoneNumber}`;
      
      console.log('📱 Sending SMS to:', fullPhoneNumber);
      
      const result = await sendOTP(fullPhoneNumber);
      
      if (result.success) {
        console.log('✅ SMS sent successfully');
        navigate('/verify-phone', { 
          state: { phone: phoneNumber } // Sadece numara kısmını gönder
        });
      } else {
        console.error('❌ SMS send failed:', result.error);
        setError(result.error || 'SMS gönderilemedi. Lütfen tekrar deneyin.');
      }
    } catch (err: any) {
      console.error('❌ SMS send error:', err);
      setError(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canContinue = phoneNumber.length === 10;

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Language Selector Button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setShowLanguageSelector(true)}
          className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all"
        >
          <Globe className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => navigate('/')}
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
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Phone className="w-8 h-8 text-green-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">{t('auth.enterPhone')}</h1>
          
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            {t('auth.phoneNumber')} doğrulaması ile güvenli kayıt olun.
          </p>

          {/* Phone Input Section */}
          <div className="space-y-4 mb-8">
            {/* Country Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Ülke
              </label>
              <button
                onClick={() => setShowCountrySelect(true)}
                className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-4 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{selectedCountry.flag}</span>
                  <span className="font-medium text-gray-900">
                    {selectedCountry.name}
                  </span>
                  <span className="text-gray-600">
                    {selectedCountry.dialCode}
                  </span>
                </div>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Phone Number Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {t('auth.phoneNumber')}
              </label>
              <div className="flex space-x-3">
                <div className="bg-gray-100 border-2 border-gray-200 rounded-xl px-4 py-4 flex items-center">
                  <span className="font-medium text-gray-700">
                    {selectedCountry.dialCode}
                  </span>
                </div>
                <input
                  type="tel"
                  value={formatPhoneDisplay(phoneNumber)}
                  onChange={handlePhoneChange}
                  placeholder="5XX XXX XX XX"
                  className="flex-1 bg-white border-2 border-gray-200 rounded-xl px-4 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                  maxLength={13}
                />
              </div>
              {phoneNumber && (
                <p className="text-sm text-gray-600 mt-2">
                  Girilen numara: {selectedCountry.dialCode} {formatPhoneDisplay(phoneNumber)}
                </p>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <MessageCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-blue-800 mb-1">SMS ile Güvenli Kayıt</h4>
                <p className="text-blue-700 text-sm leading-relaxed">
                  Telefon numaranıza gelen 6 haneli kod ile güvenli kayıt olun.
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex-shrink-0 mt-0.5">
                  <X className="w-3 h-3 text-white m-1" />
                </div>
                <div>
                  <p className="text-red-700 text-sm font-medium mb-1">Hata</p>
                  <p className="text-red-600 text-sm">{error}</p>
                  {error.includes('SMS servisi') && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-blue-700 text-xs">
                        <strong>Alternatif:</strong> E-posta ile kayıt olmak için{' '}
                        <button 
                          onClick={() => navigate('/email-register')}
                          className="underline hover:no-underline"
                        >
                          buraya tıklayın
                        </button>
                      </p>
                    </div>
                  )}
                  {(error.includes('kimlik doğrulama') || error.includes('geçici olarak')) && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-amber-700 text-xs">
                        <strong>Geçici Sorun:</strong> SMS servisi şu anda sorunlu. E-posta ile kayıt olmayı deneyin:{' '}
                        <button 
                          onClick={() => navigate('/email-register')}
                          className="underline hover:no-underline font-medium"
                        >
                          E-posta Kaydı
                        </button>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={handleSendSMS}
            disabled={!canContinue || isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
              canContinue && !isSubmitting
                ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{t('auth.sendCode')}...</span>
              </div>
            ) : (
              'SMS Kodu Gönder'
            )}
          </button>

          {/* Retry Button */}
          {error && !isSubmitting && (
            <button
              onClick={() => {
                setError('');
                handleSendSMS();
              }}
              className="w-full mt-3 py-3 border-2 border-green-600 text-green-600 rounded-xl font-medium hover:bg-green-50 transition-colors"
            >
              Tekrar Dene
            </button>
          )}

          {/* Login Link */}
          <div className="mt-8 text-center">
            <button 
              onClick={() => navigate('/login')}
              className="text-gray-600 hover:text-gray-700 font-medium"
            >
              Zaten hesabınız var mı? <span className="text-green-600 underline">Giriş yapın</span>
            </button>
          </div>

          {/* Email Alternative */}
          <div className="mt-4 text-center">
            <button 
              onClick={() => navigate('/email-register')}
              className="text-blue-600 hover:text-blue-700 font-medium underline"
            >
              E-posta ile kayıt ol
            </button>
          </div>
        </div>
      </div>

      {/* Language Selector Modal */}
      <LanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />

      {/* Country Selection Modal */}
      {showCountrySelect && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl max-h-[70vh] overflow-hidden animate-slideUp">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Ülke Seçin</h3>
                <button
                  onClick={() => setShowCountrySelect(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto">
              {countries.map((country) => (
                <button
                  key={country.code}
                  onClick={() => {
                    setSelectedCountry(country);
                    setShowCountrySelect(false);
                  }}
                  className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-xl">{country.flag}</span>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{country.name}</div>
                    <div className="text-sm text-gray-600">{country.dialCode}</div>
                  </div>
                  {selectedCountry.code === country.code && (
                    <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Register;