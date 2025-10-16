import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, AlertTriangle, ArrowRight, X, CheckCircle } from 'lucide-react';
import { ProfileCompletionChecker, UserProfile } from '../utils/profileCompletion';

interface FeatureRestrictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  feature: 'discover' | 'message' | 'profile' | 'matches';
  profile: UserProfile;
}

const FeatureRestrictionModal: React.FC<FeatureRestrictionModalProps> = ({
  isOpen,
  onClose,
  feature,
  profile
}) => {
  const navigate = useNavigate();
  const status = ProfileCompletionChecker.checkCompletion(profile);
  const restrictions = ProfileCompletionChecker.getFeatureRestrictions(profile);

  if (!isOpen) return null;

  const featureInfo = {
    discover: {
      title: 'Keşfet Özelliği',
      description: 'Yeni kişileri keşfetmek için profilinizi tamamlamanız gerekiyor.',
      requirements: ['Kişisel bilgiler', 'En az 2 fotoğraf'],
      minPercentage: 40
    },
    message: {
      title: 'Mesajlaşma',
      description: 'Güvenli mesajlaşma için kimlik doğrulaması gerekiyor.',
      requirements: ['Kimlik doğrulama', 'CV yükleme', '%60 profil tamamlama'],
      minPercentage: 60
    },
    profile: {
      title: 'Profil Görüntüleme',
      description: 'Diğer profilleri görüntülemek için temel bilgilerinizi tamamlayın.',
      requirements: ['Kişisel bilgiler'],
      minPercentage: 20
    },
    matches: {
      title: 'Eşleşme Alma',
      description: 'Kaliteli eşleşmeler için profilinizi tam tamamlamanız gerekiyor.',
      requirements: ['Video tanıtım', 'Referans kişi', '%70 profil tamamlama'],
      minPercentage: 70
    }
  };

  const currentFeature = featureInfo[feature];
  const canUse = {
    discover: restrictions.canDiscover,
    message: restrictions.canMessage,
    profile: restrictions.canViewProfiles,
    matches: restrictions.canReceiveMatches
  }[feature];

  const handleCompleteProfile = () => {
    onClose();
    navigate('/my-profile');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{currentFeature.title}</h2>
              <p className="text-sm text-gray-600">Kısıtlı Erişim</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Açıklama */}
          <div className="mb-6">
            <p className="text-gray-700 leading-relaxed mb-4">
              {currentFeature.description}
            </p>
            
            {/* Mevcut Durum */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-800">Profil Tamamlama</span>
                <span className={`font-bold ${
                  status.overall >= currentFeature.minPercentage ? 'text-green-600' : 'text-orange-600'
                }`}>
                  %{status.overall}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    status.overall >= currentFeature.minPercentage ? 'bg-green-500' : 'bg-orange-500'
                  }`}
                  style={{ width: `${status.overall}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Minimum %{currentFeature.minPercentage} gerekli
              </p>
            </div>
          </div>

          {/* Gereksinimler */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Gerekli Adımlar:</h3>
            <div className="space-y-3">
              {currentFeature.requirements.map((requirement, index) => {
                let isCompleted = false;
                
                // Gereksinimlerin tamamlanma durumunu kontrol et
                if (requirement.includes('Kişisel bilgiler')) {
                  isCompleted = status.sections.personalInfo.completed;
                } else if (requirement.includes('fotoğraf')) {
                  isCompleted = status.sections.photos.completed;
                } else if (requirement.includes('Kimlik doğrulama')) {
                  isCompleted = status.sections.documents.percentage >= 50;
                } else if (requirement.includes('CV')) {
                  isCompleted = status.sections.documents.percentage >= 50;
                } else if (requirement.includes('Video')) {
                  isCompleted = status.sections.video.completed;
                } else if (requirement.includes('Referans')) {
                  isCompleted = status.sections.reference.completed;
                } else if (requirement.includes('%')) {
                  const requiredPercentage = parseInt(requirement.match(/\d+/)[0]);
                  isCompleted = status.overall >= requiredPercentage;
                }
                
                return (
                  <div key={index} className="flex items-center space-x-3">
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <div className="w-5 h-5 border-2 border-gray-300 rounded-full flex-shrink-0"></div>
                    )}
                    <span className={`${isCompleted ? 'text-green-700 line-through' : 'text-gray-700'}`}>
                      {requirement}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Motivasyon Mesajı */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-blue-800 mb-1">Neden Profil Tamamlama?</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Daha kaliteli eşleşmeler alırsınız</li>
                  <li>• Güvenilirliğiniz artar</li>
                  <li>• Tüm özellikleri kullanabilirsiniz</li>
                  <li>• Başarı şansınız %300 artar</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-medium transition-colors"
            >
              Daha Sonra
            </button>
            <button
              onClick={handleCompleteProfile}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
            >
              <span>Profili Tamamla</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureRestrictionModal;