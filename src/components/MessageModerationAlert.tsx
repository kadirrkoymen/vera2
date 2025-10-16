import React from 'react';
import { AlertTriangle, Shield, X, MessageCircle } from 'lucide-react';

interface MessageModerationAlertProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  onEdit: () => void;
  onReport: () => void;
}

const MessageModerationAlert: React.FC<MessageModerationAlertProps> = ({
  isOpen,
  onClose,
  message,
  reason,
  severity,
  onEdit,
  onReport
}) => {
  if (!isOpen) return null;

  const getSeverityColor = () => {
    switch (severity) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'yellow';
      default:
        return 'yellow';
    }
  };

  const color = getSeverityColor();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 bg-${color}-100 rounded-full flex items-center justify-center`}>
                <AlertTriangle className={`w-6 h-6 text-${color}-600`} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Mesaj Uyarısı</h2>
                <p className="text-sm text-gray-600">İçerik moderasyonu</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className={`bg-${color}-50 border border-${color}-200 rounded-lg p-4 mb-4`}>
            <h3 className={`font-semibold text-${color}-800 mb-2`}>Uyarı Nedeni</h3>
            <p className={`text-${color}-700 text-sm mb-3`}>{reason}</p>
            
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <p className="text-sm text-gray-700 font-medium mb-1">Gönderilmeye çalışılan mesaj:</p>
              <p className="text-sm text-gray-600 italic">"{message}"</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-blue-800 mb-1">Güvenli Mesajlaşma İpuçları</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Saygılı ve nazik bir dil kullanın</li>
                  <li>• Dini değerlere uygun ifadeler seçin</li>
                  <li>• Kişisel sınırları gözetin</li>
                  <li>• Evlilik odaklı ciddi konuşmalar yapın</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={onEdit}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Mesajı Düzenle</span>
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg font-medium"
              >
                İptal
              </button>
              <button
                onClick={onReport}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-medium"
              >
                Şikayet Et
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageModerationAlert;