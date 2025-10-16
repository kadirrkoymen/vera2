import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Camera, Send, Shield, Flag, MessageCircle, User, Image } from 'lucide-react';
import FileUpload from '../components/FileUpload';

const ReportUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reportType, setReportType] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reportTypes = [
    { id: 'inappropriate_content', label: 'Uygunsuz İçerik', icon: '🚫' },
    { id: 'harassment', label: 'Taciz/Rahatsız Etme', icon: '⚠️' },
    { id: 'fake_profile', label: 'Sahte Profil', icon: '🎭' },
    { id: 'spam', label: 'Spam/Reklam', icon: '📢' },
    { id: 'inappropriate_photos', label: 'Uygunsuz Fotoğraflar', icon: '📸' },
    { id: 'scam', label: 'Dolandırıcılık', icon: '💰' },
    { id: 'underage', label: 'Yaş Hilesi', icon: '🔞' },
    { id: 'other', label: 'Diğer', icon: '❓' }
  ];

  const reportReasons = {
    inappropriate_content: [
      'Cinsel içerik paylaşımı',
      'Dini değerlere aykırı davranış',
      'Küfür/hakaret',
      'Uygunsuz dil kullanımı'
    ],
    harassment: [
      'Sürekli rahatsız etme',
      'Tehdit içeren mesajlar',
      'Kişisel bilgi talep etme',
      'Zorla buluşma teklifi'
    ],
    fake_profile: [
      'Sahte fotoğraflar',
      'Yanlış kişisel bilgiler',
      'Başkasının kimliğini kullanma',
      'Bot hesap'
    ],
    spam: [
      'Reklam mesajları',
      'Para talebi',
      'Dış platform yönlendirme',
      'Tekrarlayan mesajlar'
    ],
    inappropriate_photos: [
      'Çıplak/yarı çıplak fotoğraflar',
      'Provokatif pozlar',
      'Uygunsuz kıyafetler',
      'Sahte/düzenlenmiş fotoğraflar'
    ],
    scam: [
      'Para talebi',
      'Yatırım teklifi',
      'Sahte acil durum',
      'Kredi kartı bilgisi talebi'
    ],
    underage: [
      'Yaşını büyük gösteriyor',
      '18 yaşından küçük',
      'Sahte kimlik belgesi',
      'Yaş tutarsızlığı'
    ],
    other: [
      'Yukarıdakilerden farklı',
      'Birden fazla sorun',
      'Genel davranış sorunu'
    ]
  };

  const handleSubmit = async () => {
    if (!reportType || !reportReason || !description.trim()) {
      alert('Lütfen tüm alanları doldurun');
      return;
    }

    setIsSubmitting(true);

    try {
      // Mock API call - gerçek uygulamada Supabase'e kaydedilir
      const reportData = {
        reported_user_id: id,
        report_type: reportType,
        report_reason: reportReason,
        description: description,
        evidence_files: evidenceFiles.map(file => file.name),
        timestamp: new Date().toISOString()
      };

      console.log('Şikayet gönderiliyor:', reportData);

      // 2 saniye simülasyon
      await new Promise(resolve => setTimeout(resolve, 2000));

      alert('Şikayetiniz başarıyla gönderildi. İnceleme süreci başlatıldı.');
      navigate(-1);

    } catch (error) {
      console.error('Şikayet gönderme hatası:', error);
      alert('Şikayet gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Flag className="w-4 h-4 text-red-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Şikayet Et</h1>
          </div>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Uyarı */}
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-red-800 mb-2">Önemli Uyarı</h3>
              <p className="text-red-700 text-sm leading-relaxed">
                Şikayet sistemi kötüye kullanımı önlemek için tasarlanmıştır. 
                Yanlış şikayet göndermeniz durumunda hesabınız kısıtlanabilir.
              </p>
            </div>
          </div>
        </div>

        {/* Şikayet Türü */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Şikayet Türü</h3>
          <div className="grid grid-cols-2 gap-3">
            {reportTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  setReportType(type.id);
                  setReportReason(''); // Reset reason when type changes
                }}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  reportType === type.id
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-red-300'
                }`}
              >
                <div className="text-2xl mb-2">{type.icon}</div>
                <div className="text-sm font-medium text-gray-800">{type.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Şikayet Nedeni */}
        {reportType && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Şikayet Nedeni</h3>
            <div className="space-y-2">
              {reportReasons[reportType]?.map((reason) => (
                <button
                  key={reason}
                  onClick={() => setReportReason(reason)}
                  className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                    reportReason === reason
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-red-300'
                  }`}
                >
                  <span className="text-sm text-gray-800">{reason}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Açıklama */}
        {reportReason && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Detaylı Açıklama</h3>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Yaşadığınız sorunu detaylı olarak açıklayın..."
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
              maxLength={1000}
            />
            <p className="text-xs text-gray-500 mt-2">{description.length}/1000 karakter</p>
          </div>
        )}

        {/* Kanıt Dosyaları */}
        {description && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Kanıt Dosyaları</h3>
            <p className="text-gray-600 text-sm mb-4">
              Ekran görüntüleri, mesaj fotoğrafları veya diğer kanıtları yükleyebilirsiniz.
            </p>
            
            <FileUpload
              type="document"
              accept="image/*,.jpg,.jpeg,.png,.pdf"
              maxSize={5}
              multiple={true}
              onFileSelect={setEvidenceFiles}
              existingFiles={evidenceFiles}
              label=""
              description="Kanıt dosyaları (JPG, PNG, PDF - Max: 5MB)"
              disableSupabaseUpload={true}
            />
          </div>
        )}

        {/* Gönder Butonu */}
        {description && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium text-yellow-800 mb-2">📋 Şikayet Süreci</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Şikayetiniz 24 saat içinde incelenecek</li>
                <li>• Gerekirse ek bilgi talep edilebilir</li>
                <li>• Sonuç e-posta ile bildirilecek</li>
                <li>• Ciddi durumlar acil olarak ele alınır</li>
              </ul>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!reportType || !reportReason || !description.trim() || isSubmitting}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2 ${
                reportType && reportReason && description.trim() && !isSubmitting
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Gönderiliyor...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>Şikayeti Gönder</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Güvenlik İpuçları */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <div className="flex items-start space-x-3">
            <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-blue-800 mb-2">🛡️ Güvenlik İpuçları</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Rahatsız eden kişiyi hemen engelleyin</li>
                <li>• Kişisel bilgilerinizi paylaşmayın</li>
                <li>• Şüpheli davranışları bildirin</li>
                <li>• Acil durumda 155'i arayın</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportUser;