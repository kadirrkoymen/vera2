import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Briefcase, Heart, X, Star, Shield, Users, Play, Phone, MoreVertical, Share, User, MessageCircle } from 'lucide-react';
import { Home } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  // Mock user data
  const user = {
    id: 1,
    name: "Ayşe",
    age: 26,
    city: "İstanbul",
    profession: "Öğretmen",
    photos: [
      "https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg",
      "https://images.pexels.com/photos/2709388/pexels-photo-2709388.jpeg",
      "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg"
    ],
    religiousLevel: 4,
    familyApproved: true,
    compatibility: 89,
    bio: "Aileme değer veren, dini hassasiyetleri olan, okumayı ve doğa yürüyüşlerini seven biriyim. Mutlu bir yuva kurmak ve güzel bir gelecek inşa etmek istiyorum.",
    interests: ["Okuma", "Doğa", "Yemek Yapma", "Spor", "Müzik"],
    aboutMe: {
      height: "165 cm",
      smoking: "Hiç",
      drinking: "Hayır",
      exercise: "Bazen",
      gender: "Kadın",
      children: "Çocuk istiyorum",
      zodiac: "Aslan"
    },
    lookingFor: ["Ciddi ilişki", "Evlilik", "Değerli aile kurmak", "Ortak değerler"],
    preferences: {
      marriage: "1 yıl içinde",
      children: "İstiyorum",
      family: "Muhafazakar",
      education: "Üniversite",
      religiousPractices: "Düzenli namaz kılıyor, oruç tutuyor"
    },
    familyInfo: {
      fatherProfession: "Mühendis",
      motherProfession: "Ev hanımı",
      siblings: "2 kardeş",
      familyValues: "Geleneksel ve dini değerlere bağlı"
    },
    reference: {
      name: "Fatma Hanım (Ablası)",
      comment: "Çok güvenilir ve aile değerlerine bağlı bir kız kardeşimdir."
    }
  };

  const handlePhotoTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    if (x < width / 2) {
      if (currentPhotoIndex > 0) {
        setCurrentPhotoIndex(currentPhotoIndex - 1);
      }
    } else {
      if (currentPhotoIndex < user.photos.length - 1) {
        setCurrentPhotoIndex(currentPhotoIndex + 1);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">Vera</h1>
        <div className="flex items-center space-x-2">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-full">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-200 rounded-full">
            <MoreVertical className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-6 mb-4">
        <div className="w-full bg-gray-300 rounded-full h-1">
          <div className="bg-gray-600 h-1 rounded-full" style={{ width: '60%' }}></div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="px-4 pb-32 overflow-y-auto">
        {/* Main Photo Card */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-lg mb-4">
          <div className="relative">
            {/* Photo Indicators */}
            <div className="absolute top-4 left-4 right-4 flex space-x-1 z-10">
              {user.photos.map((_, index) => (
                <div
                  key={index}
                  className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                    index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                  }`}
                />
              ))}
            </div>

            <img 
              src={user.photos[currentPhotoIndex]} 
              alt={user.name}
              className="w-full h-96 object-cover cursor-pointer"
              onClick={handlePhotoTap}
            />
            
            {/* New Here Badge */}
            <div className="absolute top-4 left-4">
              <div className="bg-white bg-opacity-90 px-3 py-1 rounded-full backdrop-blur-sm">
                <span className="text-gray-800 text-sm font-medium">Yeni üye</span>
              </div>
            </div>
            
            {/* Share Button */}
            <div className="absolute top-4 right-4">
              <button className="w-10 h-10 bg-black bg-opacity-30 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Share className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6">
              <div className="text-white">
                <h1 className="text-4xl font-bold mb-2">{user.name}, {user.age}</h1>
                <div className="flex items-center space-x-3 mb-2">
                  <Briefcase className="w-4 h-4" />
                  <span className="text-lg">{user.profession}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-4 h-4" />
                  <span className="text-lg">{user.city}</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="absolute bottom-6 right-6">
              <button 
                onClick={() => navigate(`/chat/${user.id}`)}
                className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
              >
                <Heart className="w-7 h-7 text-gray-800" />
              </button>
            </div>
          </div>
        </div>

        {/* Bio Section */}
        <div className="bg-white rounded-3xl p-6 mb-4 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hakkımda</h2>
          <p className="text-gray-700 leading-relaxed mb-4">{user.bio}</p>
          
          {/* Compatibility Badge */}
          <div className="flex items-center space-x-2">
            <div className="bg-green-100 px-3 py-1 rounded-full flex items-center space-x-1">
              <Star className="w-4 h-4 text-green-600" fill="currentColor" />
              <span className="text-green-800 font-medium">%{user.compatibility} uyumlu</span>
            </div>
          </div>
        </div>

        {/* About Me Section */}
        <div className="bg-white rounded-3xl p-6 mb-4 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Hakkımda</h2>
          
          {/* Info Tags Grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">📏</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.height}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">🚭</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.smoking}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">🚫</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.drinking}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">♀️</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.gender}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">👶</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.children}</span>
            </div>
            <div className="bg-gray-100 rounded-2xl px-4 py-3 flex items-center space-x-2">
              <span className="text-2xl">⭐</span>
              <span className="text-gray-800 font-medium">{user.aboutMe.zodiac}</span>
            </div>
          </div>
        </div>

        {/* Interests Section */}
        <div className="bg-white rounded-3xl p-6 mb-4 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">İlgi Alanları</h2>
          <div className="flex flex-wrap gap-3">
            {user.interests.map((interest, index) => (
              <div key={index} className="bg-gray-100 rounded-full px-4 py-2">
                <span className="text-gray-800 font-medium">{interest}</span>
              </div>
            ))}
          </div>
        </div>

        {/* I'm looking for Section */}
        <div className="bg-white rounded-3xl p-6 mb-4 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Arıyorum</h2>
          
          <div className="flex flex-wrap gap-3">
            {user.lookingFor.map((item, index) => (
              <div key={index} className="bg-gray-100 rounded-full px-4 py-2 flex items-center space-x-2">
                <div className="w-4 h-4 bg-gray-600 rounded-full"></div>
                <span className="text-gray-800 font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Photos */}
        {user.photos.length > 1 && (
          <div className="bg-white rounded-3xl p-6 mb-4 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Daha Fazla Fotoğraf</h2>
            <div className="grid grid-cols-2 gap-3">
              {user.photos.slice(1).map((photo, index) => (
                <div key={index} className="aspect-square rounded-2xl overflow-hidden">
                  <img
                    src={photo}
                    alt={`${user.name} - Photo ${index + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Button - Fixed */}
        <div className="fixed bottom-6 right-6 z-10">
          <button className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95">
            <Star className="w-8 h-8 text-gray-800" fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Bottom Navigation - Bumble Style */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom shadow-lg z-50">
        <div className="flex justify-around items-center max-w-md mx-auto">
          <button 
            onClick={() => navigate('/my-profile')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px] bg-gray-50"
          >
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs text-red-600 font-medium">Profil</span>
          </button>
          
          <button 
            onClick={() => navigate('/discover')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px]"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <Home className="w-4 h-4 text-gray-600" />
            </div>
            <span className="text-xs text-gray-600 font-medium">Keşfet</span>
          </button>
          
          <button 
            onClick={() => navigate('/likes')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px]"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4 text-gray-600" />
            </div>
            <span className="text-xs text-gray-600 font-medium">Kişiler</span>
          </button>
          
          <button 
            onClick={() => navigate('/likes')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px]"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-gray-500" />
            </div>
            <span className="text-xs text-gray-600 font-medium">Beğenenler</span>
          </button>
          
          <button 
            onClick={() => navigate('/messages')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px]"
          >
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-gray-600" />
            </div>
            <span className="text-xs text-gray-600 font-medium">Sohbet</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;