import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, Users, GraduationCap, Briefcase, MapPin } from 'lucide-react';

import { supabase } from '../lib/supabase';

const OnboardingPreferences = () => {
  const [ageMin, setAgeMin] = useState(22);
  const [ageMax, setAgeMax] = useState(35);
  const [selectedEducation, setSelectedEducation] = useState<string[]>([]);
  const [selectedProfessions, setSelectedProfessions] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canContinue = selectedEducation.length > 0 && selectedProfessions.length > 0;

  const handleEducationToggle = (education: string) => {
    setSelectedEducation(prev => 
      prev.includes(education)
        ? prev.filter(e => e !== education)
        : [...prev, education]
    );
  };

  const handleProfessionToggle = (profession: string) => {
    setSelectedProfessions(prev => 
      prev.includes(profession)
        ? prev.filter(p => p !== profession)
        : [...prev, profession]
    );
  };

  const handleCityToggle = (city: string) => {
    setSelectedCities(prev => 
      prev.includes(city)
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const handleContinue = () => {
    if (canContinue) {
      // Verileri localStorage'a kaydet
      const preferencesData = {
        ageRange: { min: ageMin, max: ageMax },
        education: selectedEducation,
        professions: selectedProfessions,
        cities: selectedCities
      };
      localStorage.setItem('onboarding_preferences', JSON.stringify(preferencesData));
      navigate('/onboarding-interests');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '83%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-purpose')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 leading-tight">
            Eş Tercihleriniz
          </h1>
          
          <p className="text-gray-600 text-lg mb-12 leading-relaxed">
            Hayat arkadaşınızda aradığınız özellikler neler?
          </p>

          <div className="space-y-8">
            {/* Yaş Aralığı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Yaş Aralığı Tercihiniz
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Minimum Yaş</label>
                  <select
                    value={ageMin}
                    onChange={(e) => setAgeMin(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-600 focus:outline-none bg-white"
                  >
                    {Array.from({ length: 25 }, (_, i) => 18 + i).map(age => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">Maksimum Yaş</label>
                  <select
                    value={ageMax}
                    onChange={(e) => setAgeMax(parseInt(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-600 focus:outline-none bg-white"
                  >
                    {Array.from({ length: 25 }, (_, i) => 25 + i).map(age => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Eğitim Tercihi */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Eğitim Seviyesi Tercihi
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'lise', label: 'Lise' },
                  { value: 'önlisans', label: 'Ön Lisans' },
                  { value: 'lisans', label: 'Lisans' },
                  { value: 'yükseklisans', label: 'Yüksek Lisans' },
                  { value: 'doktora', label: 'Doktora' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleEducationToggle(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      selectedEducation.includes(item.value)
                        ? 'border-green-600 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{item.label}</span>
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                        selectedEducation.includes(item.value) ? 'border-green-600 bg-green-600' : 'border-gray-300'
                      }`}>
                        {selectedEducation.includes(item.value) && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Meslek Tercihi */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Meslek Tercihi
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'mühendis', label: 'Mühendis' },
                  { value: 'doktor', label: 'Doktor' },
                  { value: 'öğretmen', label: 'Öğretmen' },
                  { value: 'memur', label: 'Memur' },
                  { value: 'işadamı', label: 'İş İnsanı' },
                  { value: 'serbest', label: 'Serbest Meslek' },
                  { value: 'öğrenci', label: 'Öğrenci' },
                  { value: 'fark etmez', label: 'Fark Etmez' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleProfessionToggle(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      selectedProfessions.includes(item.value)
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{item.label}</span>
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                        selectedProfessions.includes(item.value) ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                      }`}>
                        {selectedProfessions.includes(item.value) && (
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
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
              ? 'bg-green-600 text-white hover:bg-green-700 hover:scale-105'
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

export default OnboardingPreferences;