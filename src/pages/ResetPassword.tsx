import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, CheckCircle, AlertTriangle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'loading' | 'form' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handlePasswordReset = async () => {
      try {
        // URL'den parametreleri al
        const urlParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        
        // Hem query string hem hash'i kontrol et
        const accessToken = urlParams.get('access_token') || hashParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token') || hashParams.get('refresh_token');
        const error = urlParams.get('error') || hashParams.get('error');
        const errorCode = urlParams.get('error_code') || hashParams.get('error_code');
        const errorDescription = urlParams.get('error_description') || hashParams.get('error_description');
        
        console.log('🔍 URL Parameters:', {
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
            setMessage('Şifre sıfırlama bağlantısının süresi dolmuş. Yeni bağlantı talep edin.');
          } else if (errorDescription) {
            setMessage(decodeURIComponent(errorDescription));
          } else {
            setMessage('Şifre sıfırlama bağlantısı geçersiz.');
          }
          return;
        }

        // Token'lar varsa session'ı set et
        if (accessToken && refreshToken) {
          console.log('🔑 Setting session with tokens...');
          
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (sessionError) {
            console.error('❌ Session error:', sessionError);
            setStatus('error');
            setMessage('Oturum başlatılamadı: ' + sessionError.message);
          } else {
            console.log('✅ Session set successfully');
            setStatus('form');
          }
        } else {
          // Token yoksa hata
          setStatus('error');
          setMessage('Şifre sıfırlama bağlantısı eksik veya geçersiz.');
        }
      } catch (err: any) {
        console.error('❌ Password reset error:', err);
        setStatus('error');
        setMessage('Bir hata oluştu: ' + err.message);
      }
    };

    handlePasswordReset();
  }, []);

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      setMessage('Lütfen tüm alanları doldurun');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Şifreler eşleşmiyor');
      return;
    }

    if (password.length < 6) {
      setMessage('Şifre en az 6 karakter olmalı');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      console.log('🔒 Updating password...');
      
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        setStatus('error');
        setMessage('Şifre güncellenemedi: ' + error.message);
      } else {
        setStatus('success');
        setMessage('Şifreniz başarıyla güncellendi!');
        
        // 3 saniye sonra giriş sayfasına yönlendir
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err: any) {
      setStatus('error');
      setMessage('Bir hata oluştu: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Header */}
      <div className="px-6 py-4">
        <button 
          onClick={() => navigate('/login')}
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
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              status === 'success' ? 'bg-green-100' :
              status === 'error' ? 'bg-red-100' :
              status === 'loading' ? 'bg-blue-100' :
              'bg-blue-100'
            }`}>
              {status === 'success' && <CheckCircle className="w-8 h-8 text-green-600" />}
              {status === 'error' && <AlertTriangle className="w-8 h-8 text-red-600" />}
              {(status === 'loading' || status === 'form') && <Lock className="w-8 h-8 text-blue-600" />}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">
            {status === 'loading' && 'Bağlantı Kontrol Ediliyor...'}
            {status === 'success' && 'Şifre Güncellendi! 🎉'}
            {status === 'error' && 'Şifre Sıfırlama Hatası'}
            {status === 'form' && 'Yeni Şifre Belirleyin'}
          </h1>

          {/* Description */}
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            {status === 'loading' && 'Şifre sıfırlama bağlantınız kontrol ediliyor...'}
            {status === 'success' && 'Şifreniz başarıyla güncellendi. Artık yeni şifrenizle giriş yapabilirsiniz.'}
            {status === 'error' && message}
            {status === 'form' && 'Hesabınız için güvenli bir şifre oluşturun.'}
          </p>

          {/* Loading State */}
          {status === 'loading' && (
            <div className="flex justify-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Form */}
          {status === 'form' && (
            <div className="space-y-6">
              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Yeni Şifre
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                    className="w-full px-4 py-4 pr-12 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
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
                    className="w-full px-4 py-4 pr-12 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="font-medium text-blue-800 mb-2">Şifre Gereksinimleri:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li className={`flex items-center space-x-2 ${password.length >= 6 ? 'text-green-600' : ''}`}>
                    <div className={`w-2 h-2 rounded-full ${password.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span>En az 6 karakter</span>
                  </li>
                  <li className={`flex items-center space-x-2 ${password === confirmPassword && password ? 'text-green-600' : ''}`}>
                    <div className={`w-2 h-2 rounded-full ${password === confirmPassword && password ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    <span>Şifreler eşleşmeli</span>
                  </li>
                </ul>
              </div>

              {/* Error Message */}
              {message && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-700 text-sm text-center">{message}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleResetPassword}
                disabled={!password || !confirmPassword || password !== confirmPassword || isSubmitting}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
                  password && confirmPassword && password === confirmPassword && !isSubmitting
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Güncelleniyor...</span>
                  </div>
                ) : (
                  'Şifreyi Güncelle'
                )}
              </button>
            </div>
          )}

          {/* Success Actions */}
          {status === 'success' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                <p className="text-green-700 text-sm text-center">{message}</p>
              </div>
              
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
              >
                Giriş Sayfasına Git
              </button>
              <p className="text-sm text-gray-500 text-center">
                3 saniye sonra otomatik yönlendirileceksiniz...
              </p>
            </div>
          )}

          {/* Error Actions */}
          {status === 'error' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                <p className="text-red-700 text-sm text-center">{message}</p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/forgot-password')}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Yeni Şifre Sıfırlama Talebi
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
                >
                  Giriş Sayfasına Dön
                </button>
              </div>
            </div>
          )}

          {/* Help */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-gray-500 text-sm mb-3">
              Sorun devam ediyorsa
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
    </div>
  );
};

export default ResetPassword;