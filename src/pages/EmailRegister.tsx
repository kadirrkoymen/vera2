import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Mail, Eye, EyeOff, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

const EmailRegister = () => {
  const location = useLocation();
  const smsMessage = location.state?.message;
  const phoneFromSMS = location.state?.phone;
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const isValidEmail = email.includes('@') && email.includes('.');
  const isValidPassword = password.length >= 6;
  const passwordsMatch = password === confirmPassword;
  const canSubmit = isValidEmail && isValidPassword && passwordsMatch && !isSubmitting;

  const handleRegister = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    setError('');

    try {
      console.log('📧 Email ile kayıt başlatılıyor...');
      
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (signUpError) {
        console.error('❌ Email signup error:', signUpError);
        
        if (signUpError.message.includes('already registered') || signUpError.message.includes('already exists')) {
          setError('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.');
        } else if (signUpError.message.includes('email_provider_disabled') || 
                   signUpError.message.includes('Email signups are disabled')) {
          setError('E-posta kayıtları henüz aktif değil. Lütfen yönetici ile iletişime geçin.');
        } else if (signUpError.message.includes('email_not_confirmed')) {
          setError('E-posta doğrulama gerekli. Lütfen e-postanızı kontrol edin.');
        } else if (signUpError.message.includes('invalid email')) {
          setError('Geçersiz e-posta adresi formatı.');
        } else if (signUpError.message.includes('weak password')) {
          setError('Şifre çok zayıf. En az 6 karakter kullanın.');
        } else if (signUpError.message.includes('email_provider_disabled')) {
          setError('E-posta servisi şu anda aktif değil. Lütfen yönetici ile iletişime geçin.');
        } else {
          setError('E-posta kayıt sistemi şu anda çalışmıyor. Lütfen daha sonra tekrar deneyin.');
        }
        return;
      }

      // Demo için direkt giriş yap (e-posta doğrulama olmadan)
      console.log('✅ Demo mode - skipping email verification');
      
      // Mock kullanıcı oluştur
      const mockUser = {
        id: Math.random().toString(36).substring(2),
        email: email,
        created_at: new Date().toISOString()
      };
      
      // localStorage'a kaydet
      localStorage.setItem('demo_user', JSON.stringify(mockUser));
      localStorage.setItem('demo_authenticated', 'true');
      
      // Onboarding'i sıfırla
      localStorage.removeItem('onboarding_completed');
      
      // Başarı mesajı göster ve yönlendir
      setSuccess(true);
      setTimeout(() => {
        // Email ile kayıt olduktan sonra onboarding başlat
        navigate('/onboarding-location-permission');
      }, 2000);
      
    } catch (err: any) {
      console.error('❌ Registration error:', err);
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 safe-area-top">
        <div className="px-6 py-8">
          <div className="max-w-sm mx-auto text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              Demo Hesap Oluşturuldu! 🎉
            </h1>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              Demo modunda hesabınız oluşturuldu. E-posta doğrulama atlanıyor.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
              <h4 className="font-medium text-green-800 mb-2">✅ Demo Hesap Bilgileri</h4>
              <ul className="text-sm text-green-700 space-y-1 text-left">
                <li>• E-posta: <strong>{email}</strong></li>
                <li>• Demo modunda çalışıyor</li>
                <li>• Tüm özellikler kullanılabilir</li>
                <li>• Onboarding sürecine yönlendiriliyorsunuz</li>
              </ul>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/onboarding-location')}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
              >
                Devam Et
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
              >
                Ana Sayfaya Dön
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => navigate('/register')}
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
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">
            E-posta ile Kayıt Ol
          </h1>
          
          {/* SMS Error Message */}
          {smsMessage && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-amber-800 text-sm font-medium mb-1">SMS Servisi</p>
                  <p className="text-amber-700 text-sm">{smsMessage}</p>
                  {phoneFromSMS && (
                    <p className="text-amber-600 text-xs mt-1">
                      Telefon: +90 {phoneFromSMS}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            Değerli ilişkiler için güvenli hesap oluşturun. E-posta ve şifre ile başlayın.
          </p>

          {/* Form */}
          <div className="space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                E-posta Adresi
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                className="w-full px-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
              {email && !isValidEmail && (
                <p className="text-red-500 text-sm mt-2">Geçerli bir e-posta adresi girin</p>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Şifre
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="w-full px-4 py-4 pr-12 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {password && !isValidPassword && (
                <p className="text-red-500 text-sm mt-2">Şifre en az 6 karakter olmalı</p>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Şifre Tekrarı
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Şifrenizi tekrar girin"
                  className="w-full px-4 py-4 pr-12 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-red-500 text-sm mt-2">Şifreler eşleşmiyor</p>
              )}
            </div>

            {/* Password Requirements */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="font-medium text-blue-800 mb-2">Şifre Gereksinimleri:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li className={`flex items-center space-x-2 ${isValidPassword ? 'text-green-600' : ''}`}>
                  <div className={`w-2 h-2 rounded-full ${isValidPassword ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span>En az 6 karakter</span>
                </li>
                <li className={`flex items-center space-x-2 ${passwordsMatch && password ? 'text-green-600' : ''}`}>
                  <div className={`w-2 h-2 rounded-full ${passwordsMatch && password ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span>Şifreler eşleşmeli</span>
                </li>
              </ul>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-red-700 text-sm font-medium mb-1">Kayıt Hatası</p>
                    <p className="text-red-600 text-sm">{error}</p>
                    {error.includes('zaten kayıtlı') && (
                      <div className="mt-3 pt-3 border-t border-red-200">
                        <button 
                          onClick={() => navigate('/login')}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium underline"
                        >
                          Giriş sayfasına git
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleRegister}
              disabled={!canSubmit}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                canSubmit
                  ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Hesap Oluşturuluyor...</span>
                </div>
              ) : (
                'Hesap Oluştur'
              )}
            </button>
          </div>

          {/* Alternative Options */}
          <div className="mt-8 text-center">
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex-1 h-px bg-gray-300"></div>
              <span className="text-gray-500 text-sm">veya</span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>
            
            <button 
              onClick={() => navigate('/register')}
              className="text-green-600 hover:text-green-700 font-medium underline"
            >
              Telefon ile kayıt ol
            </button>
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <button 
              onClick={() => navigate('/login')}
              className="text-gray-600 hover:text-gray-700 font-medium"
            >
              Zaten hesabınız var mı? <span className="text-green-600 underline">Giriş yapın</span>
            </button>
          </div>

          {/* Terms */}
          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm leading-relaxed">
              Kayıt olarak{' '}
              <button className="underline font-medium text-green-600 hover:text-green-700">
                Kullanım Şartları
              </button>'nı kabul edersiniz.{' '}
              <button className="underline font-medium text-green-600 hover:text-green-700">
                Gizlilik Politikası
              </button>'mızı inceleyin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailRegister;