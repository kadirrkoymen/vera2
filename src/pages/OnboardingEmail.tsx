import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

import { supabase } from '../lib/supabase';

const OnboardingEmail = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState('');

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const isValidEmail = email.includes('@') && email.includes('.');
  const canContinue = isValidEmail;

  const handleContinue = () => {
    if (canContinue) {
      saveEmailToSupabase();
    }
  };

  const handleSkip = () => {
    navigate('/onboarding-purpose');
  };

  const saveEmailToSupabase = async () => {
    setError('');
    
    try {
      // localStorage'a kaydet
      localStorage.setItem('onboarding_email', email);
      console.log('✅ Email data saved to localStorage, will be transferred after verification');
      
    } catch (error) {
      console.warn('⚠️ Email save error, continuing:', error);
      localStorage.setItem('onboarding_email', email);
    } finally {
      // Her durumda bir sonraki adıma geç
      navigate('/onboarding-purpose');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '50%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-gender')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">
            {t('onboarding.email.title')}
          </h1>
          
          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            {t('onboarding.email.description')}
          </p>

          {/* Email Input */}
          <div className="mb-16">
            <label className="block text-lg font-medium text-gray-900 mb-6">
              E-posta
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-3xl focus:border-gray-800 focus:outline-none bg-white transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="fixed bottom-8 left-6 right-6 flex items-center justify-between z-10">
        <button
          onClick={handleSkip}
          className="text-lg text-gray-600 font-medium hover:text-gray-800 transition-colors"
        >
          Geç
        </button>
        
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg ${
            canContinue
              ? 'bg-gray-800 text-white hover:bg-gray-900 hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default OnboardingEmail;