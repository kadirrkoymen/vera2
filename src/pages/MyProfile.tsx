import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Plus, X, Edit, Save, Star, Users, Heart, Home, MapPin, Briefcase, Calendar, Baby, Shield, CheckCircle, AlertTriangle, Upload, FileText, Video, Phone, Mail, Settings, Crown, Eye, MessageCircle } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import FaceVerification from '../components/FaceVerification';
import BottomNavigation from '../components/BottomNavigation';
import { ProfileDataManager } from '../utils/profileDataManager';

const MyProfile = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showFaceVerification, setShowFaceVerification] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // Onboarding verilerini yükle
  const [profileData, setProfileData] = useState(() => {
    const onboardingData = ProfileDataManager.collectOnboardingData();
    console.log('📊 Loaded onboarding data:', onboardingData);
    return onboardingData;
  });

  // Form state
  const [formData, setFormData] = useState(() => {
    console.log('🔄 Initializing MyProfile form data...');
    const data = ProfileDataManager.collectOnboardingData();
    console.log('📊 Onboarding data for form:', data);
    
    return {
      name: data.name || '',
      age: data.age?.toString() || '',
      city: data.city || '',
      profession: 'Mühendis', // Default
      bio: 'Aileme değer veren, dini hassasiyetleri olan biriyim.',
      marriagePlan: data.expectations?.marriageTimeline || '1year',
      children: data.expectations?.childrenDesire ? "İstiyorum" : "İstemiyorum",
      familyType: data.familyValues?.familyStructure || 'geleneksel',
      education: 'Lisans',
      religiousLevel: data.religiousValues?.prayerFrequency || 3,
      gender: data.gender || 'erkek',
      height: data.height?.toString() || '',
      email: data.email || '',
      previousMarriage: data.expectations?.marriageHistory === 'hayır' ? 'Hayır' : 'Evet'
    };
  });

  const [photos, setPhotos] = useState<File[]>([]);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);

  // Onboarding fotoğraflarını yükle
  useEffect(() => {
    // Sayfa yüklendiğinde scroll'u en üste al
    window.scrollTo(0, 0);
    
    const loadOnboardingPhotos = () => {
      try {
        const savedPhotos = localStorage.getItem('onboarding_photos');
        if (savedPhotos) {
          const photoData = JSON.parse(savedPhotos);
          const photoUrls = photoData.map((photo: any) => photo.url);
          setUploadedPhotos(photoUrls);
          console.log('📸 Loaded onboarding photos:', photoUrls.length);
        }
      } catch (error) {
        console.warn('Error loading onboarding photos:', error);
      }
    };
    
    loadOnboardingPhotos();
  }, []);

  const handleSave = () => {
    try {
      // Form verilerini localStorage'a kaydet
      localStorage.setItem('profile_form_data', JSON.stringify(formData));
      
      // Profil verilerini güncelle
      const updatedProfile = {
        ...profileData,
        name: formData.name,
        age: parseInt(formData.age),
        city: formData.city,
        profession: formData.profession,
        bio: formData.bio,
        email: formData.email,
        height: parseInt(formData.height) || undefined,
        expectations: {
          ...profileData.expectations,
          marriageTimeline: formData.marriagePlan,
          childrenDesire: formData.children === "İstiyorum",
          marriageHistory: formData.previousMarriage === 'Hayır' ? 'hayır' : 'evet'
        },
        familyValues: {
          ...profileData.familyValues,
          familyStructure: formData.familyType
        },
        religiousValues: {
          ...profileData.religiousValues,
          prayerFrequency: formData.religiousLevel
        }
      };
      
      // Current user profile'ı güncelle
      const supabaseProfile = ProfileDataManager.convertToSupabaseProfile(updatedProfile, 'demo-user');
      localStorage.setItem('current_user_profile', JSON.stringify(supabaseProfile));
      
      setProfileData(updatedProfile);
      setIsEditing(false);
      
      console.log('✅ Profile data saved');
      alert('Profil bilgileriniz kaydedildi!');
    } catch (error) {
      console.error('❌ Profile save error:', error);
      alert('Profil kaydedilemedi. Lütfen tekrar deneyin.');
    }
  };

  const handlePhotoUpload = (files: File[]) => {
    setPhotos(files);
    // Fotoğrafları URL'lere çevir
    const photoUrls = files.map(file => URL.createObjectURL(file));
    setUploadedPhotos(prev => [...prev, ...photoUrls]);
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const profileCompletion = 42; // Mock completion percentage

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Profil</h1>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => navigate('/filters')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative">
              <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {(formData.name || 'K').charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{profileCompletion}%</span>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{formData.name || 'Kullanıcı'}</h2>
              <p className="text-gray-600">Profili Tamamla</p>
              <div className="flex items-center space-x-2 mt-2">
                <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Crown className="w-2 h-2 text-gray-800" />
                </div>
                <span className="text-yellow-600 text-sm font-medium">Premium Üye</span>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profil Tamamlama</span>
              <span className="text-sm font-bold text-green-600">%{profileCompletion}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-2xl p-4 text-center text-white">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Crown className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-1">Ücretsiz Plan</h3>
            <p className="text-xs opacity-75">Evlilik Rehberi</p>
          </div>
          
          <div className="bg-white rounded-2xl p-4 text-center border border-gray-200">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Heart className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-lg mb-1 text-gray-900">Fotoğraf İpuçları</h3>
            <p className="text-xs text-gray-600">Fark edilin</p>
          </div>
          
          <div className="bg-white rounded-2xl p-4 text-center border border-gray-200">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-bold text-lg mb-1 text-gray-900">Süper Beğeni</h3>
            <p className="text-xs text-gray-600">Fark edilin</p>
          </div>
        </div>

        {/* Photos Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Fotoğraflarım</h3>
            <button 
              onClick={() => setActiveSection(activeSection === 'photos' ? null : 'photos')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {activeSection === 'photos' ? 'Kapat' : 'Düzenle'}
            </button>
          </div>
          
          {/* Photo Grid */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {uploadedPhotos.slice(0, 6).map((photo, index) => (
              <div key={index} className="relative aspect-square">
                <img
                  src={photo}
                  alt={`Fotoğraf ${index + 1}`}
                  className="w-full h-full object-cover rounded-xl"
                />
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                    Ana
                  </div>
                )}
                {activeSection === 'photos' && (
                  <button
                    onClick={() => removePhoto(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            
            {/* Add Photo Button */}
            {uploadedPhotos.length < 6 && activeSection === 'photos' && (
              <div className="aspect-square border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center hover:border-gray-400 hover:bg-gray-50 transition-all cursor-pointer">
                <div className="text-center">
                  <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Fotoğraf Ekle</p>
                </div>
              </div>
            )}
          </div>
          
          {activeSection === 'photos' && (
            <FileUpload
              type="photo"
              accept="image/*"
              maxSize={5}
              multiple={true}
              onFileSelect={handlePhotoUpload}
              existingFiles={photos}
              label=""
              description="JPG, PNG - Max: 5MB"
            />
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Temel Bilgiler</h3>
            <button 
              onClick={() => {
                if (isEditing) {
                  handleSave();
                } else {
                  setIsEditing(true);
                }
              }}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              {isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
              <span>{isEditing ? 'Kaydet' : 'Düzenle'}</span>
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">İsim</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-900 font-medium">{formData.name || 'Belirtilmemiş'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Yaş</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-900 font-medium">{formData.age || 'Belirtilmemiş'}</p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Şehir</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-900 font-medium">{formData.city || 'Belirtilmemiş'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Boy (cm)</label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-gray-900 font-medium">{formData.height ? `${formData.height} cm` : 'Belirtilmemiş'}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
              {isEditing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{formData.email || 'E-posta eklenmemiş'}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meslek</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.profession}
                  onChange={(e) => setFormData(prev => ({ ...prev, profession: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{formData.profession}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hakkımda</label>
              {isEditing ? (
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                />
              ) : (
                <p className="text-gray-900">{formData.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* Dini Değerler */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Star className="w-5 h-5 text-green-600" />
              <span>Dini Değerler</span>
            </h3>
            <button 
              onClick={() => setActiveSection(activeSection === 'religious' ? null : 'religious')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {activeSection === 'religious' ? 'Kapat' : 'Düzenle'}
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Namaz Sıklığı: {formData.religiousLevel}/5
              </label>
              {activeSection === 'religious' ? (
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.religiousLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, religiousLevel: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              ) : (
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < formData.religiousLevel ? 'text-yellow-400' : 'text-gray-300'}`}
                      fill="currentColor"
                    />
                  ))}
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Oruç Tutma: {profileData.religiousValues?.fastingCommitment || 3}/5
              </label>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full mr-1 ${
                      i < (profileData.religiousValues?.fastingCommitment || 3) ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Helal Gıda</label>
              <p className="text-gray-900 font-medium">
                {profileData.religiousValues?.halalFood ? 'Evet, sadece helal' : 'Esnek yaklaşım'}
              </p>
            </div>
          </div>
        </div>

        {/* Aile Değerleri */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Aile Değerleri</span>
            </h3>
            <button 
              onClick={() => setActiveSection(activeSection === 'family' ? null : 'family')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {activeSection === 'family' ? 'Kapat' : 'Düzenle'}
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Aile Yapısı</label>
              {activeSection === 'family' ? (
                <select
                  value={formData.familyType}
                  onChange={(e) => setFormData(prev => ({ ...prev, familyType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="muhafazakar">Muhafazakar</option>
                  <option value="geleneksel">Geleneksel</option>
                  <option value="modern">Modern</option>
                </select>
              ) : (
                <p className="text-gray-900 font-medium capitalize">{formData.familyType}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Baba Mesleği</label>
              <p className="text-gray-900 font-medium">
                {profileData.familyValues?.fatherProfession || 'Belirtilmemiş'}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Anne Durumu</label>
              <p className="text-gray-900 font-medium">
                {profileData.familyValues?.motherStatus || 'Belirtilmemiş'}
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kardeş Sayısı</label>
              <p className="text-gray-900 font-medium">
                {profileData.familyValues?.siblingsCount || 0} kardeş
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Aile Onayı</label>
              <p className="text-gray-900 font-medium">
                {profileData.familyValues?.marriageApproval ? 'Evet, ailem destekliyor' : 'Henüz konuşmadık'}
              </p>
            </div>
          </div>
        </div>

        {/* Evlilik Beklentileri */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-pink-600" />
              <span>Evlilik Beklentileri</span>
            </h3>
            <button 
              onClick={() => setActiveSection(activeSection === 'expectations' ? null : 'expectations')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {activeSection === 'expectations' ? 'Kapat' : 'Düzenle'}
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Evlilik Planı</label>
              {activeSection === 'expectations' ? (
                <select
                  value={formData.marriagePlan}
                  onChange={(e) => setFormData(prev => ({ ...prev, marriagePlan: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="6months">6 Ay İçinde</option>
                  <option value="1year">1 Yıl İçinde</option>
                  <option value="2years">2 Yıl İçinde</option>
                  <option value="uncertain">Henüz Emin Değilim</option>
                </select>
              ) : (
                <p className="text-gray-900 font-medium">
                  {formData.marriagePlan === '6months' && '6 Ay İçinde'}
                  {formData.marriagePlan === '1year' && '1 Yıl İçinde'}
                  {formData.marriagePlan === '2years' && '2 Yıl İçinde'}
                  {formData.marriagePlan === 'uncertain' && 'Henüz Emin Değilim'}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Çocuk İsteği</label>
              {activeSection === 'expectations' ? (
                <select
                  value={formData.children}
                  onChange={(e) => setFormData(prev => ({ ...prev, children: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="İstiyorum">İstiyorum</option>
                  <option value="İstemiyorum">İstemiyorum</option>
                  <option value="Kararsızım">Kararsızım</option>
                </select>
              ) : (
                <p className="text-gray-900 font-medium">{formData.children}</p>
              )}
            </div>
            
            {formData.children === "İstiyorum" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Çocuk Sayısı</label>
                <p className="text-gray-900 font-medium">
                  {profileData.expectations?.childrenCount || 2} çocuk
                </p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Yaşam Düzeni</label>
              <p className="text-gray-900 font-medium">
                {profileData.expectations?.livingArrangement === 'separate' && 'Ayrı ev'}
                {profileData.expectations?.livingArrangement === 'withFamily' && 'Aile ile birlikte'}
                {profileData.expectations?.livingArrangement === 'flexible' && 'Esnek'}
                {!profileData.expectations?.livingArrangement && 'Belirtilmemiş'}
              </p>
            </div>
          </div>
        </div>

        {/* İlgi Alanları */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">İlgi Alanları</h3>
            <button 
              onClick={() => navigate('/onboarding-interests')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Düzenle
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {profileData.interests && profileData.interests.length > 0 ? (
              profileData.interests.map((interest, index) => (
                <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {interest}
                </div>
              ))
            ) : (
              <p className="text-gray-500 italic">Henüz ilgi alanı seçilmemiş</p>
            )}
          </div>
        </div>

        {/* Verification Status */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span>Doğrulama Durumu</span>
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-800">Telefon Doğrulandı</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="font-medium text-yellow-800">Yüz Doğrulama</span>
              </div>
              <button 
                onClick={() => setShowFaceVerification(true)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Başlat
              </button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-gray-600" />
                <span className="font-medium text-gray-800">Kimlik Doğrulama</span>
              </div>
              <button className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Yükle
              </button>
            </div>
          </div>
        </div>

        {/* Bottom spacing for navigation */}
        <div className="h-20"></div>
      </div>

      {/* Face Verification Modal */}
      <FaceVerification
        isOpen={showFaceVerification}
        onClose={() => setShowFaceVerification(false)}
        onSuccess={(data) => {
          console.log('Face verification successful:', data);
          setShowFaceVerification(false);
          alert('Yüz doğrulama başarılı! Mavi rozet kazandınız.');
        }}
        userProfile={profileData}
      />

      <BottomNavigation />
    </div>
  );
};

export default MyProfile;