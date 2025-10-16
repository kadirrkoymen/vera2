import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Home, Heart, Shield, Briefcase } from 'lucide-react';

import { supabase } from '../lib/supabase';

const OnboardingFamily = () => {
  const [familyStructure, setFamilyStructure] = useState('');
  const [fatherProfession, setFatherProfession] = useState('');
  const [motherStatus, setMotherStatus] = useState('');
  const [siblingsCount, setSiblingsCount] = useState('');
  const [familyIncome, setFamilyIncome] = useState('');
  const [marriageApproval, setMarriageApproval] = useState<boolean | null>(null);
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canContinue = familyStructure && marriageApproval !== null;

  const handleContinue = () => {
    if (canContinue) {
      // Verileri localStorage'a kaydet
      const familyData = {
        familyStructure,
        fatherProfession,
        motherStatus,
        siblingsCount: parseInt(siblingsCount) || 0,
        familyIncome,
        marriageApproval
      };
      localStorage.setItem('onboarding_family', JSON.stringify(familyData));
      navigate('/onboarding-expectations');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '80%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-religious')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
              Aile Değerleriniz
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Aile yapınız ve değerleriniz hakkında bilgi verin
            </p>
          </div>

          <div className="space-y-8">
            {/* Aile Yapısı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Home className="w-5 h-5 text-blue-600" />
                <span>Aile Yapınız</span>
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'geleneksel', label: 'Geleneksel', description: 'Türk aile değerlerine bağlı' },
                  { value: 'modern', label: 'Modern', description: 'Çağdaş değerlere açık' },
                  { value: 'muhafazakar', label: 'Muhafazakar', description: 'Geleneksel dini değerlere bağlı' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setFamilyStructure(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      familyStructure === item.value
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        familyStructure === item.value ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                      }`}>
                        {familyStructure === item.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Baba Mesleği */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Babanızın Mesleği
              </h3>
              <select
                value={fatherProfession}
                onChange={(e) => setFatherProfession(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-blue-600 focus:outline-none bg-white text-lg"
              >
                <option value="">Seçiniz</option>
                <option value="mühendis">Mühendis</option>
                <option value="doktor">Doktor</option>
                <option value="öğretmen">Öğretmen</option>
                <option value="memur">Memur</option>
                <option value="işçi">İşçi</option>
                <option value="esnaf">Esnaf</option>
                <option value="emekli">Emekli</option>
                <option value="vefat">Vefat etmiş</option>
                <option value="diğer">Diğer</option>
              </select>
            </div>

            {/* Anne Durumu */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Annenizin Mesleği
              </h3>
              <select
                value={motherStatus}
                onChange={(e) => setMotherStatus(e.target.value)}
                className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-blue-600 focus:outline-none bg-white text-lg"
              >
                <option value="">Seçiniz</option>
                <option value="ev_hanımı">Ev Hanımı</option>
                <option value="öğretmen">Öğretmen</option>
                <option value="hemşire">Hemşire</option>
                <option value="memur">Memur</option>
                <option value="mühendis">Mühendis</option>
                <option value="doktor">Doktor</option>
                <option value="işçi">İşçi</option>
                <option value="esnaf">Esnaf</option>
                <option value="emekli">Emekli</option>
                <option value="vefat">Vefat etmiş</option>
                <option value="diğer">Diğer</option>
              </select>
            </div>

            {/* Kardeş Sayısı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Kaç Kardeşsiniz?
              </h3>
              <div className="grid grid-cols-4 gap-3">
                {[0, 1, 2, 3, 4, 5, 6, '7+'].map((count) => (
                  <button
                    key={count}
                    onClick={() => setSiblingsCount(count.toString())}
                    className={`p-4 rounded-2xl border-2 text-center transition-all ${
                      siblingsCount === count.toString()
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-bold text-lg text-gray-900">{count}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Aile Gelir Durumu */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Aile Gelir Durumu
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'düşük', label: 'Düşük Gelir', description: 'Temel ihtiyaçlar karşılanıyor' },
                  { value: 'orta-alt', label: 'Orta-Alt Gelir', description: 'Rahat yaşam sürüyoruz' },
                  { value: 'orta', label: 'Orta Gelir', description: 'Konforlu yaşam standardı' },
                  { value: 'orta-üst', label: 'Orta-Üst Gelir', description: 'İyi yaşam standardı' },
                  { value: 'yüksek', label: 'Yüksek Gelir', description: 'Lüks yaşam standardı' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setFamilyIncome(item.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      familyIncome === item.value
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        familyIncome === item.value ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                      }`}>
                        {familyIncome === item.value && <div className="w-2 h-2 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Aile Onayı */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Heart className="w-5 h-5 text-red-500" />
                <span>Aileniz Evliliğinizi Onaylıyor mu?</span>
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setMarriageApproval(true)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    marriageApproval === true
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Evet, ailem destekliyor</div>
                      <div className="text-sm text-gray-600">Evlilik kararımda yanımda</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      marriageApproval === true ? 'border-green-600 bg-green-600' : 'border-gray-300'
                    }`}>
                      {marriageApproval === true && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setMarriageApproval(false)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    marriageApproval === false
                      ? 'border-orange-600 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Henüz konuşmadık</div>
                      <div className="text-sm text-gray-600">Uygun kişiyi bulunca konuşacağım</div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      marriageApproval === false ? 'border-orange-600 bg-orange-600' : 'border-gray-300'
                    }`}>
                      {marriageApproval === false && <div className="w-2 h-2 bg-white rounded-full"></div>}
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
              ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105'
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

export default OnboardingFamily;