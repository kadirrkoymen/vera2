import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Video, Phone, Star, Clock, Search, Filter, MoreVertical, Shield, User, Users, Heart } from 'lucide-react';
import { Home } from 'lucide-react';
import VeraLogo from '../components/VeraLogo';
import BottomNavigation from '../components/BottomNavigation';
import ProfileCompletionBanner from '../components/ProfileCompletionBanner';
import FeatureRestrictionModal from '../components/FeatureRestrictionModal';
import { ProfileCompletionChecker, mockUserProfile } from '../utils/profileCompletion';
import { MatchingSystem } from '../utils/matchingSystem';

interface Message {
  id: number;
  userName: string;
  userPhoto: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  compatibility: number;
  isTyping?: boolean;
  lastSeen?: string;
  messageType?: 'text' | 'voice' | 'image';
  isVerified?: boolean;
  isActiveMatch?: boolean;
}

// Sadece test için 2 mesaj - tek seferde bir aktif eşleşme
const mockMessages: Message[] = [
  {
    id: 1,
    userName: "Ayşe",
    userPhoto: "https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg",
    lastMessage: "Ailemle tanıştırmak istiyorum 💍",
    timestamp: "5 dk",
    unreadCount: 1,
    isOnline: true,
    compatibility: 89,
    isTyping: false,
    isVerified: true,
    isActiveMatch: true
  },
  {
    id: 2,
    userName: "Zeynep", 
    userPhoto: "https://images.pexels.com/photos/2709388/pexels-photo-2709388.jpeg",
    lastMessage: "Eşleşme tamamlandı ✅",
    timestamp: "2 gün",
    unreadCount: 0,
    isOnline: false,
    compatibility: 85,
    lastSeen: "2 gün önce aktifti",
    isVerified: true,
    isActiveMatch: false
  }
];

