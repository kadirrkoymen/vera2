import React, { useState, useEffect } from 'react';
import { Heart, X, Star, MapPin, Briefcase, Shield, Filter, Settings, Share, MoreHorizontal, User, MessageCircle, Users, Info, Camera, Play } from 'lucide-react';
import { Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import VeraLogo from '../components/VeraLogo';
import BoltOptimizedImage from '../components/BoltOptimizedImage';
import FeatureRestrictionModal from '../components/FeatureRestrictionModal';
import SingleMatchModal from '../components/SingleMatchModal';
import { ProfileCompletionChecker, mockUserProfile } from '../utils/profileCompletion';
import { useMemoryCache } from '../hooks/useMemoryCache';
import { MatchingSystem } from '../utils/matchingSystem';

// Onboarding fotoğraflarını yükle
const loadOnboardingPhotos = (): string[] => {
  try {
    const savedPhotos = localStorage.getItem('onboarding_photos');
    if (savedPhotos) {
      const photoData = JSON.parse(savedPhotos);
      return photoData.map((photo: any) => photo.url);
    }
  } catch (error) {
    console.warn('Error loading onboarding photos:', error);
  }
  
  // Fallback fotoğraflar
  return [
    "https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg",
    "https://images.pexels.com/photos/2709388/pexels-photo-2709388.jpeg",
    "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg"
  ];
};

interface User {
  id: number;
  name: string;
  age: number;
  city: string;
  profession: string;
  photos: string[];
  religiousLevel: number;
  familyApproved: boolean;
  compatibility: number;
  bio: string;
  interests: string[];
  education: string;
  height: string;
  isNew: boolean;
  isOnline: boolean;
  distance: string;
  religiousValues: {
    prayerFrequency: number;
    fastingCommitment: number;
    halalFood: boolean;
    alcoholTolerance: number;
    hajjUmrah: string;
    mosqueAttendance: number;
  };
  familyValues: {
    familyStructure: string;
    fatherProfession: string;
    motherStatus: string;
    siblingsCount: number;
    familyIncome: string;
    marriageApproval: boolean;
  };
  expectations: {
    marriageTimeline: string;
    childrenDesire: boolean;
    childrenCount: number;
    livingArrangement: string;
    workingSpouse: boolean;
    locationFlexibility: boolean;
  };
  preferences: {
    ageRange: { min: number; max: number };
    education: string[];
    professions: string[];
    cities: string[];
  };
  aboutMe: {
    height: string;
    smoking: string;
    drinking: string;
    exercise: string;
    gender: string;
    children: string;
    zodiac: string;
  };
  lookingFor: string[];
}

const mockUsers: User[] = [
  {
    id: 1,
    name: "Ayşe",
    age: 26,
    city: "İstanbul",
    profession: "Öğretmen",
    photos: loadOnboardingPhotos(),
    religiousLevel: 4,
    familyApproved: true,
    compatibility: 89,
    bio: "Aileme değer veren, dini hassasiyetleri olan, okumayı ve doğa yürüyüşlerini seven biriyim. Mutlu bir yuva kurmak ve güzel bir gelecek inşa etmek istiyorum.",
    interests: ["Okuma", "Doğa", "Yemek Yapma", "Spor", "Müzik"],
    education: "Üniversite",
    height: "165 cm",
    isNew: true,
    isOnline: true,
    distance: "2 km",
    religiousValues: {
      prayerFrequency: 5,
      fastingCommitment: 5,
      halalFood: true,
      alcoholTolerance: 0,
      hajjUmrah: "umre",
      mosqueAttendance: 4
    },
    familyValues: {
      familyStructure: "muhafazakar",
      fatherProfession: "Mühendis",
      motherStatus: "Ev hanımı",
      siblingsCount: 2,
      familyIncome: "orta-üst",
      marriageApproval: true
    },
    expectations: {
      marriageTimeline: "1year",
      childrenDesire: true,
      childrenCount: 2,
      livingArrangement: "separate",
      workingSpouse: true,
      locationFlexibility: false
    },
    preferences: {
      ageRange: { min: 25, max: 32 },
      education: ["lisans", "yükseklisans"],
      professions: ["mühendis", "doktor", "öğretmen"],
      cities: ["İstanbul", "Ankara"]
    },
    aboutMe: {
      height: "165 cm",
      smoking: "Hiç",
      drinking: "Hayır",
      exercise: "Bazen",
      gender: "Kadın",
      children: "Çocuk istiyorum",
      zodiac: "Aslan"
    },
    lookingFor: ["Ciddi ilişki", "Evlilik", "Değerli aile kurmak", "Ortak değerler"]
  },
  {
    id: 2,
    name: "Fatma",
    age: 24,
    city: "Ankara",
    profession: "Hemşire",
    photos: loadOnboardingPhotos(),
    religiousLevel: 5,
    familyApproved: true,
    compatibility: 94,
    bio: "İnsanlara yardım etmeyi seven, aile değerlerine bağlı, mutlu bir yuva kurmak isteyen...",
    interests: ["Spor", "Müzik", "Seyahat", "Yemek", "Kitap"],
    education: "Üniversite",
    height: "160 cm",
    isNew: false,
    isOnline: false,
    distance: "5 km",
    religiousValues: {
      prayerFrequency: 5,
      fastingCommitment: 5,
      halalFood: true,
      alcoholTolerance: 0,
      hajjUmrah: "hac",
      mosqueAttendance: 5
    },
    familyValues: {
      familyStructure: "geleneksel",
      fatherProfession: "Doktor",
      motherStatus: "Öğretmen",
      siblingsCount: 1,
      familyIncome: "yüksek",
      marriageApproval: true
    },
    expectations: {
      marriageTimeline: "6months",
      childrenDesire: true,
      childrenCount: 3,
      livingArrangement: "withFamily",
      workingSpouse: false,
      locationFlexibility: true
    },
    preferences: {
      ageRange: { min: 26, max: 35 },
      education: ["lisans", "yükseklisans", "doktora"],
      professions: ["doktor", "mühendis", "memur"],
      cities: ["Ankara", "İstanbul", "İzmir"]
    },
    aboutMe: {
      height: "160 cm",
      smoking: "Hiç",
      drinking: "Hayır",
      exercise: "Düzenli",
      gender: "Kadın",
      children: "Çocuk istiyorum",
      zodiac: "Balık"
    },
    lookingFor: ["Ciddi ilişki", "Evlilik", "Aile kurmak"]
  }
];

const Discover = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showTooltip, setShowTooltip] = useState(true);
  const [likedUsers, setLikedUsers] = useState<number[]>([]);
  const [passedUsers, setPassedUsers] = useState<number[]>([]);
  const [showRestrictionModal, setShowRestrictionModal] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasActiveMatch, setHasActiveMatch] = useState(true);
  const [activeMatchName, setActiveMatchName] = useState("Ayşe");
  const [showSingleMatchModal, setShowSingleMatchModal] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [activeMatchInfo, setActiveMatchInfo] = useState<any>(null);
  const [showUserActions, setShowUserActions] = useState(false);
  const navigate = useNavigate();

  // Memory cache for performance
  const { setCache, getCache } = useMemoryCache();

  // Profil tamamlama durumunu kontrol et
  const restrictions = ProfileCompletionChecker.getFeatureRestrictions(mockUserProfile);

  // Aktif eşleşme kontrolü
  useEffect(() => {
    // Sayfa yüklendiğinde scroll'u en üste al
    window.scrollTo(0, 0);
    
    const checkActiveMatch = () => {
      const currentUserId = '1'; // Demo user ID
      
      // MatchingSystem'den aktif eşleşme kontrolü
      const activeMatch = MatchingSystem.getActiveMatch(currentUserId);
      const hasMatch = !!activeMatch;
      
      console.log('🔍 Active match check:', { hasMatch, activeMatch });
      
      setHasActiveMatch(hasMatch);
      setActiveMatchInfo(activeMatch);
      
      if (activeMatch) {
        setActiveMatchName(activeMatch.matchedUserName || 'Eşleşen Kişi');
      }
    };
    
    checkActiveMatch();
    
    // Storage değişikliklerini dinle
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'demo_active_match' || e.key === 'demo_active_matches') {
        console.log('📦 Storage changed, rechecking matches');
        checkActiveMatch();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Demo için başlangıçta aktif eşleşme durumunu false yap
  useEffect(() => {
    const initializeDemo = () => {
      // Demo başlangıcında aktif eşleşme olmasın
      setHasActiveMatch(false);
      setActiveMatchInfo(null);
      
      // localStorage'dan da temizle
      localStorage.removeItem('demo_active_matches');
      localStorage.removeItem('demo_active_match');
      localStorage.removeItem('demo_match_data');
      
      // MatchingSystem'i de temizle
      MatchingSystem.clearAllData();
      
      console.log('🧹 Demo initialized - no active matches');
    };
    
    // Sadece ilk yüklemede çalıştır
    const hasInitialized = sessionStorage.getItem('demo_initialized');
    if (!hasInitialized) {
      initializeDemo();
      sessionStorage.setItem('demo_initialized', 'true');
    }
  }, []);

  const currentUser = mockUsers[currentIndex];

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Touch/Mouse event handlers for swipe
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    setIsDragging(true);
    setDragStart({ x: clientX, y: clientY });
    setDragOffset({ x: 0, y: 0 });
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const deltaX = clientX - dragStart.x;
    const deltaY = clientY - dragStart.y;
    
    setDragOffset({ x: deltaX, y: deltaY });
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    
    const threshold = 100;
    const { x, y } = dragOffset;
    
    // Sadece yeterli hareket varsa swipe olarak algıla
    if (Math.abs(x) > threshold || Math.abs(y) > threshold) {
      if (Math.abs(x) > Math.abs(y)) {
        // Yatay hareket
        if (x > 0) {
          handleLike();
        } else {
          handlePass();
        }
      } else if (y < -threshold) {
        // Yukarı hareket - Super like
        handleSuperLike();
      }
    } else {
      // Küçük hareket - profil detayına git
      handleProfileView();
    }
    
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleProfileView = () => {
    // Profil görüntüleme her zaman serbest olmalı
    console.log('👁️ Viewing profile:', currentUser.id);
    navigate(`/profile/${currentUser.id}`);
  };

  const handleLike = () => {
    const currentUserId = '1';
    const canLike = MatchingSystem.canCreateNewLike(currentUserId);
    
    if (!canLike.canLike) {
      console.log('🚫 Like blocked - active match exists');
      setShowSingleMatchModal(true);
      return;
    }

    if (currentUser && !isAnimating) {
      if (!restrictions.canDiscover) {
        setShowRestrictionModal(true);
        return;
      }
      
      setIsAnimating(true);
      setLikedUsers(prev => [...prev, currentUser.id]);
      
      // Karşılıklı beğeni kontrolü ve eşleşme oluşturma
      const result = MatchingSystem.checkMutualLikeAndCreateMatch(
        currentUserId,
        currentUser.id.toString(),
        currentUser.name,
        currentUser.compatibility
      );
      
      if (result.isMatch && result.match) {
        console.log('🎉 Mutual like! Match created:', result.match);
        
        setHasActiveMatch(true);
        setActiveMatchName(currentUser.name);
        setActiveMatchInfo(result.match);
        
        // Eşleşme bildirimi
        setTimeout(() => {
          alert(`🎉 ${currentUser.name} ile karşılıklı beğeni! Artık mesajlaşabilirsiniz.`);
        }, 1000);
      } else if (result.pendingLike) {
        console.log('💙 Pending like created:', result.pendingLike);
        
        // Bekleyen beğeni bildirimi
        setTimeout(() => {
          alert(`💙 ${currentUser.name} kişisine beğeni gönderildi. Karşılık bekleniyor...`);
        }, 500);
      }
      
      setTimeout(() => {
        nextUser();
        setIsAnimating(false);
      }, 300);
    }
  };

  const handlePass = () => {
    // Pass işlemi her zaman serbest olmalı
    if (currentUser && !isAnimating) {
      if (!restrictions.canDiscover) {
        setShowRestrictionModal(true);
        return;
      }
      
      setIsAnimating(true);
      setPassedUsers(prev => [...prev, currentUser.id]);
      
      setTimeout(() => {
        nextUser();
        setIsAnimating(false);
      }, 300);
    }
  };

  const handleSuperLike = () => {
    const currentUserId = '1';
    const canLike = MatchingSystem.canCreateNewLike(currentUserId);
    
    if (!canLike.canLike) {
      setShowSingleMatchModal(true);
      return;
    }

    if (currentUser && !isAnimating) {
      if (!restrictions.canDiscover) {
        setShowRestrictionModal(true);
        return;
      }
      
      setIsAnimating(true);
      setLikedUsers(prev => [...prev, currentUser.id]);
      
      // Süper beğeni ile karşılıklı beğeni kontrolü (daha yüksek şans)
      const result = MatchingSystem.checkMutualLikeAndCreateMatch(
        currentUserId,
        currentUser.id.toString(),
        currentUser.name,
        currentUser.compatibility
      );
      
      if (result.isMatch && result.match) {
        console.log('⭐ Super like match created:', result.match);
        
        setHasActiveMatch(true);
        setActiveMatchName(currentUser.name);
        setActiveMatchInfo(result.match);
        
        setTimeout(() => {
          alert(`⭐ Süper beğeni ile ${currentUser.name} ile eşleştiniz!`);
        }, 1000);
      } else if (result.pendingLike) {
        console.log('⭐ Super like pending:', result.pendingLike);
        
        setTimeout(() => {
          alert(`⭐ ${currentUser.name} kişisine süper beğeni gönderildi!`);
        }, 500);
      }
      
      setTimeout(() => {
        nextUser();
        setIsAnimating(false);
      }, 300);
    }
  };

  const nextUser = () => {
    setCurrentPhotoIndex(0);
    setScrollY(0);
    if (currentIndex < mockUsers.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handlePhotoTap = (e: React.MouseEvent) => {
    if (isDragging) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    if (x < width / 2) {
      if (currentPhotoIndex > 0) {
        setCurrentPhotoIndex(currentPhotoIndex - 1);
      }
    } else {
      if (currentPhotoIndex < currentUser.photos.length - 1) {
        setCurrentPhotoIndex(currentPhotoIndex + 1);
      }
    }
  };

  const handleScroll = (e: React.UIEvent) => {
    setScrollY(e.currentTarget.scrollTop);
  };

  if (!currentUser) return null;

  const cardTransform = isDragging ? {
    transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.1}deg)`,
    opacity: 1 - Math.abs(dragOffset.x) / 300
  } : {};

  return (
    <div className="min-h-screen bg-gray-100 safe-area-top">
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between bg-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">Vera</h1>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => navigate('/filters')}
            className="p-2 hover:bg-gray-200 rounded-full"
          >
            <Filter className="w-6 h-6 text-gray-600" />
          </button>
          <button 
            onClick={() => navigate('/settings')}
            className="p-2 hover:bg-gray-200 rounded-full"
          >
            <Settings className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-6 mb-4">
        <div className="w-full bg-gray-300 rounded-full h-1">
          <div className="bg-gray-600 h-1 rounded-full" style={{ width: '60%' }}></div>
        </div>
      </div>

      {/* Aktif Eşleşme Uyarısı */}
      {hasActiveMatch && (
        <div className="absolute top-20 left-4 right-4 bg-orange-500 text-white px-4 py-2 rounded-lg shadow-lg z-20 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4" fill="currentColor" />
              <span className="text-sm font-medium">
                {activeMatchName} ile aktif eşleşmeniz var - Yeni beğeni yapılamaz
              </span>
            </div>
            <button 
              onClick={() => navigate('/messages')}
              className="text-xs underline hover:no-underline"
            >
              Git →
            </button>
          </div>
        </div>
      )}

      <div className="px-4 pb-32">
        {/* Main Card */}
        <div className="relative h-full max-h-[600px]">
          <div 
            className={`profile-card h-full transition-transform duration-300 ${
              isAnimating ? 'scale-95 opacity-80' : 'scale-100 opacity-100'
            }`}
            style={cardTransform}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleTouchStart}
            onMouseMove={handleTouchMove}
            onMouseUp={handleTouchEnd}
          >
            {/* Scrollable Content */}
            <div 
              className="h-full overflow-y-auto"
              onScroll={handleScroll}
            >
              {/* Main Photo Section */}
              <div className="relative h-96" onClick={handlePhotoTap}>
                <BoltOptimizedImage
                  src={currentUser.photos[currentPhotoIndex]} 
                  alt={currentUser.name}
                  className="w-full h-full transition-opacity duration-300"
                  priority={true}
                />
                
                {/* Photo Indicators */}
                <div className="absolute top-4 left-4 right-4 flex space-x-1">
                  {currentUser.photos.map((_, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                        index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                      }`}
                    />
                  ))}
                </div>

                {/* Top Badges */}
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                  <div className="flex flex-col space-y-2">
                    {currentUser.isNew && (
                      <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                        Yeni Üye
                      </div>
                    )}
                    {currentUser.isOnline && (
                      <div className="bg-white bg-opacity-90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-800 shadow-lg flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Aktif</span>
                      </div>
                    )}
                    {currentUser.familyApproved && (
                      <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg flex items-center space-x-1">
                        <Shield className="w-3 h-3" />
                        <span>Doğrulanmış</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowInfo(!showInfo);
                      }}
                      className="w-10 h-10 bg-black bg-opacity-30 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Info className="w-5 h-5 text-white" />
                    </button>
                    <button 
                      onClick={(e) => e.stopPropagation()}
                      className="w-10 h-10 bg-black bg-opacity-30 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Share className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>

                {/* Bottom Info Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6">
                  <div className="text-white">
                    <h1 className="text-4xl font-bold mb-2">{currentUser.name}, {currentUser.age}</h1>
                    <div className="flex items-center space-x-3 mb-2">
                      <Briefcase className="w-4 h-4" />
                      <span className="text-lg">{currentUser.profession}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-4 h-4" />
                      <span className="text-lg">{currentUser.distance}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center justify-center space-x-6">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePass();
                      }}
                      className="w-14 h-14 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
                    >
                      <X className="w-7 h-7 text-white" />
                    </button>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSuperLike();
                      }}
                      className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
                    >
                      <Star className="w-5 h-5 text-gray-800" fill="currentColor" />
                    </button>
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLike();
                      }}
                      className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
                    >
                      <Heart className="w-7 h-7 text-white" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bio Section */}
              <div className="bg-white p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Hakkımda</h2>
                <p className="text-gray-700 leading-relaxed mb-6">{currentUser.bio}</p>
                
                {/* Compatibility Badge */}
                <div className="flex items-center space-x-2 mb-4">
                  <div className="bg-green-100 px-3 py-1 rounded-full flex items-center space-x-1">
                    <Star className="w-4 h-4 text-green-600" fill="currentColor" />
                    <span className="text-green-800 font-medium">%{currentUser.compatibility} uyumlu</span>
                  </div>
                </div>
              </div>

              {/* Dini Değerler */}
              <div className="bg-white p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">🕌 Dini Değerler</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">🤲</span>
                      <span className="font-medium text-gray-800">Namaz</span>
                    </div>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < currentUser.religiousValues.prayerFrequency ? 'text-yellow-400' : 'text-gray-300'}`}
                          fill="currentColor"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {currentUser.religiousValues.prayerFrequency === 5 ? 'Her vakit' :
                       currentUser.religiousValues.prayerFrequency === 4 ? 'Düzenli' :
                       currentUser.religiousValues.prayerFrequency === 3 ? 'Çoğunlukla' :
                       currentUser.religiousValues.prayerFrequency === 2 ? 'Bazen' : 'Nadiren'}
                    </p>
                  </div>
                  
                  <div className="bg-blue-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">🌙</span>
                      <span className="font-medium text-gray-800">Oruç</span>
                    </div>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 rounded-full mr-1 ${
                            i < currentUser.religiousValues.fastingCommitment ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {currentUser.religiousValues.fastingCommitment === 5 ? 'Çok düzenli' :
                       currentUser.religiousValues.fastingCommitment === 4 ? 'Sık sık' :
                       currentUser.religiousValues.fastingCommitment === 3 ? 'Düzenli' :
                       currentUser.religiousValues.fastingCommitment === 2 ? 'Ramazan' : 'Nadiren'}
                    </p>
                  </div>
                  
                  <div className="bg-purple-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">🥗</span>
                      <span className="font-medium text-gray-800">Helal Gıda</span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {currentUser.religiousValues.halalFood ? 'Evet, sadece helal' : 'Esnek yaklaşım'}
                    </p>
                  </div>
                  
                  <div className="bg-yellow-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">🕋</span>
                      <span className="font-medium text-gray-800">Hac/Umre</span>
                    </div>
                    <p className="text-sm text-gray-700 capitalize">
                      {currentUser.religiousValues.hajjUmrah === 'hayır' ? 'Henüz gitmedim' :
                       currentUser.religiousValues.hajjUmrah === 'umre' ? 'Umre yaptım' :
                       currentUser.religiousValues.hajjUmrah === 'hac' ? 'Hac yaptım' :
                       'Hac ve Umre yaptım'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Aile Değerleri */}
              <div className="bg-white p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">👨‍👩‍👧‍👦 Aile Değerleri</h2>
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800">Aile Yapısı</span>
                      <span className="text-sm text-blue-600 font-medium capitalize">
                        {currentUser.familyValues.familyStructure}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">
                      {currentUser.familyValues.familyStructure === 'muhafazakar' ? 'Geleneksel dini değerlere bağlı' :
                       currentUser.familyValues.familyStructure === 'geleneksel' ? 'Türk aile değerlerine bağlı' :
                       'Çağdaş değerlere açık'}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Baba Mesleği</p>
                      <p className="font-medium text-gray-800">{currentUser.familyValues.fatherProfession}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Anne Durumu</p>
                      <p className="font-medium text-gray-800">{currentUser.familyValues.motherStatus}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Kardeş Sayısı</p>
                      <p className="font-medium text-gray-800">{currentUser.familyValues.siblingsCount} kardeş</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-600 mb-1">Aile Geliri</p>
                      <p className="font-medium text-gray-800 capitalize">{currentUser.familyValues.familyIncome}</p>
                    </div>
                  </div>
                  
                  <div className="bg-green-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">💚</span>
                      <div>
                        <p className="font-medium text-gray-800">Aile Onayı</p>
                        <p className="text-sm text-green-700">
                          {currentUser.familyValues.marriageApproval ? 'Evet, ailem destekliyor' : 'Henüz konuşmadık'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Evlilik Beklentileri */}
              <div className="bg-white p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">💍 Evlilik Beklentileri</h2>
                <div className="space-y-4">
                  <div className="bg-pink-50 rounded-xl p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">📅</span>
                      <span className="font-medium text-gray-800">Evlilik Planı</span>
                    </div>
                    <p className="text-sm text-pink-700">
                      {currentUser.expectations.marriageTimeline === '6months' ? '6 ay içinde' :
                       currentUser.expectations.marriageTimeline === '1year' ? '1 yıl içinde' :
                       currentUser.expectations.marriageTimeline === '2years' ? '2 yıl içinde' :
                       'Henüz emin değil'}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-lg">👶</span>
                        <span className="text-xs text-gray-600">Çocuk İsteği</span>
                      </div>
                      <p className="font-medium text-gray-800">
                        {currentUser.expectations.childrenDesire ? `${currentUser.expectations.childrenCount} çocuk istiyor` : 'Çocuk istemiyor'}
                      </p>
                    </div>
                    
                    <div className="bg-purple-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-lg">🏠</span>
                        <span className="text-xs text-gray-600">Yaşam Düzeni</span>
                      </div>
                      <p className="font-medium text-gray-800">
                        {currentUser.expectations.livingArrangement === 'separate' ? 'Ayrı ev' :
                         currentUser.expectations.livingArrangement === 'withFamily' ? 'Aile ile birlikte' :
                         'Esnek'}
                      </p>
                    </div>
                    
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-lg">💼</span>
                        <span className="text-xs text-gray-600">Çalışan Eş</span>
                      </div>
                      <p className="font-medium text-gray-800">
                        {currentUser.expectations.workingSpouse ? 'Çalışmasını destekler' : 'Ev hanımı tercih eder'}
                      </p>
                    </div>
                    
                    <div className="bg-orange-50 rounded-lg p-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-lg">📍</span>
                        <span className="text-xs text-gray-600">Şehir Değişikliği</span>
                      </div>
                      <p className="font-medium text-gray-800">
                        {currentUser.expectations.locationFlexibility ? 'Taşınabilir' : 'Burada kalmak istiyor'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>


              {/* Interests Section */}
              <div className="bg-white p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">İlgi Alanları</h2>
                <div className="flex flex-wrap gap-3">
                  {currentUser.interests.map((interest, index) => (
                    <div key={index} className="bg-gray-100 rounded-full px-4 py-2">
                      <span className="text-gray-800 font-medium">{interest}</span>
                    </div>
                  ))}
                </div>
              </div>


              {/* Additional Photos */}
              {currentUser.photos.length > 1 && (
                <div className="bg-white p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Daha Fazla Fotoğraf</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {currentUser.photos.slice(1).map((photo, index) => (
                      <div key={index} className="aspect-square rounded-2xl overflow-hidden">
                        <BoltOptimizedImage
                          src={photo}
                          alt={`${currentUser.name} - Photo ${index + 2}`}
                          className="w-full h-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Spacing */}
              <div className="h-32"></div>
            </div>

            {/* Swipe Indicators */}
            {isDragging && (
              <>
                {dragOffset.x > 50 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-6 py-3 rounded-full font-bold text-lg rotate-12 z-50">
                    BEĞENDİM
                  </div>
                )}
                {dragOffset.x < -50 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white px-6 py-3 rounded-full font-bold text-lg -rotate-12 z-50">
                    BEĞENMEDİM
                  </div>
                )}
                {dragOffset.y < -50 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white px-6 py-3 rounded-full font-bold text-lg z-50">
                    SÜPER BEĞENİ
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom shadow-lg z-50">
        <div className="flex justify-around items-center max-w-md mx-auto">
          <button 
            onClick={() => navigate('/my-profile')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px]"
          >
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs text-red-600 font-medium">Profil</span>
          </button>
          
          <button 
            onClick={() => navigate('/discover')}
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px] bg-gray-50"
          >
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs text-yellow-600 font-medium">Keşfet</span>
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

      {/* Kısıtlama Modal */}
      <FeatureRestrictionModal
        isOpen={showRestrictionModal}
        onClose={() => setShowRestrictionModal(false)}
        feature="discover"
        profile={mockUserProfile}
      />
      
      {/* Tek Eşleşme Modal */}
      <SingleMatchModal
        isOpen={showSingleMatchModal}
        onClose={() => setShowSingleMatchModal(false)}
        activeMatchName={activeMatchInfo?.matchedUserName || activeMatchName}
        activeMatchId={activeMatchInfo?.id || "1"}
        compatibility={activeMatchInfo?.compatibility || 89}
        onCompleteMatch={(matchId) => {
          const success = MatchingSystem.completeMatch(matchId, 'user_cancelled');
          if (success) {
            setHasActiveMatch(false);
            setActiveMatchInfo(null);
            setShowSingleMatchModal(false);
            alert('✅ Eşleşme tamamlandı! Artık yeni kişileri beğenebilirsiniz.');
          }
        }}
      />
    </div>
  );
};

export default Discover;