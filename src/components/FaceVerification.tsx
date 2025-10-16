import React, { useState, useRef, useEffect } from 'react';
import { Camera, CheckCircle, X, AlertTriangle, RotateCcw, Shield } from 'lucide-react';

interface FaceVerificationProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (verificationData: any) => void;
  userProfile: any;
}

const FaceVerification: React.FC<FaceVerificationProps> = ({
  isOpen,
  onClose,
  onSuccess,
  userProfile
}) => {
  const [step, setStep] = useState<'intro' | 'camera' | 'capture' | 'processing' | 'success' | 'failed'>('intro');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(0);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Kamera başlatma
  const startCamera = async () => {
    console.log('🎥 Kamera başlatılıyor...');
    try {
      setError('');
      setIsVideoReady(false);
      setStep('camera');
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      console.log('✅ MediaStream alındı:', mediaStream);
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        
        videoRef.current.onloadedmetadata = () => {
          console.log('📹 Video metadata yüklendi');
          if (videoRef.current) {
            videoRef.current.play().then(() => {
              console.log('▶️ Video oynatılıyor');
              setIsVideoReady(true);
            }).catch(err => {
              console.error('❌ Video play hatası:', err);
              setError('Video oynatılamadı');
            });
          }
        };
        
        videoRef.current.onerror = (e) => {
          console.error('❌ Video hatası:', e);
          setError('Video yüklenemedi');
        };
      }
    } catch (err: any) {
      console.error('❌ Kamera hatası:', err);
      if (err.name === 'NotAllowedError') {
        setError('Kamera izni gerekli. Lütfen izin verin.');
      } else if (err.name === 'NotFoundError') {
        setError('Kamera bulunamadı.');
      } else {
        setError('Kamera başlatılamadı: ' + err.message);
      }
    }
  };

  // Kamera durdurma
  const stopCamera = () => {
    console.log('🛑 Kamera durduruluyor...');
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('🔴 Track durduruldu:', track.kind);
      });
      setStream(null);
    }
    setIsVideoReady(false);
  };

  // Fotoğraf çekme
  const capturePhoto = () => {
    console.log('📸 Fotoğraf çekiliyor...');
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        // Normal çekim (aynalama olmadan)
        context.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        setStep('capture');
        console.log('✅ Fotoğraf çekildi');
      }
    }
  };

  // Geri sayım başlatma
  const startCountdown = () => {
    console.log('⏰ Geri sayım başlıyor...');
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        console.log('⏱️ Geri sayım:', prev - 1);
        if (prev <= 1) {
          clearInterval(timer);
          capturePhoto();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Doğrulama işlemi
  const processVerification = async () => {
    console.log('🔍 Doğrulama işlemi başlıyor...');
    setStep('processing');
    
    // 3 saniye simülasyon
    setTimeout(() => {
      const success = Math.random() > 0.2; // %80 başarı
      console.log('🎯 Doğrulama sonucu:', success ? 'Başarılı' : 'Başarısız');
      
      if (success) {
        setStep('success');
        onSuccess({
          success: true,
          confidence: 0.95,
          timestamp: new Date().toISOString(),
          verificationId: Math.random().toString(36).substring(2, 10).toUpperCase(),
          faceImage: capturedImage,
          userId: userProfile.id
        });
      } else {
        setStep('failed');
        setError('Yüz doğrulama başarısız. Lütfen tekrar deneyin.');
      }
    }, 3000);
  };

  // Tekrar deneme
  const retry = () => {
    console.log('🔄 Tekrar deneniyor...');
    setCapturedImage(null);
    setError('');
    setStep('camera');
  };

  // Cleanup
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Modal kapatıldığında temizlik
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setStep('intro');
      setCapturedImage(null);
      setError('');
      setCountdown(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Yüz Doğrulama</h2>
              <p className="text-sm text-gray-600">Adım: {step}</p>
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
          {/* INTRO STEP */}
          {step === 'intro' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Camera className="w-10 h-10 text-blue-600" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Yüz Doğrulama
              </h3>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                Hesabınızın güvenliği için yüzünüzü doğrulayın. Bu işlem sadece birkaç saniye sürer.
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-blue-800 mb-2">Doğrulama Adımları:</h4>
                <ul className="text-sm text-blue-700 space-y-1 text-left">
                  <li>1. Kameranızı açın</li>
                  <li>2. Yüzünüzü kameraya doğru tutun</li>
                  <li>3. Fotoğraf çekilmesini bekleyin</li>
                  <li>4. Doğrulama tamamlanır</li>
                </ul>
              </div>

              <button
                onClick={startCamera}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Camera className="w-5 h-5" />
                <span>Kamerayı Başlat</span>
              </button>
            </div>
          )}

          {/* CAMERA STEP */}
          {step === 'camera' && (
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Yüzünüzü Kameraya Doğru Tutun
              </h3>
              
              <div className="relative mb-6">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-64 object-cover rounded-lg bg-gray-900"
                  style={{ transform: 'scaleX(-1)' }}
                />
                
                {/* Yüz çerçevesi */}
                {isVideoReady && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-60 border-4 border-blue-500 rounded-full opacity-70 animate-pulse"></div>
                  </div>
                )}
                
                {/* Geri sayım */}
                {countdown > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center animate-pulse">
                      <span className="text-3xl font-bold text-white">{countdown}</span>
                    </div>
                  </div>
                )}
                
                {/* Loading */}
                {!isVideoReady && (
                  <div className="absolute inset-0 bg-gray-900 flex items-center justify-center rounded-lg">
                    <div className="text-white text-center">
                      <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                      <p>Kamera başlatılıyor...</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-yellow-800 text-sm">
                  📸 Yüzünüzü mavi çerçeveye hizalayın ve fotoğraf çekimi için butona basın
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={startCountdown}
                  disabled={!isVideoReady}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2 ${
                    isVideoReady 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Camera className="w-5 h-5" />
                  <span>{isVideoReady ? 'Fotoğraf Çek' : 'Hazırlanıyor...'}</span>
                </button>
              </div>
            </div>
          )}

          {/* CAPTURE STEP */}
          {step === 'capture' && (
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Fotoğrafınızı Kontrol Edin
              </h3>
              
              {capturedImage && (
                <div className="mb-6">
                  <img
                    src={capturedImage}
                    alt="Captured"
                    className="w-full h-64 object-cover rounded-lg border-2 border-gray-200"
                  />
                </div>
              )}

              <p className="text-gray-600 mb-6">
                Fotoğrafınız net ve yüzünüz açık görünüyor mu?
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={retry}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Tekrar Çek</span>
                </button>
                <button
                  onClick={processVerification}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Doğrula
                </button>
              </div>
            </div>
          )}

          {/* PROCESSING STEP */}
          {step === 'processing' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Yüz Doğrulanıyor...
              </h3>
              
              <p className="text-gray-600 mb-6">
                Yapay zeka sistemi yüzünüzü analiz ediyor. Lütfen bekleyin.
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-700 text-sm">
                  🔍 Yüz tanıma algoritması çalışıyor...
                </p>
              </div>
            </div>
          )}

          {/* SUCCESS STEP */}
          {step === 'success' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                Doğrulama Başarılı! 🎉
              </h3>
              
              <p className="text-gray-600 mb-6">
                Yüz doğrulamanız tamamlandı. Artık mavi doğrulanmış rozetiniz var!
              </p>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-green-800">Doğrulanmış Hesap</span>
                </div>
                <p className="text-green-700 text-sm">
                  Profilinizde mavi rozet görünecek ve daha fazla eşleşme alacaksınız!
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Tamamla
              </button>
            </div>
          )}

          {/* FAILED STEP */}
          {step === 'failed' && (
            <div className="text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
              
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Doğrulama Başarısız
              </h3>
              
              <p className="text-gray-600 mb-6">
                {error || 'Yüz doğrulama işlemi başarısız oldu. Lütfen tekrar deneyin.'}
              </p>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-yellow-800 mb-2">İpuçları:</h4>
                <ul className="text-sm text-yellow-700 space-y-1 text-left">
                  <li>• İyi aydınlatılmış bir ortamda olun</li>
                  <li>• Yüzünüz kameraya doğru baksın</li>
                  <li>• Gözlük varsa çıkarın</li>
                  <li>• Sabit durun, hareket etmeyin</li>
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={() => setStep('intro')}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Tekrar Dene
                </button>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && step !== 'failed' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default FaceVerification;