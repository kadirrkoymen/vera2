import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Fuel as Mosque, BookOpen, Heart } from 'lucide-react';

import { supabase } from '../lib/supabase';

const OnboardingReligious = () => {
  const [prayerFrequency, setPrayerFrequency] = useState(0);
  const [fastingCommitment, setFastingCommitment] = useState(0);
  const [halalFood, setHalalFood] = useState<boolean | null>(null);
  const [alcoholTolerance, setAlcoholTolerance] = useState(0);
  const [mosqueAttendance, setMosqueAttendance] = useState(0);
  const [religiousEducation, setReligiousEducation] = useState<boolean | null>(null);
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canContinue = prayerFrequency > 0 && fastingCommitment > 0 && halalFood !== null;

  const handleContinue = () => {
    if (canContinue) {
      // Verileri localStorage'a kaydet
      const religiousData = {
        prayerFrequency,
        fastingCommitment,
        halalFood,
        alcoholTolerance,
        mosqueAttendance,
        religiousEducation
      };
      localStorage.setItem('onboarding_religious', JSON.stringify(religiousData));
      navigate('/onboarding-family');
    }
  };

  const prayerLevels = [
    { level: 1, label: 'Nadiren', description: 'Özel günlerde' },
    { level: 2, label: 'Bazen', description: 'Haftada birkaç kez' },
    { level: 3, label: 'Düzenli', description: 'Günde 2-3 vakit' },
    { level: 4, label: 'Çoğunlukla', description: 'Günde 4-5 vakit' },
    { level: 5, label: 'Her Zaman', description: 'Hiç kaçırmam' }
  ];

  const fastingLevels = [
    { level: 1, label: 'Nadiren', description: 'Sadece Ramazan\'da bazen' },
    { level: 2, label: 'Ramazan', description: 'Sadece Ramazan ayında' },
    { level: 3, label: 'Düzenli', description: 'Ramazan + bazı günler' },
    { level: 4, label: 'Sık Sık', description: 'Sünnet oruçları da' },
    { level: 5, label: 'Çok Düzenli', description: 'Pazartesi-Perşembe dahil' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '70%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-preferences')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mosque className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
              Dini Değerleriniz
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Size uygun kişileri bulabilmemiz için dini hassasiyetinizi belirtin
            </p>
          </div>

          <div className="space-y-8">
            {/* Namaz Sıklığı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Star className="w-5 h-5 text-green-600" />
                <span>Namaz Kılma Sıklığınız</span>
              </h3>
              <div className="space-y-3">
                {prayerLevels.map((item) => (
                  <button
                    key={item.level}
                    onClick={() => setPrayerFrequency(item.level)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      prayerFrequency === item.level
                        ? 'border-green-600 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < item.level ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                            fill="currentColor"
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Oruç Tutma */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Oruç Tutma Durumunuz
              </h3>
              <div className="space-y-3">
                {fastingLevels.map((item) => (
                  <button
                    key={item.level}
                    onClick={() => setFastingCommitment(item.level)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      fastingCommitment === item.level
                        ? 'border-green-600 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-3 h-3 rounded-full mr-1 ${
                              i < item.level ? 'bg-green-500' : 'bg-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Helal Gıda */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Helal Gıda Tercihi
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setHalalFood(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    halalFood === true
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Evet, sadece helal gıda tüketirim</div>
                      <div className="text-sm text-gray-600">Helal sertifikalı ürünleri tercih ederim</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      halalFood === true ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {halalFood === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setHalalFood(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    halalFood === false
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Çok dikkat etmem</div>
                      <div className="text-sm text-gray-600">Genel olarak dikkat ederim ama esnek</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      halalFood === false ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {halalFood === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Alkol Toleransı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Alkol Konusundaki Yaklaşımınız
              </h3>
              <div className="space-y-3">
                {[
                  { level: 0, label: 'Kesinlikle Hayır', description: 'Hiç tolere etmem' },
                  { level: 1, label: 'Çok Nadir', description: 'Özel durumlarda anlayış gösterebilirim' },
                  { level: 2, label: 'Bazen', description: 'Sosyal ortamlarda tolere edebilirim' },
                  { level: 3, label: 'Esnek', description: 'Kişisel tercih olarak görürüm' }
                ].map((item) => (
                  <button
                    key={item.level}
                    onClick={() => setAlcoholTolerance(item.level)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      alcoholTolerance === item.level
                        ? 'border-green-600 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        alcoholTolerance === item.level ? 'border-green-600 bg-green-600' : 'border-gray-300'
                      }`}>
                        {alcoholTolerance === item.level && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dini Eğitim */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                <span>Dini Eğitim Aldınız mı?</span>
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setReligiousEducation(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    religiousEducation === true
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Evet, dini eğitim aldım</div>
                      <div className="text-sm text-gray-600">Kuran kursu, İmam Hatip vb.</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      religiousEducation === true ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {religiousEducation === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setReligiousEducation(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    religiousEducation === false
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Hayır, formal eğitim almadım</div>
                      <div className="text-sm text-gray-600">Kendi kendime öğrendim</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      religiousEducation === false ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {religiousEducation === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-6">
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
            canContinue
              ? 'bg-gray-900 text-white hover:bg-gray-800'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Devam Et
        </button>
      </div>
    </div>
  );
};

export default OnboardingReligious;