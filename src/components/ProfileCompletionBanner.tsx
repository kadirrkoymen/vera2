import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle, ArrowRight, X, Camera, FileText, Users, Star, Heart } from 'lucide-react';
import { ProfileCompletionChecker, UserProfile } from '../utils/profileCompletion';

interface ProfileCompletionBannerProps {
  profile: UserProfile;
  onDismiss?: () => void;
  showDetailed?: boolean;
}

const ProfileCompletionBanner: React.FC<ProfileCompletionBannerProps> = ({ 
  profile, 
  onDismiss, 
  showDetailed = false 
}) => {
  const navigate = useNavigate();
  const status = ProfileCompletionChecker.checkCompletion(profile);
  const priorityMissing = ProfileCompletionChecker.getPriorityMissing(profile);
  const restrictions = ProfileCompletionChecker.getFeatureRestrictions(profile);

  // Banner gösterme koşulları daha akıllı
  if (status.overall >= 85) return null; // Profil neredeyse tam
  
  // Eğer kullanıcı yeni kayıt olduysa ve temel bilgileri varsa banner gösterme
  const hasBasicInfo = status.sections.personalInfo.percentage >= 60;
  const hasPhotos = status.sections.photos.percentage >= 50;
  
  // İlk 24 saat içinde çok agresif olma
  if (hasBasicInfo && hasPhotos && status.overall >= 50) {
    return null;
  }

  const getIconForSection = (sectionName: string) => {
    const icons = {
      personalInfo: Users,
      photos: Camera,
      documents: FileText,
      video: Camera,
      reference: Users,
      religious: Star,
      expectations: Heart
    };
    return icons[sectionName] || AlertTriangle;
  };

  const handleCompleteSection = (section: string) => {
    switch (section) {
      case 'personalInfo':
      case 'photos':
      case 'documents':
      case 'video':
      case 'reference':
        navigate('/my-profile');
        break;
      case 'religious':
      case 'expectations':
        navigate('/my-profile');
        break;
      default:
        navigate('/my-profile');
    }
  };

  return (
    <div className="bg-white border-l-4 border-orange-500 shadow-sm mx-4 mb-4 rounded-lg overflow-hidden">
      {/* Ana Banner */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              {status.overall < 50 ? (
                <AlertTriangle className="w-6 h-6 text-orange-500" />
              ) : (
                <CheckCircle className="w-6 h-6 text-blue-500" />
              )}
            </div>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800 mb-1">
                Profilinizi Tamamlayın
              </h3>
              <p className="text-gray-600 text-sm mb-3">
                Profil tamamlama: <span className="font-bold text-orange-600">%{status.overall}</span>
                {status.overall < 70 && (
                  <span className="text-red-600 ml-2">
                    (Minimum %70 gerekli)
                  </span>
                )}
              </p>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    status.overall < 30 ? 'bg-red-500' :
                    status.overall < 70 ? 'bg-orange-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${status.overall}%` }}
                ></div>
              </div>

              {/* Öncelikli Eksiklikler */}
              <div className="space-y-2">
                {priorityMissing.slice(0, 2).map((missing, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    <span>{missing}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigate('/my-profile')}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-1 transition-colors"
            >
              <span>Tamamla</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Kısıtlamalar Uyarısı */}
      {status.restrictions.length > 0 && (
        <div className="bg-red-50 border-t border-red-200 px-4 py-3">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-red-800 mb-1">Kullanım Kısıtlamaları</h4>
              <ul className="text-sm text-red-700 space-y-1">
                {!restrictions.canDiscover && (
                  <li>• Keşfet sayfasını kullanamıyorsunuz</li>
                )}
                {!restrictions.canMessage && (
                  <li>• Mesajlaşma özelliği kısıtlı</li>
                )}
                {!restrictions.canReceiveMatches && (
                  <li>• Eşleşme alamıyorsunuz</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Detaylı Görünüm */}
      {showDetailed && (
        <div className="border-t border-gray-200 p-4">
          <h4 className="font-medium text-gray-800 mb-3">Bölüm Detayları</h4>
          <div className="grid grid-cols-1 gap-3">
            {Object.entries(status.sections).map(([sectionName, section]) => {
              const Icon = getIconForSection(sectionName);
              const sectionNames = {
                personalInfo: 'Kişisel Bilgiler',
                photos: 'Fotoğraflar',
                education: 'Eğitim',
                career: 'Kariyer',
                documents: 'Belgeler',
                family: 'Aile Bilgileri',
                religious: 'Dini Değerler',
                lifestyle: 'Yaşam Tarzı',
                expectations: 'Beklentiler',
                video: 'Video Tanıtım',
                reference: 'Referans'
              };
              
              return (
                <div key={sectionName} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-5 h-5 ${section.completed ? 'text-green-500' : 'text-gray-400'}`} />
                    <div>
                      <span className="font-medium text-gray-800">
                        {sectionNames[sectionName]}
                      </span>
                      <div className="text-sm text-gray-600">
                        %{section.percentage} tamamlandı
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {section.completed ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <button
                        onClick={() => handleCompleteSection(sectionName)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                      >
                        Tamamla
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileCompletionBanner;