import React, { useState } from 'react';
import { ArrowLeft, Send, Upload, X, CheckCircle, AlertTriangle, Phone, Mail, MessageCircle, Bug } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ContactSupportProps {
  isOpen: boolean;
  onClose: () => void;
}

const ContactSupport: React.FC<ContactSupportProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [requestType, setRequestType] = useState('');
  const [complaintType, setComplaintType] = useState('');
  const [reportedUserId, setReportedUserId] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');

  const requestTypes = [
    { id: 'general', label: 'Genel Soru/Öneri', icon: MessageCircle },
    { id: 'complaint', label: 'Kullanıcı Şikayeti', icon: AlertTriangle },
    { id: 'technical', label: 'Teknik Sorun', icon: Bug },
    { id: 'account', label: 'Hesap Sorunu', icon: Phone }
  ];

  const complaintTypes = [
    'Ciddi İlişki Düşünmüyor',
    'Sahte Profil',
    'Uygunsuz Davranış',
    'Diğer'
  ];

  const handleFileSelect = (files: File[]) => {
    const validFiles = files.filter(file => {
      const validTypes = ['image/png', 'image/jpeg', 'application/pdf'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!validTypes.includes(file.type)) {
        alert(`${file.name}: Sadece PNG, JPG ve PDF dosyaları kabul edilir`);
        return false;
      }
      
      if (file.size > maxSize) {
        alert(`${file.name}: Dosya boyutu 10MB'dan büyük olamaz`);
        return false;
      }
      
      return true;
    });

    if (evidenceFiles.length + validFiles.length > 5) {
      alert('Maksimum 5 dosya yükleyebilirsiniz');
      return;
    }

    setEvidenceFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!requestType || !description.trim() || !contactInfo.trim()) {
      alert('Lütfen tüm gerekli alanları doldurun');
      return;
    }

    if (requestType === 'complaint' && (!complaintType || !reportedUserId.trim())) {
      alert('Şikayet için tüm alanları doldurun');
      return;
    }

    setIsSubmitting(true);

    try {
      // Generate ticket number
      const newTicketNumber = `VR${Date.now().toString().slice(-6)}`;
      
      // Mock API call
      const requestData = {
        ticketNumber: newTicketNumber,
        requestType,
        complaintType: requestType === 'complaint' ? complaintType : null,
        reportedUserId: requestType === 'complaint' ? reportedUserId : null,
        description,
        contactInfo,
        evidenceFiles: evidenceFiles.map(file => file.name),
        timestamp: new Date().toISOString()
      };

      console.log('Destek talebi gönderiliyor:', requestData);

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      setTicketNumber(newTicketNumber);
      setSubmitted(true);

    } catch (error) {
      console.error('Destek talebi gönderme hatası:', error);
      alert('Talep gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRequestType('');
    setComplaintType('');
    setReportedUserId('');
    setDescription('');
    setContactInfo('');
    setEvidenceFiles([]);
    setSubmitted(false);
    setTicketNumber('');
  };

  if (!isOpen) return null;

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-800 mb-2">Talebiniz Alındı!</h2>
            <p className="text-gray-600 mb-4">
              Destek talebiniz başarıyla gönderildi.
            </p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-800 font-medium">Talep Numarası: {ticketNumber}</p>
              <p className="text-green-700 text-sm mt-1">
                24 saat içinde size dönüş yapılacaktır.
              </p>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Tamam
              </button>
              <button
                onClick={resetForm}
                className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Yeni Talep Oluştur
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Phone className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Bize Ulaşın</h2>
              <p className="text-sm text-gray-600">Destek talebi oluşturun</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Talep Türü */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Talep Türü</label>
            <div className="grid grid-cols-2 gap-3">
              {requestTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setRequestType(type.id)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      requestType === type.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-blue-600 mb-2" />
                    <div className="text-sm font-medium text-gray-800">{type.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Şikayet Türü (sadece şikayet seçildiğinde) */}
          {requestType === 'complaint' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Şikayet Türü</label>
              <select
                value={complaintType}
                onChange={(e) => setComplaintType(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Seçiniz</option>
                {complaintTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          )}

          {/* Şikayet Edilen Kullanıcı */}
          {requestType === 'complaint' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Şikayet Edilen Kullanıcı ID/Adı
              </label>
              <input
                type="text"
                value={reportedUserId}
                onChange={(e) => setReportedUserId(e.target.value)}
                placeholder="Kullanıcı adı veya ID"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}

          {/* Açıklama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {requestType === 'complaint' ? 'Şikayet Detayı' : 'Açıklama'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                requestType === 'complaint' 
                  ? 'Yaşadığınız sorunu detaylı olarak açıklayın...'
                  : 'Talebinizi detaylı olarak açıklayın...'
              }
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              maxLength={1000}
            />
            <p className="text-xs text-gray-500 mt-2">{description.length}/1000 karakter</p>
          </div>

          {/* İletişim Bilgileri */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">İletişim Bilgileri</label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="E-posta veya telefon numarası"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Kanıt Dosyaları */}
          {requestType === 'complaint' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Kanıt Belgeleri (Opsiyonel)
              </label>
              <p className="text-sm text-gray-600 mb-3">
                Ekran görüntüleri, mesaj fotoğrafları (PNG, JPG, PDF - Max: 10MB, 5 dosya)
              </p>
              
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.pdf"
                  onChange={(e) => handleFileSelect(Array.from(e.target.files || []))}
                  className="hidden"
                  id="evidence-upload"
                />
                <label htmlFor="evidence-upload" className="cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Dosya yüklemek için tıklayın</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, PDF - Max: 10MB</p>
                </label>
              </div>

              {/* Uploaded Files */}
              {evidenceFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {evidenceFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          {file.type.includes('image') ? '📷' : '📄'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-red-100 rounded-full transition-colors"
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!requestType || !description.trim() || !contactInfo.trim() || isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2 ${
              requestType && description.trim() && contactInfo.trim() && !isSubmitting
                ? 'bg-blue-600 text-white hover:bg-blue-700'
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
                <Send className="w-6 h-6" />
                <span>Talep Gönder</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactSupport;