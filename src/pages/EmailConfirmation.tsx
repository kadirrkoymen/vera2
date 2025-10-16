import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, AlertTriangle, ArrowLeft, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';

const EmailConfirmation = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'expired'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleEmailConfirmation = async () => {
      try {
        // URL'den parametreleri al
        const urlParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        
        const accessToken = urlParams.get('access_token') || hashParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token') || hashParams.get('refresh_token');
        const error = urlParams.get('error') || hashParams.get('error');
        const errorCode = urlParams.get('error_code') || hashParams.get('error_code');
        const errorDescription = urlParams.get('error_description') || hashParams.get('error_description');
        
        console.log('🔍 Email confirmation parameters:', {
          accessToken: accessToken ? 'Found' : 'Not found',
          refreshToken: refreshToken ? 'Found' : 'Not found',
          error,
          errorCode,
          errorDescription
        });

        // Hata durumları kontrol et
        if (error || errorCode) {
          setStatus('error');
          if (errorCode === 'otp_expired') {
            setStatus('expired');
            setMessage('E-posta doğrulama bağlantısının süresi dolmuş.');
          } else if (errorDescription) {
            setMessage(decodeURIComponent(errorDescription));
          } else {
            setMessage('E-posta doğrulama başarısız.');
          }
          return;
        }

        // Token'lar varsa session'ı set et
        if (accessToken && refreshToken) {
          console.log('🔑 Setting session with tokens...');
          console.log('📧 Email confirmation tokens found, setting session...');
          
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (sessionError) {
            console.error('❌ Session error:', sessionError);
            setStatus('error');
            setMessage('Oturum başlatılamadı: ' + sessionError.message);
          } else {
            console.log('✅ Email confirmation successful');
            setStatus('success');
            setMessage('E-posta adresiniz başarıyla doğrulandı! Hesabınız aktif.');
            
            // 3 saniye sonra onboarding'e yönlendir
            setTimeout(() => {
              // Email doğrulama sonrası her zaman onboarding'e git
              navigate('/onboarding-location');
            }, 3000);
          }
        } else {
          // Token yoksa hata
          setStatus('error');
          setMessage('E-posta doğrulama bağlantısı eksik veya geçersiz.');
        }
      } catch (err: any) {
        console.error('❌ Email confirmation error:', err);
        setStatus('error');
        setMessage('Bir hata oluştu: ' + err.message);
      }
    };

    handleEmailConfirmation();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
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
        <div className="max-w-sm mx-auto text-center">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              status === 'success' ? 'bg-green-100' :
              status === 'error' || status === 'expired' ? 'bg-red-100' :
              'bg-blue-100'
            }`}>
              {status === 'loading' && <Loader className="w-8 h-8 text-blue-600 animate-spin" />}
              {status === 'success' && <CheckCircle className="w-8 h-8 text-green-600" />}
              {(status === 'error' || status === 'expired') && <AlertTriangle className="w-8 h-8 text-red-600" />}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {status === 'loading' && 'E-posta Doğrulanıyor...'}
            {status === 'success' && 'E-posta Doğrulandı! 🎉'}
            {status === 'error' && 'Doğrulama Hatası'}
            {status === 'expired' && 'Bağlantı Süresi Dolmuş'}
          </h1>

          {/* Description */}
          <p className="text-gray-600 mb-8 leading-relaxed">
            {status === 'loading' && 'E-posta doğrulama işlemi kontrol ediliyor...'}
            {status === 'success' && 'Hesabınız başarıyla oluşturuldu. Onboarding sürecine yönlendiriliyorsunuz.'}
            {status === 'success' && (
              <span className="block mt-2 text-green-600 font-medium">
                Artık uygulamayı kullanabilirsiniz!
              </span>
            )}
            {status === 'error' && message}
            {status === 'expired' && 'E-posta doğrulama bağlantısının süresi dolmuş. Yeni bir doğrulama e-postası talep edin.'}
          </p>

          {/* Actions */}
          {status === 'success' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <p className="text-green-700 text-sm">
                  3 saniye sonra otomatik yönlendirileceksiniz...
                </p>
              </div>
              
              <button
                onClick={() => {
                  // Onboarding'i sıfırla ve başlat
                  localStorage.removeItem('onboarding_completed');
                  navigate('/onboarding-location');
                }}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
              >
                Devam Et
              </button>
            </div>
          )}

          {(status === 'error' || status === 'expired') && (
            <div className="space-y-4">
              <div className={`bg-red-50 border border-red-200 rounded-xl p-4`}>
                <p className="text-red-700 text-sm">{message}</p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/register')}
                  className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
                >
                  Telefon ile Kayıt Ol
                </button>
                <button
                  onClick={() => navigate('/email-register')}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  E-posta ile Kayıt Ol
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
                >
                  Giriş Sayfasına Git
                </button>
              </div>
            </div>
          )}

          {status === 'loading' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-blue-700 text-sm">
                E-posta doğrulama bağlantınız işleniyor...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailConfirmation;