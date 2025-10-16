import React from 'react';
import { Shield, AlertTriangle, CheckCircle, X, Users, Phone, FileText, Heart, Briefcase } from 'lucide-react';

// Add missing GraduationCap component
const GraduationCap = Briefcase;

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'verification' | 'safety_tips' | 'report' | 'family_approval';
}

const SafetyModal: React.FC<SafetyModalProps> = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  const renderContent = () => {
    switch (type) {
      case 'verification':
        return (
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Güvenlik Doğrulaması</h2>
                <p className="text-sm text-gray-600">Hesabınızı güvenli hale getirin</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Telefon Doğrulaması</span>
                </div>
                <p className="text-green-700 text-sm">
                  Telefon numaranız doğrulandı. Temel güvenlik sağlandı.
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium text-yellow-800">Kimlik Doğrulaması</span>
                </div>
                <p className="text-yellow-700 text-sm mb-3">
                  Kimlik belgenizi yükleyerek güvenilirliğinizi artırın.
                </p>
                <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  Kimlik Yükle
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">Meslek Doğrulama</span>
                </div>
                <p className="text-blue-700 text-sm mb-3">
                  İş belgenizi yükleyerek meslek bilginizi doğrulayın.
                </p>
                <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  Meslek Doğrula
                </button>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-purple-800">Eğitim Doğrulama</span>
                </div>
                <p className="text-purple-700 text-sm mb-3">
                  Diploma/sertifikanızı yükleyerek eğitim bilginizi doğrulayın.
                </p>
                <button className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  Eğitim Doğrula
                </button>
              </div>
            </div>
          </div>
        );

      case 'safety_tips':
        return (
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Güvenlik İpuçları</h2>
                <p className="text-sm text-gray-600">Güvenli tanışma rehberi</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">🛡️ Kişisel Bilgilerinizi Koruyun</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Tam adınızı, adresinizi veya telefon numaranızı paylaşmayın</li>
                  <li>• İş yerinizin tam adresini vermeyin</li>
                  <li>• Sosyal medya hesaplarınızı hemen paylaşmayın</li>
                  <li>• Mali durumunuz hakkında detay vermeyin</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">👥 İlk Buluşma Güvenliği</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• İlk buluşmayı kalabalık, halka açık yerlerde yapın</li>
                  <li>• Ailenize veya yakın arkadaşınıza nerede olduğunuzu bildirin</li>
                  <li>• Kendi ulaşım aracınızla gidin</li>
                  <li>• Alkol almayın, zihninizi açık tutun</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">🚩 Şüpheli Davranışlar</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Para talep eden kişilerden uzak durun</li>
                  <li>• Çok hızlı yakınlaşmaya çalışanları reddеdin</li>
                  <li>• Fotoğraf paylaşımı konusunda ısrarcı olanları engelleyin</li>
                  <li>• Profil bilgileri tutarsız olanları bildirin</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">💬 Sağlıklı İletişim</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Saygılı ve nazik bir dil kullanın</li>
                  <li>• Dini değerlere uygun konuşun</li>
                  <li>• Kişisel sınırlarınızı net belirtin</li>
                  <li>• Rahatsız olduğunuz konuları bildirin</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'family_approval':
        return (
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Davranış Puanı Sistemi</h2>
                <p className="text-sm text-gray-600">Güvenli tanışma için davranış değerlendirmesi</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-3">Davranış Puanı Nedir?</h3>
                <p className="text-green-700 text-sm leading-relaxed">
                  Davranış puanı sistemi, platformdaki davranışlarınızı değerlendirerek güvenilirliğinizi ölçer. 
                  Pozitif davranışlar puanınızı artırır, olumsuz davranışlar düşürür.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Puanınızı Nasıl Artırırsınız?</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 text-sm font-bold">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Profilinizi Tamamlayın</p>
                      <p className="text-sm text-gray-600">%80+ profil tamamlama +10 puan</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 text-sm font-bold">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Mesajlara Yanıt Verin</p>
                      <p className="text-sm text-gray-600">%70+ yanıt oranı +10 puan</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 text-sm font-bold">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">Saygılı Davranın</p>
                      <p className="text-sm text-gray-600">Şikayet almamak +15 puan</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Avantajları</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Yüksek puanlı kullanıcılarla eşleşme</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Öncelikli profil gösterimi</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Daha fazla özellik erişimi</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span>Güvenilir kullanıcı rozeti</span>
                  </li>
                </ul>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-medium text-orange-800 mb-2">⚠️ Dikkat Edilmesi Gerekenler</h4>
                <ul className="text-sm text-orange-700 space-y-1">
                  <li>• Uygunsuz mesaj göndermek -20 puan</li>
                  <li>• Şikayet almak -10 puan</li>
                  <li>• Spam yapmak -20 puan</li>
                  <li>• Engellenme -15 puan</li>
                  <li>• 30 puanın altında mesajlaşma kısıtlanır</li>
                </ul>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-gray-800">Güvenlik Merkezi</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SafetyModal;