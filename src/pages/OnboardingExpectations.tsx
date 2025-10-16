import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Baby, Home, MapPin, Briefcase, Calendar } from 'lucide-react';

import { supabase } from '../lib/supabase';

const OnboardingExpectations = () => {
  const [marriageTimeline, setMarriageTimeline] = useState('');
  const [childrenDesire, setChildrenDesire] = useState<boolean | null>(null);
  const [childrenCount, setChildrenCount] = useState('');
  const [livingArrangement, setLivingArrangement] = useState('');
  const [workingSpouse, setWorkingSpouse] = useState<boolean | null>(null);
  const [locationFlexibility, setLocationFlexibility] = useState<boolean | null>(null);
  const [userGender, setUserGender] = useState('');
  const [marriageHistory, setMarriageHistory] = useState('');
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  React.useEffect(() => {
    const genderData = localStorage.getItem('onboarding_gender');
    if (genderData) {
      setUserGender(genderData);
    }
  }, []);

  const canContinue = marriageTimeline && childrenDesire !== null && livingArrangement && marriageHistory;

  const handleContinue = () => {
    if (canContinue) {
      // Verileri localStorage'a kaydet
      const expectationsData = {
        marriageTimeline,
        childrenDesire,
        childrenCount: parseInt(childrenCount) || 0,
        livingArrangement,
        workingSpouse,
        locationFlexibility,
        marriageHistory
      };
      localStorage.setItem('onboarding_expectations', JSON.stringify(expectationsData));
      navigate('/welcome');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '90%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-family')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-pink-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
              Evlilik Beklentileriniz
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Gelecek planlarınız ve beklentileriniz neler?
            </p>
          </div>

          <div className="space-y-8">
            {/* Evlilik Zaman Çizelgesi */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-pink-600" />
                <span>Ne Zaman Evlenmek İstiyorsunuz?</span>
              </h3>
              <div className="space-y-3">
                {[
                  { value: '6months', label: '6 Ay İçinde', description: 'Çok yakın zamanda' },
                  { value: '1year', label: '1 Yıl İçinde', description: 'Bu yıl içinde' },
                  { value: '2years', label: '2 Yıl İçinde', description: 'Yakın gelecekte' },
                  { value: 'uncertain', label: 'Henüz Emin Değilim', description: 'Doğru kişiyi bulunca' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setMarriageTimeline(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      marriageTimeline === item.value
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-200 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        marriageTimeline === item.value ? 'border-pink-600 bg-pink-600' : 'border-gray-300'
                      }`}>
                        {marriageTimeline === item.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Çocuk İsteği */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Baby className="w-5 h-5 text-blue-600" />
                <span>Çocuk Sahibi Olmak İstiyor musunuz?</span>
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setChildrenDesire(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    childrenDesire === true
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Evet, çocuk istiyorum</div>
                      <div className="text-sm text-gray-600">Allah nasip ederse</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      childrenDesire === true ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                    }`}>
                      {childrenDesire === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setChildrenDesire(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    childrenDesire === false
                      ? 'border-gray-600 bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Hayır, çocuk istemiyorum</div>
                      <div className="text-sm text-gray-600">Sadece eşimle yaşamak istiyorum</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      childrenDesire === false ? 'border-gray-600 bg-gray-600' : 'border-gray-300'
                    }`}>
                      {childrenDesire === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Çocuk Sayısı */}
            {childrenDesire === true && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Kaç Çocuk İstiyorsunuz?
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {[1, 2, 3, 4, 5, '6+'].map((count) => (
                    <button
                      key={count}
                      onClick={() => setChildrenCount(count.toString())}
                      className={`p-4 rounded-2xl border-2 text-center transition-all ${
                        childrenCount === count.toString()
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="font-bold text-lg text-gray-900">{count}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Yaşam Düzeni */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Home className="w-5 h-5 text-purple-600" />
                <span>Evlilik Sonrası Yaşam Düzeni</span>
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'separate', label: 'Ayrı Ev', description: 'Sadece eşimle yaşamak istiyorum' },
                  { value: 'withFamily', label: 'Aile ile Birlikte', description: 'Ailemle birlikte yaşarız' },
                  { value: 'flexible', label: 'Esnek', description: 'Duruma göre karar veririz' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setLivingArrangement(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      livingArrangement === item.value
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        livingArrangement === item.value ? 'border-purple-600 bg-purple-600' : 'border-gray-300'
                      }`}>
                        {livingArrangement === item.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Çalışan Eş */}
            {JSON.parse(userGender || '{}').gender === 'erkek' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                <span>Eşinizin Çalışması Hakkında</span>
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setWorkingSpouse(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    workingSpouse === true
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Eşimin çalışmasını isterim</div>
                      <div className="text-sm text-gray-600">Kariyerine devam etsin</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      workingSpouse === true ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'
                    }`}>
                      {workingSpouse === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setWorkingSpouse(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    workingSpouse === false
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Ev hanımı olmasını tercih ederim</div>
                      <div className="text-sm text-gray-600">Aile ve eve odaklansın</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      workingSpouse === false ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300'
                    }`}>
                      {workingSpouse === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
              </div>
            </div>
            )}

            {/* Evlilik Geçmişi */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Heart className="w-6 h-6 text-purple-600" />
                <span>Daha Önce Evliliğiniz Oldu mu?</span>
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'hayır', label: 'Hayır', description: 'İlk evliliğim olacak' },
                  { value: 'boşandım', label: 'Evet - Boşandım', description: 'Önceki evliliğim boşanmayla bitti' },
                  { value: 'eş_kaybı', label: 'Evet - Eşimi Kaybettim', description: 'Eşim vefat etti' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setMarriageHistory(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      marriageHistory === item.value
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        marriageHistory === item.value ? 'border-purple-600 bg-purple-600' : 'border-gray-300'
                      }`}>
                        {marriageHistory === item.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Şehir Değişikliği */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-green-600" />
                <span>Şehir Değişikliği</span>
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setLocationFlexibility(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    locationFlexibility === true
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Evet, taşınabilirim</div>
                      <div className="text-sm text-gray-600">Eşim için şehir değiştirebilirim</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      locationFlexibility === true ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {locationFlexibility === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setLocationFlexibility(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    locationFlexibility === false
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Hayır, burada kalmak istiyorum</div>
                      <div className="text-sm text-gray-600">Mevcut şehrimde yaşarız</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      locationFlexibility === false ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {locationFlexibility === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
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
              ? 'bg-pink-600 text-white hover:bg-pink-700 hover:scale-105'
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

export default OnboardingExpectations;