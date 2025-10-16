import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, AlertTriangle, X, MessageCircle, CheckCircle, Users } from 'lucide-react';
import { MatchingSystem } from '../utils/matchingSystem';

interface SingleMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMatchName: string;
  activeMatchId: string;
  compatibility: number;
  onCompleteMatch: (matchId: string) => void;
}

const SingleMatchModal: React.FC<SingleMatchModalProps> = ({
  isOpen,
  onClose,
  activeMatchName,
  activeMatchId,
  compatibility,
  onCompleteMatch
}) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleGoToChat = () => {
    onClose();
    navigate(`/chat/${activeMatchId}`);
  };

  const handleCompleteMatch = () => {
    if (confirm('Bu eşleşmeyi tamamlamak istediğinizden emin misiniz?\n\nBu işlem sonrası yeni eşleşmeler yapabilirsiniz.')) {
      console.log('🔄 Completing match:', activeMatchId);
      
      // Eşleşmeyi tamamen sonlandır
      const success = MatchingSystem.completeMatch(activeMatchId, 'user_cancelled');
      
      if (success) {
        console.log('✅ Match completed successfully');
        
        // Parent component'e bildir
        onCompleteMatch(activeMatchId);
        
        // Modal'ı kapat
        onClose();
        
        // Başarı mesajı
        setTimeout(() => {
          alert('✅ Eşleşme tamamlandı! Artık yeni kişileri beğenebilirsiniz.');
        }, 500);
      } else {
        console.error('❌ Failed to complete match');
        alert('❌ Eşleşme tamamlanamadı. Lütfen tekrar deneyin.');
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-green-600" fill="currentColor" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Aktif Eşleşme</h2>
              <p className="text-sm text-gray-600">Tek seferde bir eşleşme</p>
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
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-green-600" />
            </div>
            
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {activeMatchName} ile Eşleşmeniz Var
            </h3>
            
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Heart className="w-4 h-4 text-red-500" fill="currentColor" />
              <span className="text-green-600 font-semibold">%{compatibility} uyumlu</span>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-orange-800 mb-2">⚠️ Yeni Beğeni Yapılamaz</h4>
                <ul className="text-sm text-orange-700 space-y-1">
                  <li>• Aynı anda sadece 1 kişiyle eşleşebilirsiniz</li>
                  <li>• Mevcut eşleşmenizi önce tamamlamanız gerekiyor</li>
                  <li>• Bu sistem daha ciddi ve anlamlı tanışma sağlar</li>
                  <li>• Eşleşme tamamlandıktan sonra yeni kişileri beğenebilirsiniz</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleGoToChat}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{activeMatchName} ile Konuş</span>
            </button>
            
            <button
              onClick={handleCompleteMatch}
              className="w-full bg-orange-600 text-white py-3 rounded-xl font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Eşleşmeyi Tamamla</span>
            </button>
            
            <button
              onClick={onClose}
              className="w-full bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors"
            >
              Daha Sonra
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleMatchModal;