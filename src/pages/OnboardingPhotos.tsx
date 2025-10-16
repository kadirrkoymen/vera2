import React, { useState, useRef } from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Plus, X, AlertTriangle, CheckCircle, Image, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';

const OnboardingPhotos = () => {
  const [photos, setPhotos] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [showPhotoTips, setShowPhotoTips] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const maxPhotos = 6;
  const minPhotos = 2;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      // Dosya boyutu kontrolü (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} dosyası çok büyük. Maksimum 5MB olmalı.`);
        return false;
      }
      
      // Dosya tipi kontrolü
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} geçerli bir resim dosyası değil.`);
        return false;
      }
      
      return true;
    });

    if (photos.length + validFiles.length > maxPhotos) {
      alert(`Maksimum ${maxPhotos} fotoğraf yükleyebilirsiniz.`);
      return;
    }

    setPhotos(prev => [...prev, ...validFiles]);
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const canContinue = photos.length >= minPhotos;

  const handleContinue = async () => {
    if (!canContinue) return;
    
    setIsUploading(true);
    setError('');
    
    try {
      // Fotoğrafları localStorage'a kaydet (demo için)
      const photoData = photos.map((photo, index) => ({
        name: photo.name,
        size: photo.size,
        type: photo.type,
        url: URL.createObjectURL(photo),
        isPrimary: index === 0
      }));
      
      localStorage.setItem('onboarding_photos', JSON.stringify(photoData));
      
      console.log('✅ Photos saved to localStorage');
      
      // Bir sonraki adıma geç
      navigate('/onboarding-religious');
      
    } catch (error: any) {
      console.error('❌ Photo save error:', error);
      setError('Fotoğraflar kaydedilemedi. Lütfen tekrar deneyin.');
    } finally {
      setIsUploading(false);
    }
  };

  const photoTips = [
    "📸 Net ve kaliteli fotoğraflar kullanın",
    "😊 Gülümseyen fotoğraflarınızı tercih edin", 
    "👤 Yüzünüz açık görünen fotoğraflar seçin",
    "🌅 İyi aydınlatmalı ortamlarda çekilmiş olsun",
    "👔 Temiz ve düzenli görünümde olun",
    "🚫 Grup fotoğrafları kullanmayın"
  ];

  return (
    <div className="min-h-screen bg-white safe-area-top">
      {/* Progress Bar */}
      <div className="px-6 pt-12 pb-4">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div className="bg-gray-800 h-1 rounded-full transition-all duration-300" style={{ width: '55%' }}></div>
        </div>
      </div>

      {/* Header */}
      <div className="px-6 mb-8">
        <button 
          onClick={() => navigate('/onboarding-interests')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Content */}
      <div className="px-6 pb-32">
        <div className="max-w-md mx-auto">
          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
            Fotoğraflarınızı Ekleyin
          </h1>
          
          <p className="text-gray-600 text-lg mb-8 leading-relaxed">
            En az {minPhotos}, en fazla {maxPhotos} fotoğraf yükleyin. İlk fotoğrafınız profil resminiz olacak.
          </p>

          {/* Photo Grid */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {/* Uploaded Photos */}
            {photos.map((photo, index) => (
              <div key={index} className="relative aspect-square">
                <img
                  src={URL.createObjectURL(photo)}
                  alt={`Fotoğraf ${index + 1}`}
                  className="w-full h-full object-cover rounded-2xl"
                />
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                    Ana
                  </div>
                )}
                <button
                  onClick={() => removePhoto(index)}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}

            {/* Add Photo Slots */}
            {Array.from({ length: maxPhotos - photos.length }).map((_, index) => (
              <button
                key={`empty-${index}`}
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center hover:border-gray-400 hover:bg-gray-50 transition-all"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <Plus className="w-8 h-8 text-gray-400" />
              </button>
            ))}
          </div>

          {/* Photo Counter */}
          <div className="text-center mb-6">
            <p className="text-gray-600">
              {photos.length}/{maxPhotos} fotoğraf yüklendi
            </p>
            {photos.length < minPhotos && (
              <p className="text-orange-600 text-sm mt-1">
                En az {minPhotos} fotoğraf gerekli ({minPhotos - photos.length} eksik)
              </p>
            )}
          </div>

          {/* Upload Options */}
          <div className="space-y-3 mb-8">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Upload className="w-5 h-5" />
              <span>Galeriden Seç</span>
            </button>
            
            <button
              onClick={() => alert('Kamera özelliği yakında eklenecek')}
              className="w-full bg-gray-200 text-gray-700 py-4 rounded-2xl font-semibold hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
            >
              <Camera className="w-5 h-5" />
              <span>Kamera ile Çek</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Photo Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-blue-800">📷 Fotoğraf İpuçları</h4>
              <button
                onClick={() => setShowPhotoTips(!showPhotoTips)}
                className="text-blue-600 text-sm underline"
              >
                {showPhotoTips ? 'Gizle' : 'Göster'}
              </button>
            </div>
            
            {showPhotoTips && (
              <div className="space-y-2">
                {photoTips.map((tip, index) => (
                  <p key={index} className="text-blue-700 text-sm">{tip}</p>
                ))}
              </div>
            )}
          </div>

          {/* Requirements */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <h4 className="font-semibold text-green-800 mb-3">✅ Fotoğraf Gereksinimleri</h4>
            <ul className="text-green-700 text-sm space-y-1">
              <li>• En az {minPhotos} fotoğraf gerekli</li>
              <li>• Maksimum {maxPhotos} fotoğraf yüklenebilir</li>
              <li>• Dosya boyutu maksimum 5MB</li>
              <li>• JPG, PNG formatları desteklenir</li>
              <li>• İlk fotoğraf ana profil resmi olur</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Continue Button */}
      <div className="fixed bottom-8 right-6 z-10">
        <button
          onClick={handleContinue}
          disabled={!canContinue || isUploading}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg ${
            canContinue && !isUploading
              ? 'bg-gray-800 text-white hover:bg-gray-900 hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isUploading ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default OnboardingPhotos;