const Messages = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showRestrictionModal, setShowRestrictionModal] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'matches' | 'requests'>('all');
  const [activeMatchInfo, setActiveMatchInfo] = useState<any>(null);

  // Profil tamamlama durumunu kontrol et
  const profileStatus = ProfileCompletionChecker.checkCompletion(mockUserProfile);
  const restrictions = ProfileCompletionChecker.getFeatureRestrictions(mockUserProfile);

  // Aktif eşleşme kontrolü
  React.useEffect(() => {
    // Sayfa yüklendiğinde scroll'u en üste al
    window.scrollTo(0, 0);
    
    const currentUserId = '1'; // Demo user ID
    const activeMatch = MatchingSystem.getActiveMatch(currentUserId);
    setActiveMatchInfo(activeMatch);
  }, []);

  const handleChatClick = (messageId: number) => {
    if (!restrictions.canMessage) {
      setShowRestrictionModal(true);
      return;
    }
    navigate(`/chat/${messageId}`);
  };

  const handleVideoCall = (messageId: number, userName: string) => {
    if (!restrictions.canMessage) {
      setShowRestrictionModal(true);
      return;
    }
    alert(`${userName} ile video görüşme başlatılıyor...`);
  };

  const handleVoiceCall = (messageId: number, userName: string) => {
    if (!restrictions.canMessage) {
      setShowRestrictionModal(true);
      return;
    }
    alert(`${userName} ile sesli arama başlatılıyor...`);
  };

  const filteredMessages = mockMessages.filter(message =>
    message.userName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getMessageIcon = (type?: string) => {
    switch (type) {
      case 'voice':
        return '🎤';
      case 'image':
        return '📷';
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          {showSearch ? (
            <div className="flex-1 flex items-center space-x-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Mesajlarda ara..."
                className="input-mobile flex-1"
                autoFocus
              />
              <button
                onClick={() => {
                  setShowSearch(false);
                  setSearchQuery('');
                }}
                className="text-gray-600 hover:text-gray-800 font-medium text-base px-2"
              >
                İptal
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center space-x-3">
                <VeraLogo size="sm" variant="default" />
                <h1 className="text-xl font-bold text-gray-900">Mesajlar</h1>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowSearch(true)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Search className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4">
        <div className="flex space-x-6">
          {[
            { key: 'all', label: 'Tümü', count: filteredMessages.length },
            { key: 'matches', label: 'Eşleşmeler', count: filteredMessages.filter(m => m.compatibility > 85).length },
            { key: 'requests', label: 'İstekler', count: filteredMessages.filter(m => m.unreadCount > 0).length }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.key
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Online Status */}
      <div className="bg-green-50 border-b border-green-200 px-4 py-3">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Aktif Eşleşme:</span>
          <span className="text-sm text-green-700 font-medium">
            {mockMessages.filter(m => m.isActiveMatch).length}/1 eşleşme
          </span>
        </div>
      </div>

      {/* Profil Tamamlama Banner */}
      {!dismissedBanner && profileStatus.overall < 50 && (
        <ProfileCompletionBanner 
          profile={mockUserProfile}
          onDismiss={() => setDismissedBanner(true)}
        />
      )}

      {/* Messages List */}
      <div className="px-4 py-4">
        <div className="space-y-3">
          {filteredMessages.map((message) => (
            <div
              key={message.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all active:scale-98 cursor-pointer"
              onClick={() => handleChatClick(message.id)}
            >
              <div className="flex items-center space-x-4">
                {/* Profile Photo */}
                <div className="relative flex-shrink-0">
                  <img
                    src={message.userPhoto}
                    alt={message.userName}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  {message.isOnline && (
                    <div className="status-online absolute bottom-0 right-0"></div>
                  )}
                  {message.isVerified && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <Shield className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Message Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {message.userName}
                      </h3>
                      {message.isActiveMatch && (
                        <div className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                          AKTİF
                        </div>
                      )}
                      <div className="compatibility-badge">
                        <Star className="w-3 h-3 mr-1" fill="currentColor" />
                        %{message.compatibility}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500 font-medium">{message.timestamp}</span>
                      {message.unreadCount > 0 && (
                        <div className="bg-green-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                          {message.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {message.isTyping ? (
                    <div className="flex items-center space-x-2 text-green-600 text-sm">
                      <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span>yazıyor...</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2">
                        {getMessageIcon(message.messageType) && (
                          <span className="text-sm">{getMessageIcon(message.messageType)}</span>
                        )}
                        <p className="text-gray-600 text-sm truncate flex-1">
                          {message.lastMessage}
                        </p>
                      </div>
                      {!message.isOnline && message.lastSeen && (
                        <p className="text-xs text-gray-400 mt-1">{message.lastSeen}</p>
                      )}
                    </>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col space-y-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVideoCall(message.id, message.userName);
                    }}
                    className="p-2 hover:bg-green-50 rounded-full transition-colors"
                  >
                    <Video className="w-4 h-4 text-green-600" />
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVoiceCall(message.id, message.userName);
                    }}
                    className="p-2 hover:bg-green-50 rounded-full transition-colors"
                  >
                    <Phone className="w-4 h-4 text-green-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredMessages.length === 0 && searchQuery && (
          <div className="text-center py-16">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Arama sonucu bulunamadı
            </h3>
            <p className="text-gray-500">
              "{searchQuery}" için sonuç bulunamadı
            </p>
          </div>
        )}

        {filteredMessages.length === 0 && !searchQuery && (
          <div className="text-center py-16">
            <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Henüz mesajınız yok
            </h3>
            <p className="text-gray-500 mb-6">
              Keşfet sayfasında beğeni aldığınızda mesajlar burada görünecek
            </p>
            <button 
              onClick={() => navigate('/discover')}
              className="btn-primary"
            >
              Keşfetmeye Başla
            </button>
          </div>
        )}

        {/* Mesajlaşma Kısıtlama Uyarısı */}
        {!restrictions.canMessage && filteredMessages.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mt-6">
            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-orange-800 mb-2">Mesajlaşma Kısıtlı</h4>
                <p className="text-orange-700 text-sm leading-relaxed mb-3">
                  Güvenli mesajlaşma için kimlik doğrulaması ve belge yükleme işlemlerini tamamlamanız gerekiyor.
                </p>
                <button 
                  onClick={() => navigate('/my-profile')}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Profili Tamamla
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tips */}
        {filteredMessages.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mt-6">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Güvenli Mesajlaşma İpuçları</h4>
                <ul className="text-green-700 text-sm space-y-1 leading-relaxed">
                  <li>• İlk 24 saat sadece temel tanışma mesajları gönderebilirsiniz</li>
                  <li>• Kişisel bilgilerinizi hemen paylaşmayın</li>
                  <li>• Video görüşme öncesi yazışarak tanışın</li>
                  <li>• Aile ile tanışma aşamasında destek alabilirsiniz</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom spacing for navigation */}
      <div className="h-20"></div>
      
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
            className="flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px] bg-gray-50"
          >
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs text-green-600 font-medium">Sohbet</span>
          </button>
        </div>
      </div>
      
      {/* Kısıtlama Modal */}
      <FeatureRestrictionModal
        isOpen={showRestrictionModal}
        onClose={() => setShowRestrictionModal(false)}
        feature="message"
        profile={mockUserProfile}
      />
    </div>
  );
};

export default Messages;