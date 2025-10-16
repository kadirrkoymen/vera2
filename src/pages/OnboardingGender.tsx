import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

import { supabase } from '../lib/supabase';

const OnboardingGender = () => {
  const [selectedGender, setSelectedGender] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    // Force scroll to top with multiple methods
    const forceScrollTop = () => {
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      
      // Also try scrolling the main container
      const mainContainer = document.querySelector('main, .min-h-screen, [role="main"]');
      if (mainContainer) {
        mainContainer.scrollTop = 0;
      }
    };
    
    forceScrollTop();
    setTimeout(forceScrollTop, 100);
    setTimeout(forceScrollTop, 300);
  }, []);
  
  // Kullanıcının girdiği ismi localStorage'dan al
  const getUserName = () => {
    const onboardingName = localStorage.getItem('onboarding_name');
    if (onboardingName) {
      const nameData = JSON.parse(onboardingName);
      return nameData.firstName || 'Kullanıcı';
    }
    return 'Kullanıcı';
  };
  
  const userName = getUserName();

  const canContinue = selectedGender !== '';

  const handleContinue = () => {
    if (canContinue) {
      saveGenderToSupabase();
    }
  };

  const saveGenderToSupabase = async () => {
    try {
      // localStorage'a kaydet
      localStorage.setItem('onboarding_gender', JSON.stringify({ gender: selectedGender }));
      
      console.log('✅ Gender data saved to localStorage, will be transferred after verification');
      
      // Her durumda devam et
      navigate('/onboarding-email');
      
    } catch (error) {
      console.warn('⚠️ Gender save error, continuing:', error);
      navigate('/onboarding-email');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '33%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-name')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">
            {userName} {t('onboarding.gender.title')}
          </h1>
          
          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            {t('onboarding.gender.description')}
          </p>

          <div className="mb-16">
            <h2 className="text-lg font-semibold text-gray-900 mb-8">
              Cinsiyetiniz
            </h2>

            <div className="space-y-4">
              <button
                onClick={() => setSelectedGender('kadın')}
                className={`w-full p-5 rounded-2xl text-left transition-all border-2 ${
                  selectedGender === 'kadın'
                    ? 'bg-gray-50 border-gray-800'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-gray-900">{t('onboarding.gender.female')}</span>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedGender === 'kadın'
                      ? 'border-gray-800 bg-gray-800'
                      : 'border-gray-300'
                  }`}>
                    {selectedGender === 'kadın' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>

              <button
                onClick={() => setSelectedGender('erkek')}
                className={`w-full p-5 rounded-2xl text-left transition-all border-2 ${
                  selectedGender === 'erkek'
                    ? 'bg-gray-50 border-gray-800'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-gray-900">{t('onboarding.gender.male')}</span>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedGender === 'erkek'
                      ? 'border-gray-800 bg-gray-800'
                      : 'border-gray-300'
                  }`}>
                    {selectedGender === 'erkek' && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </div>
              </button>
            </div>

            <div className="flex items-start space-x-3 mt-8">
              <div className="w-6 h-6 rounded-full border border-gray-400 flex items-center justify-center mt-1 flex-shrink-0">
                <span className="text-xs text-gray-600">i</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t('onboarding.gender.canChange')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="fixed bottom-8 right-6 z-10">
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

export default OnboardingGender;