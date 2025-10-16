import React, { useState } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

import { supabase } from '../lib/supabase';

const OnboardingInterests = () => {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const conservativeInterests = [
    // Dini ve Manevi
    { id: 'kuran', label: 'Kuran Okuma', emoji: '📖' },
    { id: 'namaz', label: 'Namaz', emoji: '🤲' },
    { id: 'dua', label: 'Dua Etmek', emoji: '🙏' },
    { id: 'ilahi', label: 'İlahi Dinlemek', emoji: '🎵' },
    { id: 'cami', label: 'Cami Ziyareti', emoji: '🕌' },
    { id: 'hadis', label: 'Hadis Okuma', emoji: '📚' },
    
    // Aile ve Ev
    { id: 'yemek', label: 'Yemek Yapma', emoji: '👩‍🍳' },
    { id: 'temizlik', label: 'Ev Düzeni', emoji: '🏠' },
    { id: 'cocuk', label: 'Çocuk Bakımı', emoji: '👶' },
    { id: 'aile', label: 'Aile Zamanı', emoji: '👨‍👩‍👧‍👦' },
    { id: 'misafir', label: 'Misafir Ağırlama', emoji: '🫖' },
    { id: 'el_sanati', label: 'El Sanatları', emoji: '🧵' },
    
    // Eğitim ve Kültür
    { id: 'okuma', label: 'Kitap Okuma', emoji: '📚' },
    { id: 'yazma', label: 'Yazı Yazma', emoji: '✍️' },
    { id: 'dil', label: 'Dil Öğrenme', emoji: '🗣️' },
    { id: 'tarih', label: 'Tarih', emoji: '🏛️' },
    { id: 'edebiyat', label: 'Edebiyat', emoji: '📝' },
    { id: 'sanat', label: 'Sanat', emoji: '🎨' },
    
    // Doğa ve Spor
    { id: 'yuruyus', label: 'Doğa Yürüyüşü', emoji: '🚶‍♀️' },
    { id: 'bahce', label: 'Bahçıvanlık', emoji: '🌱' },
    { id: 'piknik', label: 'Piknik', emoji: '🧺' },
    { id: 'bisiklet', label: 'Bisiklet', emoji: '🚴‍♀️' },
    { id: 'yuzmek', label: 'Yüzme', emoji: '🏊‍♀️' },
    { id: 'kamp', label: 'Kamp', emoji: '⛺' },
    
    // Sosyal ve Kültürel
    { id: 'sohbet', label: 'Sohbet Etmek', emoji: '💬' },
    { id: 'muzik', label: 'Müzik Dinlemek', emoji: '🎼' },
    { id: 'sinema', label: 'Aile Filmi', emoji: '🎬' },
    { id: 'tiyatro', label: 'Tiyatro', emoji: '🎭' },
    { id: 'muzeler', label: 'Müze Gezisi', emoji: '🏛️' },
    { id: 'seyahat', label: 'Seyahat', emoji: '✈️' },
    
    // Yaratıcı Aktiviteler
    { id: 'fotograf', label: 'Fotoğrafçılık', emoji: '📸' },
    { id: 'resim', label: 'Resim Yapma', emoji: '🎨' },
    { id: 'muzik_aleti', label: 'Müzik Aleti', emoji: '🎹' },
    { id: 'nakis', label: 'Nakış', emoji: '🪡' },
    { id: 'orgu', label: 'Örgü', emoji: '🧶' },
    { id: 'seramik', label: 'Seramik', emoji: '🏺' },
    
    // Sağlık ve Wellness
    { id: 'yoga', label: 'Yoga', emoji: '🧘‍♀️' },
    { id: 'meditasyon', label: 'Meditasyon', emoji: '🧘' },
    { id: 'saglik', label: 'Sağlıklı Yaşam', emoji: '🥗' },
    { id: 'kosu', label: 'Koşu', emoji: '🏃‍♀️' },
    { id: 'pilates', label: 'Pilates', emoji: '🤸‍♀️' },
    
    // Sosyal Sorumluluk
    { id: 'hayir', label: 'Hayır İşleri', emoji: '❤️' },
    { id: 'gonullu', label: 'Gönüllülük', emoji: '🤝' },
    { id: 'egitim', label: 'Eğitim Verme', emoji: '👩‍🏫' },
    { id: 'yardim', label: 'İnsanlara Yardım', emoji: '🤲' }
  ];

  const filteredInterests = conservativeInterests.filter(interest =>
    interest.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInterestToggle = (interestId: string) => {
    setSelectedInterests(prev => {
      if (prev.includes(interestId)) {
        return prev.filter(id => id !== interestId);
      } else if (prev.length < 5) {
        return [...prev, interestId];
      }
      return prev;
    });
  };

  const canContinue = selectedInterests.length >= 3;

  const handleContinue = () => {
    if (canContinue) {
      // Verileri localStorage'a kaydet
      const interestsData = {
        selectedInterests: selectedInterests,
        interestLabels: selectedInterests.map(id => 
          conservativeInterests.find(interest => interest.id === id)?.label
        )
      };
      localStorage.setItem('onboarding_interests', JSON.stringify(interestsData));
      navigate('/onboarding-photos');
    }
  };

  const handleSkip = () => {
    // Skip edildiğinde boş array kaydet
    localStorage.setItem('onboarding_interests', JSON.stringify({ selectedInterests: [] }));
    navigate('/onboarding-photos');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '60%' }}></div>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
            5 ilgi alanınızı seçin
          </h1>
          
          <p className="text-gray-600 text-lg mb-8 leading-relaxed">
            Ortak ilgi alanları olan kişilerle eşleşmenize yardımcı olacak. Size uygun hayat arkadaşını bulmanızı kolaylaştırır.
          </p>

          {/* Search */}
          <div className="relative mb-8">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İlgi alanı ara..."
              className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:border-gray-800 focus:outline-none bg-gray-50 transition-colors"
            />
          </div>

          {/* Selection Counter */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Önerilen ilgi alanları
            </h3>
            <div className="text-sm text-gray-600">
              {selectedInterests.length}/5 seçildi
            </div>
          </div>

          {/* Interests Grid */}
          <div className="space-y-4 mb-8">
            {/* Dini ve Manevi */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">🕌 Dini ve Manevi</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['kuran', 'namaz', 'dua', 'ilahi', 'cami', 'hadis'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-green-600 bg-green-50 text-green-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aile ve Ev */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">🏠 Aile ve Ev</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['yemek', 'temizlik', 'cocuk', 'aile', 'misafir', 'el_sanati'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Eğitim ve Kültür */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">📚 Eğitim ve Kültür</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['okuma', 'yazma', 'dil', 'tarih', 'edebiyat', 'sanat'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-purple-600 bg-purple-50 text-purple-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Doğa ve Spor */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">🌿 Doğa ve Spor</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['yuruyus', 'bahce', 'piknik', 'bisiklet', 'yuzmek', 'kamp'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-green-600 bg-green-50 text-green-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sosyal ve Kültürel */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">🎭 Sosyal ve Kültürel</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['sohbet', 'muzik', 'sinema', 'tiyatro', 'muzeler', 'seyahat'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Yaratıcı Aktiviteler */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">🎨 Yaratıcı Aktiviteler</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['fotograf', 'resim', 'muzik_aleti', 'nakis', 'orgu', 'seramik'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-pink-600 bg-pink-50 text-pink-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-pink-400 hover:bg-pink-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sosyal Sorumluluk */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">❤️ Sosyal Sorumluluk</h4>
              <div className="flex flex-wrap gap-3">
                {filteredInterests.filter(interest => 
                  ['hayir', 'gonullu', 'egitim', 'yardim'].includes(interest.id)
                ).map((interest) => (
                  <button
                    key={interest.id}
                    onClick={() => handleInterestToggle(interest.id)}
                    disabled={!selectedInterests.includes(interest.id) && selectedInterests.length >= 5}
                    className={`px-4 py-3 rounded-full border-2 transition-all flex items-center space-x-2 ${
                      selectedInterests.includes(interest.id)
                        ? 'border-red-600 bg-red-50 text-red-800'
                        : selectedInterests.length >= 5
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 hover:border-red-400 hover:bg-red-50'
                    }`}
                  >
                    <span className="text-lg">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selection Info */}
          {selectedInterests.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
              <h4 className="font-semibold text-green-800 mb-2">Seçilen İlgi Alanları:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedInterests.map(interestId => {
                  const interest = conservativeInterests.find(i => i.id === interestId);
                  return (
                    <div key={interestId} className="bg-white px-3 py-1 rounded-full border border-green-300 flex items-center space-x-1">
                      <span>{interest?.emoji}</span>
                      <span className="text-sm font-medium text-green-800">{interest?.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Minimum Selection Warning */}
          {selectedInterests.length < 3 && (
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6">
              <p className="text-orange-800 text-sm text-center">
                En az 3 ilgi alanı seçmelisiniz ({selectedInterests.length}/3)
              </p>
            </div>
          )}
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

export default OnboardingInterests;