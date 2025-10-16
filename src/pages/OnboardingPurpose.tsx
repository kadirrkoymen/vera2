import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../utils/i18n';

const OnboardingPurpose = () => {
  const [selectedPurpose, setSelectedPurpose] = useState('evlilik');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canContinue = selectedPurpose !== '';

  const handleContinue = async () => {
    if (canContinue) {
      setIsLoading(true);
      
      try {
        // localStorage'a kaydet
        localStorage.setItem('onboarding_purpose', selectedPurpose);
        
        console.log('✅ Purpose data saved to localStorage, will be transferred after verification');
        
        // Her durumda devam et
        navigate('/onboarding-preferences');
        
      } catch (error) {
        console.warn('⚠️ General error, continuing:', error);
        navigate('/onboarding-preferences');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '66%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-email')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">
            {t('onboarding.purpose.title')}
          </h1>
          
          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            {t('onboarding.purpose.description')}
          </p>

          {/* Evlilik Taahhüdü */}
          <div className="bg-green-50 border-2 border-green-200 rounded-3xl p-6 mb-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">💍</span>
              </div>
              <h3 className="text-2xl font-bold text-green-800 mb-3">Evlilik Taahhüdü</h3>
              <p className="text-green-700 leading-relaxed mb-4">
                "{t('onboarding.purpose.quote')}"
              </p>
              
              <div className="bg-white rounded-2xl p-4 mb-4">
                <h4 className="font-semibold text-gray-800 mb-3">Bu Platform Sadece:</h4>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{t('onboarding.purpose.forMarriage')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{t('onboarding.purpose.respectfulMeeting')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{t('onboarding.purpose.familyValues')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{t('onboarding.purpose.meaningfulUnion')}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedPurpose('evlilik')}
                className={`w-full p-4 rounded-2xl border-2 text-center transition-all ${
                  selectedPurpose === 'evlilik'
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-green-600 text-green-600 hover:bg-green-50'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-xl">✓</span>
                  <span className="font-semibold text-lg">{t('onboarding.purpose.ready')}</span>
                </div>
              </button>
            </div>
          </div>

          {/* Uyarı Mesajı */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-8">
            <div className="flex items-start space-x-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h4 className="font-semibold text-red-800 mb-2">{t('onboarding.purpose.importantWarning')}</h4>
                <p className="text-red-700 text-sm leading-relaxed">
                  {t('onboarding.purpose.warningText')}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <span className="text-xl">💝</span>
            <p className="text-sm text-gray-600 leading-relaxed">
              "{t('onboarding.purpose.loveQuote')}"
            </p>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="fixed bottom-8 right-6 z-10">
        <button
          onClick={handleContinue}
          disabled={!canContinue || isLoading}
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

export default OnboardingPurpose;