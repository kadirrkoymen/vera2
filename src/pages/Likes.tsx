import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Heart, X, Star, MapPin, Briefcase, Shield, MessageCircle, Eye, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import BottomNavigation from '../components/BottomNavigation';
import ProfileCompletionBanner from '../components/ProfileCompletionBanner';
import FeatureRestrictionModal from '../components/FeatureRestrictionModal';
import { ProfileCompletionChecker, mockUserProfile } from '../utils/profileCompletion';

interface LikedUser {
  id: number;
  name: string;
  age: number;
  city: string;
  profession: string;
  photo: string;
  religiousLevel: number;
  familyApproved: boolean;
  compatibility: number;
  bio: string;
  isMatch: boolean;
  likedAt: string;
}

const mockLikedUsers: LikedUser[] = [
  {
    id: 1,
    name: "Ayşe",
    age: 26,
    city: "İstanbul",
    profession: "Öğretmen",
    photo: "https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg",
    religiousLevel: 4,
    familyApproved: true,
    compatibility: 89,
    bio: "Aileme değer veren, dini hassasiyetleri olan...",
    isMatch: true,
    likedAt: "2 saat önce"
  },
  {
    id: 2,
    name: "Fatma",
    age: 24,
    city: "Ankara",
    profession: "Hemşire",
    photo: "https://images.pexels.com/photos/2709388/pexels-photo-2709388.jpeg",
    religiousLevel: 5,
    familyApproved: true,
    compatibility: 94,
    bio: "İnsanlara yardım etmeyi seven...",
    isMatch: false,
    likedAt: "1 gün önce"
  },
  {
    id: 3,
    name: "Zeynep",
    age: 28,
    city: "İzmir",
    profession: "Mühendis",
    photo: "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg",
    religiousLevel: 3,
    familyApproved: true,
    compatibility: 78,
    bio: "Kariyerinde başarılı...",
    isMatch: true,
    likedAt: "3 gün önce"
  }
];

