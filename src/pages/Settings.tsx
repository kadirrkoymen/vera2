import React, { useState } from 'react';
import { ArrowLeft, User, Shield, Bell, Heart, HelpCircle, LogOut, ChevronRight, Crown, Star, Eye, Lock, MessageCircle, Users, Phone, Mail, Globe, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import VeraLogo from '../components/VeraLogo';
import BottomNavigation from '../components/BottomNavigation';
import ContactSupport from '../components/ContactSupport';
import { ProfileCompletionChecker, mockUserProfile } from '../utils/profileCompletion';

// Kullanıcı bilgilerini güvenli şekilde al
const getUserName = (): string => {
  try {
    console.log('👤 Getting user name...');
    
    // Önce onboarding data'dan dene (en güncel)
    const onboardingName = localStorage.getItem('onboarding_name');
    if (onboardingName) {
      const nameData = JSON.parse(onboardingName);
      console.log('📝 Onboarding name data:', nameData);
      if (nameData.firstName) {
        console.log('✅ Using onboarding name:', nameData.firstName);
        return nameData.firstName;
      }
    }
    
    // Önce current user profile'dan dene
    const currentProfile = localStorage.getItem('current_user_profile');
    if (currentProfile) {
      const profileData = JSON.parse(currentProfile);
      console.log('👤 Current profile data:', profileData);
      if (profileData.first_name) {
        console.log('✅ Using profile name:', profileData.first_name);
        return profileData.first_name;
      }
    }
    
    // Fallback
    console.log('⚠️ Using fallback name: Kullanıcı');
    return 'Kullanıcı';
  } catch (error) {
    console.warn('Error getting user name:', error);
    return 'Kullanıcı';
  }
};

const getUserEmail = (): string => {
  try {
    console.log('📧 Getting user email...');
    
    // Önce onboarding data'dan dene (en güncel)
    const onboardingEmail = localStorage.getItem('onboarding_email');
    if (onboardingEmail && onboardingEmail.trim()) {
      console.log('✅ Using onboarding email:', onboardingEmail);
      return onboardingEmail;
    }
    
    // Önce current user profile'dan dene
    const currentProfile = localStorage.getItem('current_user_profile');
    if (currentProfile) {
      const profileData = JSON.parse(currentProfile);
      console.log('📧 Current profile email:', profileData.email);
      if (profileData.email) {
        return profileData.email;
      }
    }
    
    // Demo user'dan dene
    const demoUser = localStorage.getItem('demo_user');
    if (demoUser) {
      const userData = JSON.parse(demoUser);
      console.log('👤 Demo user email:', userData.email);
      if (userData.email) {
        return userData.email;
      }
    }
    
    console.log('⚠️ No email found');
    return '';
  } catch (error) {
    console.warn('Error getting user email:', error);
    return '';
  }
};

const Settings = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [familyMode, setFamilyMode] = useState(false);
  const [privateMode, setPrivateMode] = useState(false);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [showContactSupport, setShowContactSupport] = useState(false);

  // Sayfa yüklendiğinde scroll'u en üste al
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Profil tamamlama durumunu kontrol et
  const profileStatus = ProfileCompletionChecker.checkCompletion(mockUserProfile);

  const settingsSections = [
    {
      title: "Hesap Yönetimi",
      items: [
        { 
          icon: User, 
          label: "Profil Düzenle", 
          description: "Fotoğraflar, bilgiler ve tercihler",
          action: () => navigate('/my-profile'),
          showArrow: true
        },
        { 
          icon: Shield, 
          label: "Gizlilik & Güvenlik", 
          description: "Hesap güvenliği ve veri koruması",
          action: () => alert('Gizlilik ayarları açılıyor...'),
          showArrow: true
        },
        { 
          icon: Eye, 
          label: "Çevrimiçi Durumu", 
          description: "Aktiflik durumunuzu göster/gizle",
          toggle: true, 
          value: showOnlineStatus, 
          setValue: setShowOnlineStatus 
        }
      ]
    },
    {
      title: "Bildirimler",
      items: [
        { 
          icon: Bell, 
          label: "Push Bildirimleri", 
          description: "Yeni mesaj ve eşleşme bildirimleri",
          toggle: true, 
          value: notifications, 
          setValue: setNotifications 
        },
        { 
          icon: Mail, 
          label: "E-posta Bildirimleri", 
          description: "Haftalık özet ve önemli güncellemeler",
          toggle: true, 
          value: true, 
          setValue: () => {} 
        }
      ]
    },
    {
      title: "Eşleşme & Mesajlaşma",
      items: [
        { 
          icon: Heart, 
          label: "Eşleşme Tercihleri", 
          description: "Yaş, mesafe ve diğer filtreler",
          action: () => navigate('/filters'),
          showArrow: true
        },
        { 
          icon: Users, 
          label: "Aile Modu", 
          description: "Ebeveynler profili görebilir",
          toggle: true, 
          value: familyMode, 
          setValue: setFamilyMode 
        },
        { 
          icon: Lock, 
          label: "Özel Mod", 
          description: "Sadece beğendiğiniz kişiler sizi görebilir",
          toggle: true, 
          value: privateMode, 
          setValue: setPrivateMode 
        },
        { 
          icon: MessageCircle, 
          label: "Okundu Bilgisi", 
          description: "Mesajlarınızın okunduğunu göster",
          toggle: true, 
          value: readReceipts, 
          setValue: setReadReceipts 
        }
      ]
    },
    {
      title: "Destek & Yardım",
      items: [
        { 
          icon: HelpCircle, 
          label: "Yardım Merkezi", 
          description: "SSS ve kullanım kılavuzu",
          action: () => alert('Yardım merkezi açılıyor...'),
          showArrow: true
        },
        { 
          icon: Phone, 
          label: "Bize Ulaşın", 
          description: "7/24 müşteri desteği",
          action: () => setShowContactSupport(true),
          showArrow: true
        },
        { 
          icon: Shield, 
          label: "Güvenlik Raporu", 
          description: "Hesap güvenlik durumu",
          action: () => alert('Güvenlik raporu açılıyor...'),
          showArrow: true
        }
      ]
    }
  ];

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
          <div className="flex items-center space-x-3">
            <VeraLogo size="sm" variant="default" />
            <h1 className="text-xl font-bold text-gray-900">Ayarlar</h1>
          </div>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {getUserName().charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                <Crown className="w-3 h-3 text-gray-800" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">{getUserName()}</h3>
              <p className="text-gray-600">{getUserEmail() || 'E-posta eklenmemiş'}</p>
              <div className="flex items-center space-x-2 mt-2">
                <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
                </div>
                <p className="text-yellow-600 text-sm font-medium">Premium Üye</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/my-profile')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          
          {/* Profile Completion */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profil Tamamlama</span>
              <span className="text-sm font-bold text-green-600">%{profileStatus.overall}</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill bg-green-500"
                style={{ width: `${profileStatus.overall}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <div
                    key={itemIndex}
                    className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={item.action}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.label}</h4>
                          {item.description && (
                            <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                          )}
                        </div>
                      </div>
                      
                      {item.toggle ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            item.setValue && item.setValue(!item.value);
                          }}
                          className={`w-12 h-6 rounded-full transition-colors relative ${
                            item.value ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                        >
                          <div className={`w-5 h-5 bg-white rounded-full transition-transform absolute top-0.5 ${
                            item.value ? 'translate-x-6' : 'translate-x-0.5'
                          }`} />
                        </button>
                      ) : item.showArrow ? (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Premium Upgrade */}
        <div className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 rounded-2xl p-6 text-center shadow-lg">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Zap className="w-8 h-8 text-white" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Premium'a Yükselt</h3>
          <p className="text-yellow-100 mb-6 leading-relaxed">
            Sınırsız beğeni, gelişmiş filtreler ve özel özelliklerle daha hızlı eşleş
          </p>
          
          <div className="grid grid-cols-2 gap-3 mb-6 text-yellow-100 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Sınırsız beğeni</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Süper beğeni</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Gelişmiş filtreler</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <span>Mesaj önceliği</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={() => alert('3 aylık premium satın alma işlemi başlatılıyor...')}
              className="w-full bg-white text-yellow-600 px-6 py-3 rounded-xl font-bold text-lg hover:bg-yellow-50 transition-colors shadow-lg"
            >
              3 Aylık - ₺79,99
            </button>
            <button 
              onClick={() => alert('6 aylık premium satın alma işlemi başlatılıyor...')}
              className="w-full bg-white bg-opacity-20 text-white border-2 border-white px-6 py-3 rounded-xl font-bold text-lg hover:bg-white hover:bg-opacity-30 transition-colors text-center"
            >
              6 Aylık - ₺139,99 <span className="block text-sm font-normal">(₺20 tasarruf)</span>
            </button>
          </div>
        </div>

        {/* Account Actions */}
        <div className="space-y-3">
          <button 
            onClick={() => {
              if (confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
                if (confirm('Tüm verileriniz kalıcı olarak silinecek. Son kez onaylıyor musunuz?')) {
                  alert('Hesap silme işlemi başlatıldı. 24 saat içinde hesabınız tamamen silinecek.');
                  // Gerçek uygulamada burada Supabase'den hesap silme işlemi yapılır
                  navigate('/');
                }
              }
            }}
            className="w-full bg-red-600 text-white py-4 rounded-2xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 shadow-lg"
          >
            <span className="text-xl">🗑️</span>
            <span>Hesabımı Sil</span>
          </button>
          
          <button 
            onClick={() => alert('Hesap geçici olarak duraklatılıyor...')}
            className="w-full bg-white border-2 border-gray-200 text-gray-700 py-4 rounded-2xl font-medium hover:bg-gray-50 transition-colors"
          >
            Hesabı Geçici Olarak Durdur
          </button>
          
          <button 
            onClick={() => {
              if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
                localStorage.removeItem('demo_user');
                localStorage.removeItem('demo_authenticated');
                localStorage.removeItem('onboarding_completed');
                navigate('/');
              }
            }}
            className="w-full bg-gray-600 text-white py-4 rounded-2xl font-medium hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
          >
            <LogOut className="w-5 h-5" />
            <span>Çıkış Yap</span>
          </button>
        </div>

        {/* App Info */}
        <div className="text-center text-gray-500 text-sm space-y-3 pb-8">
          <div className="flex items-center justify-center space-x-2">
            <VeraLogo size="sm" variant="default" />
            <span className="font-medium">Vera v1.0.0</span>
          </div>
          <div className="flex justify-center space-x-6">
            <button 
              onClick={() => alert('Gizlilik politikası açılıyor...')}
              className="hover:text-gray-700 underline transition-colors"
            >
              Gizlilik Politikası
            </button>
            <button 
              onClick={() => alert('Kullanım şartları açılıyor...')}
              className="hover:text-gray-700 underline transition-colors"
            >
              Kullanım Şartları
            </button>
          </div>
        </div>
      </div>

      <BottomNavigation />
      
      {/* Contact Support Modal */}
      <ContactSupport
        isOpen={showContactSupport}
        onClose={() => setShowContactSupport(false)}
      />
    </div>
  );
};

export default Settings;