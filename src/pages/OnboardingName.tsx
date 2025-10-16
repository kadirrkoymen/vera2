import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '../utils/i18n';

import { supabase } from '../lib/supabase';

const OnboardingName = () => {
  const [firstName, setFirstName] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [calculatedAge, setCalculatedAge] = useState<number | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    // Multiple scroll attempts to ensure page starts from top
    window.scrollTo(0, 0);
    
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 50);
    
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 200);
    
    // Force body scroll reset
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  }, []);

  // Yaş hesaplama fonksiyonu
  const calculateAge = (month: string, day: string, year: string) => {
    if (!month || !day || !year) return null;
    
    const birthDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Doğum tarihi değiştiğinde yaşı hesapla
  useEffect(() => {
    const age = calculateAge(birthMonth, birthDay, birthYear);
    setCalculatedAge(age);
  }, [birthMonth, birthDay, birthYear]);

  const canContinue = firstName.trim() && birthMonth && birthDay && birthYear && calculatedAge && calculatedAge >= 18;

  const handleContinue = () => {
    if (canContinue) {
      saveNameToSupabase();
    }
  };

  const saveNameToSupabase = async () => {
    try {
      // localStorage'a kaydet
      const nameData = {
        firstName,
        birthMonth,
        birthDay,
        birthYear,
        age: calculatedAge
      };
      localStorage.setItem('onboarding_name', JSON.stringify(nameData));
      
      console.log('✅ Name data saved to localStorage, will be transferred after verification');
      
      // Her durumda devam et
      navigate('/onboarding-height');
      
    } catch (error) {
      console.warn('⚠️ Name save error, continuing:', error);
      navigate('/onboarding-height');
    }
  };

  const months = [
    { value: '1', label: 'Ocak' },
    { value: '2', label: 'Şubat' },
    { value: '3', label: 'Mart' },
    { value: '4', label: 'Nisan' },
    { value: '5', label: 'Mayıs' },
    { value: '6', label: 'Haziran' },
    { value: '7', label: 'Temmuz' },
    { value: '8', label: 'Ağustos' },
    { value: '9', label: 'Eylül' },
    { value: '10', label: 'Ekim' },
    { value: '11', label: 'Kasım' },
    { value: '12', label: 'Aralık' }
  ];

  const getDaysInMonth = (month: string, year: string) => {
    if (!month || !year) return 31;
    return new Date(parseInt(year), parseInt(month), 0).getDate();
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - 18 - i);

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '16%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-notifications')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-12 leading-tight">
            {t('onboarding.name.title')}
          </h1>

          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            {t('onboarding.name.description')}
          </p>

          {/* First Name */}
          <div className="mb-16">
            <label className="block text-lg font-medium text-gray-900 mb-6">
              {t('onboarding.name.firstName')}
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-3xl focus:border-gray-800 focus:outline-none bg-white transition-colors"
              placeholder=""
            />
          </div>

          {/* Birthday */}
          <div className="mb-16">
            <label className="block text-lg font-medium text-gray-900 mb-6">
              {t('onboarding.name.birthday')}
            </label>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* Month */}
              <div>
                <label className="block text-sm text-gray-600 mb-3">{t('onboarding.name.month')}</label>
                <select
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(e.target.value)}
                  className="w-full px-4 py-4 text-base border-2 border-gray-200 rounded-2xl focus:border-gray-800 focus:outline-none bg-white appearance-none transition-colors"
                >
                  <option value=""></option>
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Day */}
              <div>
                <label className="block text-sm text-gray-600 mb-3">{t('onboarding.name.day')}</label>
                <select
                  value={birthDay}
                  onChange={(e) => setBirthDay(e.target.value)}
                  className="w-full px-4 py-4 text-base border-2 border-gray-200 rounded-2xl focus:border-gray-800 focus:outline-none bg-white appearance-none transition-colors"
                >
                  <option value=""></option>
                  {Array.from({ length: getDaysInMonth(birthMonth, birthYear) }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Year */}
              <div>
                <label className="block text-sm text-gray-600 mb-3">{t('onboarding.name.year')}</label>
                <select
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  className="w-full px-4 py-4 text-base border-2 border-gray-200 rounded-2xl focus:border-gray-800 focus:outline-none bg-white appearance-none transition-colors"
                >
                  <option value=""></option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Age Display and Validation */}
            <div className="mt-4">
              {calculatedAge !== null && (
                <div className={`text-center p-3 rounded-lg ${
                  calculatedAge >= 18 
                    ? 'bg-green-50 text-green-700' 
                    : 'bg-red-50 text-red-700'
                }`}>
                  <p className="font-medium">
                    {calculatedAge >= 18 
                      ? `Yaşınız: ${calculatedAge} ✓` 
                      : `Yaşınız: ${calculatedAge} - ${t('onboarding.name.ageValidation')}`
                    }
                  </p>
                </div>
              )}
              
              <p className="text-sm text-gray-500 text-center mt-3">
                Doğum tarihinizi doğru girin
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

export default OnboardingName;