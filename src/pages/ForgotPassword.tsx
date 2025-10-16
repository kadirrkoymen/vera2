import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'form' | 'success' | 'error'>('form');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleResetRequest = async () => {
    if (!email) {
      setMessage('Lütfen e-posta adresinizi girin');
      return;
    }

    if (!email.includes('@')) {
      setMessage('Geçerli bir e-posta adresi girin');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'http://localhost:5173/reset-password'
      });

      if (error) {
        setStatus('error');
        setMessage('Şifre sıfırlama e-postası gönderilemedi: ' + error.message);
      } else {
        setStatus('success');
        setMessage('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi!');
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
              'bg-blue-100'
            }`}>
              {status === 'success' && <CheckCircle className="w-8 h-8 text-green-600" />}
              {status === 'error' && <Mail className="w-8 h-8 text-red-600" />}
              {status === 'form' && <Mail className="w-8 h-8 text-blue-600" />}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-2 text-center">
            {status === 'success' && 'E-posta Gönderildi! 📧'}
            {status === 'error' && 'Şifre Sıfırlama Hatası'}
            {status === 'form' && 'Şifremi Unuttum'}
          </h1>

          {/* Description */}
          <p className="text-gray-600 mb-8 text-center leading-relaxed">
            {status === 'success' && 'E-posta adresinizi kontrol edin ve şifre sıfırlama bağlantısına tıklayın.'}
            {status === 'error' && 'Şifre sıfırlama işlemi başarısız oldu.'}
            {status === 'form' && 'E-posta adresinizi girin, size şifre sıfırlama bağlantısı gönderelim.'}
          </p>

          {/* Form */}
          {status === 'form' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  E-posta Adresi
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  className="w-full px-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Error Message */}
              {message && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-700 text-sm text-center">{message}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleResetRequest}
                disabled={!email || isSubmitting}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
                  email && !isSubmitting
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Gönderiliyor...</span>
                  </div>
                ) : (
                  'Şifre Sıfırlama Bağlantısı Gönder'
                )}
              </button>
            </div>
          )}

          {/* Success Actions */}
          {status === 'success' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <h4 className="font-medium text-green-800 mb-2">📧 E-postanızı Kontrol Edin</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Gelen kutusu ve spam klasörünü kontrol edin</li>
                  <li>• Bağlantı 1 saat geçerlidir</li>
                  <li>• Bağlantıya tıklayarak yeni şifre belirleyin</li>
                </ul>
              </div>
              
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors"
              >
                Giriş Sayfasına Dön
              </button>
            </div>
          )}

          {/* Error Actions */}
          {status === 'error' && (
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-red-700 text-sm text-center">{message}</p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setStatus('form');
                    setMessage('');
                  }}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                >
                  Tekrar Dene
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
              E-posta gelmiyor mu?
            </p>
            <div className="space-y-2">
              <button 
                onClick={() => alert('Spam klasörünü kontrol edin ve hayirlisi@app.com adresini güvenli gönderenler listesine ekleyin.')}
                className="text-green-600 hover:text-green-700 text-sm font-medium underline block mx-auto"
              >
                Spam Klasörünü Kontrol Et
              </button>
              <button 
                onClick={() => alert('Spam klasörünü kontrol edin ve vera@app.com adresini güvenli gönderenler listesine ekleyin.')}
                className="text-green-600 hover:text-green-700 text-sm font-medium underline block mx-auto"
              >
                Spam Klasörünü Kontrol Et
              </button>
              <button 
                onClick={() => alert('Destek ekibi ile iletişime geçiliyor...')}
                className="text-green-600 hover:text-green-700 text-sm font-medium underline block mx-auto"
              >
                Destek Ekibi ile İletişime Geç
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;