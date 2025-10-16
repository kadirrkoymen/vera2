import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Shield, ChevronRight } from 'lucide-react';

const Filters = () => {
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced'>('basic');
  const [selectedGender, setSelectedGender] = useState('Kadın');
  const [ageRange, setAgeRange] = useState([22, 35]);
  const [minAge, setMinAge] = useState(22);
  const [maxAge, setMaxAge] = useState(35);
  const [expandAge, setExpandAge] = useState(true);
  const [distance, setDistance] = useState(50);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedReligiousLevels, setSelectedReligiousLevels] = useState<number[]>([]);
  const [selectedEducation, setSelectedEducation] = useState<string[]>([]);
  const [selectedFamilyValues, setSelectedFamilyValues] = useState<string[]>([]);
  const [selectedMarriageTimeline, setSelectedMarriageTimeline] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  
  const navigate = useNavigate();

  const handleReligiousLevelToggle = (level: number) => {
    setSelectedReligiousLevels(prev => 
      prev.includes(level) 
        ? prev.filter(l => l !== level)
        : [...prev, level]
    );
  };

  const handleEducationToggle = (education: string) => {
    setSelectedEducation(prev => 
      prev.includes(education) 
        ? prev.filter(e => e !== education)
        : [...prev, education]
    );
  };

  const handleFamilyValuesToggle = (value: string) => {
    setSelectedFamilyValues(prev => 
      prev.includes(value) 
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  const handleMarriageTimelineToggle = (timeline: string) => {
    setSelectedMarriageTimeline(prev => 
      prev.includes(timeline) 
        ? prev.filter(t => t !== timeline)
        : [...prev, timeline]
    );
  };

  const handleCityToggle = (city: string) => {
    setSelectedCities(prev => 
      prev.includes(city) 
        ? prev.filter(c => c !== city)
        : [...prev, city]
    );
  };

  const handleLanguageToggle = (language: string) => {
    setSelectedLanguages(prev => 
      prev.includes(language) 
        ? prev.filter(l => l !== language)
        : [...prev, language]
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-gray-100">
        <button 
          onClick={() => navigate('/discover')}
          className="p-2 hover:bg-gray-200 rounded-full"
        >
          <X className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Narrow your search</h1>
        <div className="w-10"></div>
      </div>

      {/* Tabs */}
      <div className="px-6 py-4">
        <div className="flex bg-white rounded-full p-1 shadow-sm">
          <button
            onClick={() => setActiveTab('basic')}
            className={`flex-1 py-3 px-6 rounded-full font-medium transition-colors ${
              activeTab === 'basic'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Basic filters
          </button>
          <button
            onClick={() => setActiveTab('advanced')}
            className={`flex-1 py-3 px-6 rounded-full font-medium transition-colors ${
              activeTab === 'advanced'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Advanced filters
          </button>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {activeTab === 'basic' ? (
          <>
            {/* Gender Selection */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Kiminle tanışmak istiyorsunuz?
              </h3>
              <div className="space-y-3">
                {['Kadın', 'Erkek'].map((gender) => (
                  <button
                    key={gender}
                    onClick={() => setSelectedGender(gender)}
                    className={`w-full border-2 rounded-2xl px-6 py-4 flex items-center justify-between transition-colors ${
                      selectedGender === gender
                        ? 'border-black bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-lg text-gray-900">{gender}</span>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedGender === gender
                        ? 'border-black bg-black'
                        : 'border-gray-300'
                    }`}>
                      {selectedGender === gender && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Age Range */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Yaş aralığı nedir?
              </h3>
              <div className="mb-4">
                <p className="text-lg text-gray-700 mb-4">
                  {minAge} ile {maxAge} yaş arası
                </p>
                
                {/* Range Slider */}
                <div className="relative mb-6">
                  <div className="flex space-x-4">
                    <div className="flex-1">
                      <label className="block text-sm text-gray-600 mb-2">Min Yaş</label>
                      <input
                        type="range"
                        min="18"
                        max="60"
                        value={minAge}
                        onChange={(e) => {
                          const value = parseInt(e.target.value);
                          if (value < maxAge) {
                            setMinAge(value);
                          }
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <div className="text-center text-sm text-gray-600 mt-1">{minAge}</div>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm text-gray-600 mb-2">Max Yaş</label>
                      <input
                        type="range"
                        min="18"
                        max="60"
                        value={maxAge}
                        onChange={(e) => {
                          const value = parseInt(e.target.value);
                          if (value > minAge) {
                            setMaxAge(value);
                          }
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <div className="text-center text-sm text-gray-600 mt-1">{maxAge}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Kişi kalmadığında 2 yaş daha genişlet</span>
                <button
                  onClick={() => setExpandAge(!expandAge)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    expandAge ? 'bg-black' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform absolute top-0.5 ${
                    expandAge ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>

            {/* Distance */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Maksimum mesafe
              </h3>
              <div className="mb-4">
                <p className="text-lg text-gray-700 mb-4">
                  {distance} km içinde
                </p>
                
                {/* Distance Slider */}
                <div className="relative mb-4">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={distance}
                    onChange={(e) => setDistance(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>1 km</span>
                    <span>100 km</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Doğrulanmış profiller
                </h3>
                <button className="text-gray-500 underline text-sm">
                  Bu nedir?
                </button>
              </div>
              
              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`w-full border-2 rounded-2xl px-6 py-4 flex items-center justify-between transition-colors ${
                  verifiedOnly
                    ? 'border-gray-900 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-6 h-6 text-gray-600" />
                  <span className="text-lg text-gray-900">Sadece doğrulanmış profiller</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  verifiedOnly ? 'border-gray-900 bg-gray-900' : 'border-gray-300'
                }`}>
                  {verifiedOnly && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Religious Level */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Dini Hassasiyet Seviyesi
              </h3>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    onClick={() => handleReligiousLevelToggle(level)}
                    className={`w-full border-2 rounded-2xl px-6 py-3 flex items-center justify-between transition-colors ${
                      selectedReligiousLevels.includes(level)
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <span className="text-gray-900 font-medium">Seviye {level}</span>
                      <div className="text-sm text-gray-600">
                        {level === 1 && 'Temel dini bilgi'}
                        {level === 2 && 'Düzenli ibadet'}
                        {level === 3 && 'Orta seviye hassasiyet'}
                        {level === 4 && 'Yüksek hassasiyet'}
                        {level === 5 && 'Çok yüksek hassasiyet'}
                      </div>
                    </div>
                    <div className="flex">
                      {Array.from({ length: level }).map((_, i) => (
                        <div key={i} className="w-2 h-2 bg-yellow-400 rounded-full mr-1"></div>
                      ))}
                      <div className={`w-5 h-5 border-2 rounded ml-3 flex items-center justify-center ${
                        selectedReligiousLevels.includes(level) 
                          ? 'border-gray-900 bg-gray-900' 
                          : 'border-gray-300'
                      }`}>
                        {selectedReligiousLevels.includes(level) && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Aile Değerleri */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Aile Değerleri
              </h3>
              <div className="space-y-3">
                {[
                  { value: 'muhafazakar', label: 'Muhafazakar', description: 'Geleneksel dini değerlere bağlı' },
                  { value: 'geleneksel', label: 'Geleneksel', description: 'Türk aile değerlerine bağlı' },
                  { value: 'modern', label: 'Modern', description: 'Çağdaş değerlere açık' }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => handleFamilyValuesToggle(item.value)}
                    className={`w-full border-2 rounded-2xl px-6 py-3 flex items-center justify-between transition-colors ${
                      selectedFamilyValues.includes(item.value)
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <span className="text-gray-900 font-medium">{item.label}</span>
                      <div className="text-sm text-gray-600">{item.description}</div>
                    </div>
                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                      selectedFamilyValues.includes(item.value) 
                        ? 'border-gray-900 bg-gray-900' 
                        : 'border-gray-300'
                    }`}>
                      {selectedFamilyValues.includes(item.value) && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Evlilik Planı */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Evlilik Planı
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
                    onClick={() => handleMarriageTimelineToggle(item.value)}
                    className={`w-full border-2 rounded-2xl px-6 py-3 flex items-center justify-between transition-colors ${
                      selectedMarriageTimeline.includes(item.value)
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div>
                      <span className="text-gray-900 font-medium">{item.label}</span>
                      <div className="text-sm text-gray-600">{item.description}</div>
                    </div>
                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                      selectedMarriageTimeline.includes(item.value) 
                        ? 'border-gray-900 bg-gray-900' 
                        : 'border-gray-300'
                    }`}>
                      {selectedMarriageTimeline.includes(item.value) && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Eğitim Durumu
              </h3>
              <div className="space-y-3">
                {['Lise', 'Ön Lisans', 'Lisans', 'Yüksek Lisans', 'Doktora'].map((edu) => (
                  <button
                    key={edu}
                    onClick={() => handleEducationToggle(edu)}
                    className={`w-full border-2 rounded-2xl px-6 py-3 flex items-center justify-between transition-colors ${
                      selectedEducation.includes(edu)
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-gray-900">{edu}</span>
                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                      selectedEducation.includes(edu) 
                        ? 'border-gray-900 bg-gray-900' 
                        : 'border-gray-300'
                    }`}>
                      {selectedEducation.includes(edu) && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Şehir Tercihi */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Şehir Tercihi
              </h3>
              <div className="space-y-3">
                {[
                  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 
                  'Adana', 'Konya', 'Gaziantep', 'Kayseri', 'Fark Etmez'
                ].map((city) => (
                  <button
                    key={city}
                    onClick={() => handleCityToggle(city)}
                    className={`w-full border-2 rounded-2xl px-6 py-3 flex items-center justify-between transition-colors ${
                      selectedCities.includes(city)
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-gray-900">{city}</span>
                    <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                      selectedCities.includes(city) 
                        ? 'border-gray-900 bg-gray-900' 
                        : 'border-gray-300'
                    }`}>
                      {selectedCities.includes(city) && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="h-20"></div>
    </div>
  );
};

export default Filters;