const Likes = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>(
    (searchParams.get('tab') as 'sent' | 'received') || 'sent'
  );
  const [likedUsers, setLikedUsers] = useState(mockLikedUsers);
  const navigate = useNavigate();
  const [showRestrictionModal, setShowRestrictionModal] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  // Profil tamamlama durumunu kontrol et
  const profileStatus = ProfileCompletionChecker.checkCompletion(mockUserProfile);
  const restrictions = ProfileCompletionChecker.getFeatureRestrictions(mockUserProfile);

  // URL değiştiğinde tab'ı güncelle
  React.useEffect(() => {
    // Sayfa yüklendiğinde scroll'u en üste al
    window.scrollTo(0, 0);
    
    const tab = searchParams.get('tab') as 'sent' | 'received';
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams, activeTab]);

  const handleMessage = (userId: number) => {
    // Mesajlaşma kısıtlaması kontrolü
    if (!restrictions.canMessage) {
      setShowRestrictionModal(true);
      return;
    }
    navigate(`/chat/${userId}`);
  };

  const handleViewProfile = (userId: number) => {
    navigate(`/profile/${userId}`);
  };

  const handleUnlike = (userId: number) => {
    setLikedUsers(prev => prev.filter(user => user.id !== userId));
  };

  const matches = likedUsers.filter(user => user.isMatch);
  const sentLikes = likedUsers.filter(user => !user.isMatch);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-green-800">Beğeniler</h1>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">{matches.length} eşleşme</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => {
              setActiveTab('received');
              navigate('/likes?tab=received', { replace: true });
            }}
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'received'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600'
            }`}
          >
            Eşleşmeler ({matches.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('sent');
              navigate('/likes?tab=sent', { replace: true });
            }}
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'sent'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-600'
            }`}
          >
            Gönderilen ({sentLikes.length})
          </button>
        </div>
      </div>

      {/* Profil Tamamlama Banner */}
      {!dismissedBanner && profileStatus.overall < 50 && (
        <ProfileCompletionBanner 
          profile={mockUserProfile}
          onDismiss={() => setDismissedBanner(true)}
        />
      )}

      <div className="container mx-auto px-4 py-4">
        {/* Matches Tab */}
        {activeTab === 'received' && (
          <div className="space-y-4">
            {matches.length > 0 ? (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <p className="text-green-800 text-sm text-center">
                    🎉 Tebrikler! {matches.length} karşılıklı beğeni aldınız. Mesajlaşmaya başlayabilirsiniz!
                    {!restrictions.canMessage && (
                      <span className="block mt-2 text-orange-700">
                        ⚠️ Mesajlaşma için profil tamamlama gerekli
                      </span>
                    )}
                  </p>
                </div>
                
                {matches.map((user) => (
                  <div key={user.id} className="bg-white rounded-lg shadow-sm p-4">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <img
                          src={user.photo}
                          alt={user.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                          <Heart className="w-3 h-3 text-white" fill="currentColor" />
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold text-gray-800">{user.name}, {user.age}</h3>
                          {user.familyApproved && (
                            <Shield className="w-4 h-4 text-yellow-500" />
                          )}
                          {/* Face Verified Badge */}
                          <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                            <Shield className="w-2 h-2 text-white" />
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 text-sm text-gray-600 mb-2">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{user.city}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Briefcase className="w-3 h-3" />
                            <span>{user.profession}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center space-x-1 text-xs text-green-600">
                            <Star className="w-3 h-3" fill="currentColor" />
                            <span>%{user.compatibility} uyumlu</span>
                          </div>
                          <span className="text-xs text-gray-500">• {user.likedAt}</span>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleMessage(user.id)}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium flex items-center justify-center space-x-1 transition-colors ${
                              restrictions.canMessage 
                                ? 'bg-green-600 text-white hover:bg-green-700' 
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>{restrictions.canMessage ? 'Mesaj Gönder' : 'Kısıtlı'}</span>
                          </button>
                          <button
                            onClick={() => handleViewProfile(user.id)}
                            className="bg-gray-100 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  Henüz eşleşmeniz yok
                </h3>
                <p className="text-gray-500 mb-6">
                  Keşfet sayfasında daha fazla kişiyi beğenin
                </p>
                <button 
                  onClick={() => navigate('/discover')}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700"
                >
                  Keşfetmeye Başla
                </button>
              </div>
            )}
          </div>
        )}

        {/* Sent Likes Tab */}
        {activeTab === 'sent' && (
          <div className="space-y-4">
            {sentLikes.length > 0 ? (
              <>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 text-sm text-center">
                    💙 {sentLikes.length} kişiye beğeni gönderdiniz. Karşılık bekleniyor...
                  </p>
                </div>

                {sentLikes.map((user) => (
                  <div key={user.id} className="bg-white rounded-lg shadow-sm p-4">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <img
                          src={user.photo}
                          alt={user.name}
                          className="w-16 h-16 rounded-full object-cover opacity-75"
                        />
                        <div className="absolute inset-0 bg-gray-900 bg-opacity-20 rounded-full flex items-center justify-center">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <Heart className="w-3 h-3 text-white" fill="currentColor" />
                          </div>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold text-gray-800">{user.name}, {user.age}</h3>
                          {user.familyApproved && (
                            <Shield className="w-4 h-4 text-yellow-500" />
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-3 text-sm text-gray-600 mb-2">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{user.city}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Briefcase className="w-3 h-3" />
                            <span>{user.profession}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1 text-xs text-green-600">
                              <Star className="w-3 h-3" fill="currentColor" />
                              <span>%{user.compatibility} uyumlu</span>
                            </div>
                            <span className="text-xs text-gray-500">• {user.likedAt}</span>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleViewProfile(user.id)}
                              className="bg-gray-100 text-gray-700 py-1 px-3 rounded text-sm hover:bg-gray-200"
                            >
                              Profil
                            </button>
                            <button
                              onClick={() => handleUnlike(user.id)}
                              className="bg-red-100 text-red-700 py-1 px-3 rounded text-sm hover:bg-red-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  Henüz kimseyi beğenmediniz
                </h3>
                <p className="text-gray-500 mb-6">
                  Keşfet sayfasında ilginizi çeken kişileri beğenin
                </p>
                <button 
                  onClick={() => navigate('/discover')}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700"
                >
                  Keşfetmeye Başla
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      
      {/* Kısıtlama Modal */}
      <FeatureRestrictionModal
        isOpen={showRestrictionModal}
        onClose={() => setShowRestrictionModal(false)}
        feature="message"
        profile={mockUserProfile}
      />
      
      <BottomNavigation />
    </div>
  );
};

export default Likes;