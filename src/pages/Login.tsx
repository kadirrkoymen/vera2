import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MessageCircle, CheckCircle, Globe } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import LanguageSelector from '../components/LanguageSelector';
import { useTranslation } from '../utils/i18n';

const Login = () => {
  const [step, setStep] = useState<'phone' | 'sms'>('phone');
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState(['', '', '', '', '', '']);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const navigate = useNavigate();
  const { sendOTP, verifyOTP, signInWithPhone } = useAuth();
  const { t } = useTranslation();

  // Timer için useEffect
  React.useEffect(() => {
    if (step === 'sms' && timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const handleSendSMS = async () => {
    if (!phone) {
      setError('Telefon numarası gerekli');
      return;
    }

    // Telefon formatını kontrol et
    const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      setError('Geçerli bir telefon numarası girin');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Telefon numarasını temizle
      const cleanPhone = phone.replace(/\D/g, '');
      const fullPhoneNumber = `+90${cleanPhone}`;
      
      console.log('📱 Login SMS to:', fullPhoneNumber);
      
      const result = await sendOTP(fullPhoneNumber);
      
      if (!result.success) {
        console.error('❌ Login SMS failed:', result.error);
        
        setError(result.error || 'SMS gönderilemedi. Lütfen tekrar deneyin.');
        setIsSubmitting(false);
        return;
      }
      
      setStep('sms');
      setTimer(60);
      console.log('✅ SMS gönderildi');
      
    } catch (err: any) {
      console.error('❌ SMS gönderme hatası:', err);
      setError(err.message || 'SMS gönderilemedi');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSMSCodeChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...smsCode];
      newCode[index] = value;
      setSmsCode(newCode);

      // Auto focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`sms-${index + 1}`);
        nextInput?.focus();
      }

      // Auto submit when all filled
      if (newCode.every(digit => digit !== '') && newCode.join('').length === 6) {
        handleVerifySMS(newCode.join(''));
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !smsCode[index] && index > 0) {
      const prevInput = document.getElementById(`sms-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifySMS = async (code?: string) => {
    const verificationCode = code || smsCode.join('');
    
    if (verificationCode.length !== 6) {
      setError('6 haneli kodu tam girin');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const fullPhoneNumber = `+90${cleanPhone}`;
      
      console.log('🔐 Verifying login OTP for:', fullPhoneNumber);
      
      const result = await signInWithPhone(fullPhoneNumber, verificationCode);
      
      if (!result.success) {
        if (result.error?.includes('User not found') || result.error?.includes('Invalid phone')) {
          setError('Bu telefon numarası ile kayıtlı hesap bulunamadı. Lütfen kayıt olun.');
        } else if (result.error?.includes('Token has expired') || result.error?.includes('otp_expired')) {
          setError('Kodun süresi dolmuş. Yeni kod talep edin.');
          // Reset the timer to allow immediate resend
          setTimer(0);
        } else {
          setError(result.error || 'Geçersiz kod. Lütfen tekrar deneyin.');
        }
        setSmsCode(['', '', '', '', '', '']);
        setIsSubmitting(false);
        return;
      }
      
      // Başarılı giriş - onboarding kontrolü yap
      const onboardingCompleted = localStorage.getItem('onboarding_completed');
      if (onboardingCompleted === 'true') {
        navigate('/discover');
      } else {
        navigate('/onboarding-location-permission');
      }
      
    } catch (err: any) {
      console.error('❌ SMS doğrulama hatası:', err);
      setError(err.message || 'Doğrulama başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendSMS = () => {
    setTimer(60);
    setError('');
    setSmsCode(['', '', '', '', '', '']);
    
    // OTP'yi tekrar gönder
    sendOTP(`+90${phone}`).then((result) => {
      if (!result.success) {
        setError('SMS tekrar gönderilemedi: ' + result.error);
      } else {
        console.log('📱 SMS tekrar gönderildi');
      }
    });
  };

  const formatPhoneNumber = (value: string) => {
    // Sadece rakamları al
    const numbers = value.replace(/\D/g, '');
    
    // Türkiye formatında düzenle
    if (numbers.startsWith('90')) {
      return numbers.slice(2);
    } else if (numbers.startsWith('0')) {
      return numbers.slice(1);
    }
    
    return numbers;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    if (formatted.length <= 10) {
      setPhone(formatted);
    }
  };

  const displayPhone = phone ? `+90 ${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6, 8)} ${phone.slice(8, 10)}` : '';

  return (
    <div className="min-h-screen bg-white safe-area-top">
      {/* Language Selector Button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setShowLanguageSelector(true)}
          className="p-3 bg-gray-100 rounded-full shadow-lg hover:shadow-xl transition-all"
        >
          <Globe className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => {
            if (step === 'sms') {
              setStep('phone');
              setSmsCode(['', '', '', '', '', '']);
              setError('');
            } else {
              navigate('/');
            }
          }}
          className="p-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 py-8">
        <div className="max-w-sm mx-auto">
          {/* PHONE STEP */}
          {step === 'phone' && (
            <>
              {/* Icon */}
              <div className="flex justify-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <Phone className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">{t('auth.login')}</h1>
              <p className="text-gray-600 mb-8 text-center leading-relaxed">
                {t('auth.enterPhone')}, size SMS ile doğrulama kodu gönderelim.
              </p>

              {/* Phone Input */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t('auth.phoneNumber')}
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">
                    +90
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="5XX XXX XX XX"
                    className="w-full pl-16 pr-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    maxLength={10}
                    autoComplete="one-time-code"
                  />
                </div>
                {phone && (
                  <p className="text-sm text-gray-600 mt-2">
                    Girilen numara: {displayPhone}
                  </p>
                )}
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <MessageCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-blue-800 mb-1">SMS ile Güvenli Giriş</h4>
                    <p className="text-blue-700 text-sm leading-relaxed">
                      Şifre gerektirmez. Telefon numaranıza gelen 6 haneli kod ile güvenli giriş yapın.
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                  <p className="text-red-700 text-sm text-center">{error}</p>
                  {error.includes('kayıtlı hesap bulunamadı') && (
                    <div className="mt-3 pt-3 border-t border-red-200">
                      <button 
                        onClick={() => navigate('/register')}
                        className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                      >
                        Yeni Hesap Oluştur
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Send SMS Button */}
              <button
                onClick={handleSendSMS}
                disabled={!phone || phone.length !== 10 || isSubmitting}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
                  phone && phone.length === 10 && !isSubmitting
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{t('auth.sendCode')}...</span>
                  </div>
                ) : (
                  t('auth.sendCode')
                )}
              </button>

              {/* Register Link */}
              <div className="text-center mt-6">
                <button 
                  onClick={() => navigate('/register')}
                  className="text-green-600 hover:text-green-700 font-medium underline"
                >
                  Hesabınız yok mu? {t('auth.register')}
                </button>
              </div>
            </>
          )}

          {/* SMS STEP */}
          {step === 'sms' && (
            <>
              {/* Icon */}
              <div className="flex justify-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-8 h-8 text-green-600" />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">{t('auth.verifyCode')}</h1>
              <p className="text-gray-600 mb-2 text-center">
                {displayPhone} numarasına gönderdiğimiz 6 haneli kodu girin.
              </p>
              <button 
                onClick={() => setStep('phone')}
                className="text-green-600 font-medium underline mb-8 block mx-auto"
              >
                Numarayı değiştir
              </button>

              {/* SMS Code Input */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  {t('auth.verifyCode')}
                </label>
                <div className="flex space-x-3 justify-center">
                  {smsCode.map((digit, index) => (
                    <input
                      key={index}
                      id={`sms-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={digit}
                      onChange={(e) => handleSMSCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className={`w-12 h-12 text-center text-xl font-bold border-2 rounded-lg focus:outline-none focus:border-green-500 ${
                        digit ? 'border-gray-800 bg-gray-50' : 'border-gray-300'
                      }`}
                      maxLength={1}
                      autoComplete="one-time-code"
                      autoFocus={index === 0}
                    />
                  ))}
                </div>
              </div>

              {/* Timer */}
              <div className="text-center mb-6">
                {timer > 0 ? (
                  <p className="text-gray-500">
                    {t('auth.resendCode')} ({timer}s)
                  </p>
                ) : (
                  <button 
                    onClick={handleResendSMS}
                    className="text-green-600 font-medium underline hover:text-green-700"
                  >
                    {t('auth.resendCode')}
                  </button>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                  <p className="text-red-700 text-sm text-center">{error}</p>
                </div>
              )}

              {/* Verify Button */}
              <button
                onClick={() => handleVerifySMS()}
                disabled={smsCode.some(digit => !digit) || isSubmitting}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
                  smsCode.every(digit => digit) && !isSubmitting
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{t('common.loading')}...</span>
                  </div>
                ) : (
                  t('auth.login')
                )}
              </button>
            </>
          )}

          {/* Help */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-gray-500 text-sm mb-3">
              Sorun yaşıyorsanız
            </p>
            <button 
              onClick={() => alert('Destek: support@vera.app\nWhatsApp: +90 555 123 45 67')}
              className="text-green-600 hover:text-green-700 text-sm font-medium underline"
            >
              Destek Ekibi ile İletişime Geçin
            </button>
          </div>
        </div>
      </div>
      
      {/* Language Selector Modal */}
      <LanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
    </div>
  );
};

export default Login;