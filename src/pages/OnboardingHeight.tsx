import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

import { supabase } from '../lib/supabase';

const OnboardingHeight = () => {
  const [selectedHeight, setSelectedHeight] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    // Aggressive scroll to top
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    
    // Multiple attempts
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    };
    
    scrollToTop();
    setTimeout(scrollToTop, 50);
    setTimeout(scrollToTop, 150);
    setTimeout(scrollToTop, 300);
  }, []);

  const canContinue = selectedHeight !== '';

  const handleContinue = () => {
    if (canContinue) {
      // localStorage'a kaydet
      localStorage.setItem('onboarding_height', JSON.stringify({ height: selectedHeight }));
      navigate('/onboarding-gender');
    }
  };

  const handleSkip = () => {
    // Skip edildiğinde de localStorage'a kaydet
    localStorage.setItem('onboarding_height', JSON.stringify({ height: 'skipped' }));
    navigate('/onboarding-gender');
  };

  // Boy seçenekleri (150-200 cm arası)
  const heights = Array.from({ length: 51 }, (_, i) => 150 + i);

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '25%' }}></div>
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
            {t('onboarding.height.title')}
          </h1>
          
          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            {t('onboarding.height.description')}
          </p>

          <div className="mb-16">
            <h2 className="text-lg font-semibold text-gray-900 mb-8">
              {t('onboarding.height.yourHeight')}
            </h2>

            {/* Height Selection */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {heights.map((height) => (
                <button
                  key={height}
                  onClick={() => setSelectedHeight(`${height}`)}
                  className={`w-full p-4 rounded-2xl text-left transition-all border-2 ${
                    selectedHeight === `${height}`
                      ? 'bg-gray-50 border-gray-800'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <span className={`text-lg font-medium ${
                      selectedHeight === `${height}` ? 'text-gray-900' : 'text-gray-600'
                    }`}>
                      {height} cm
                    </span>
                  </div>
                </button>
              ))}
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
          {t('onboarding.height.skip')}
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

export default OnboardingHeight;