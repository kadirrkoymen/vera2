import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const VerifyPhone = () => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { sendOTP, verifyOTP } = useAuth();
  
  const phone = location.state?.phone || '5346037334';

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      if (value && index < 5) {
        const nextInput = document.getElementById(`code-${index + 1}`);
        nextInput?.focus();
      }

      if (newCode.every(digit => digit !== '') && newCode.join('').length === 6) {
        handleVerifyCode(newCode.join(''));
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyCode = async (verificationCode?: string) => {
    const codeToVerify = verificationCode || code.join('');
    
    if (codeToVerify.length !== 6) {
      setError('6 haneli kodu tam girin');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const fullPhoneNumber = `+90${cleanPhone}`;
      
      console.log('🔐 Verifying OTP for:', fullPhoneNumber, 'Code:', codeToVerify);
      
      const result = await verifyOTP(fullPhoneNumber, codeToVerify);
      
      if (result.success) {
        console.log('✅ OTP verification successful');
        
        // Her zaman onboarding'e git
        localStorage.removeItem('onboarding_completed');
        navigate('/onboarding-location-permission');
      } else {
        setError(result.error || 'Geçersiz kod');
        setCode(['', '', '', '', '', '']);
      }
    } catch (err: any) {
      console.error('❌ OTP verification error:', err);
      setError('Doğrulama başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendSMS = async () => {
    setTimer(60);
    setError('');
    setCode(['', '', '', '', '', '']);
    
    const resendCleanPhone = phone.replace(/\D/g, '');
    const resendFullPhoneNumber = `+90${resendCleanPhone}`;
    
    console.log('🔄 Resending OTP to:', resendFullPhoneNumber);
    
    try {
      const result = await sendOTP(resendFullPhoneNumber);
      
      if (!result.success) {
        console.error('❌ Resend SMS failed:', result.error);
        setError('SMS tekrar gönderilemedi: ' + result.error);
      } else {
        console.log('📱 SMS tekrar gönderildi');
      }
    } catch (err: any) {
      console.error('❌ Resend SMS error:', err);
      setError('SMS tekrar gönderilemedi');
    }
  };


  const canContinue = code.every(digit => digit !== '');
  const displayPhone = `+90 ${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6, 8)} ${phone.slice(8, 10)}`;

  return (
    <div className="min-h-screen bg-gray-50 safe-area-top">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => navigate('/register')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-800">Doğrulama</h1>
          <div className="w-10"></div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-8">
          <div className="max-w-sm mx-auto text-center">
            {/* Phone Display */}
            <div className="mb-8">
              <p className="text-gray-600 text-lg mb-2">
                Kodu {displayPhone} numarasına gönderdik
              </p>
              <button 
                onClick={() => navigate('/register')}
                className="text-green-600 font-medium underline hover:text-green-700 transition-colors"
              >
                Numarayı değiştir
              </button>
            </div>

            {/* Timer */}
            <div className="mb-8">
              {timer > 0 ? (
                <p className="text-gray-500 text-lg">
                  Yeniden gönder ({timer}s)
                </p>
              ) : (
                <button 
                  onClick={handleResendSMS}
                  className="text-green-600 font-medium underline text-lg hover:text-green-700 transition-colors"
                >
                  Kodu tekrar gönder
                </button>
              )}
            </div>

            {/* Code Input */}
            <div className="mb-8">
              <div className="flex space-x-3 justify-center mb-6">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-${index}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className={`w-14 h-14 text-center text-2xl font-bold border-2 rounded-2xl focus:outline-none transition-all ${
                      digit 
                        ? 'border-green-500 bg-green-50 text-green-800' 
                        : 'border-gray-300 focus:border-green-500 bg-white'
                    }`}
                    maxLength={1}
                    autoComplete="one-time-code"
                    autoFocus={index === 0}
                  />
                ))}
              </div>

              {/* PC Instructions */}
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* PC Continue Button */}
          {/* Continue Button */}
          <button
            onClick={() => handleVerifyCode()}
            disabled={!canContinue || isSubmitting}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-colors ${
              canContinue && !isSubmitting
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Doğrulanıyor...</span>
              </div>
            ) : (
              'Doğrula'
            )}
          </button>
        </div>
      </div>
    </div>
    </div>
  );
};

export default VerifyPhone;