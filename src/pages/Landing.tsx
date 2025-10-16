import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Shield, Users, Star, Phone, CheckCircle, ArrowRight, Sparkles, Globe } from 'lucide-react';
import { useTranslation } from '../utils/i18n';
import VeraLogo from '../components/VeraLogo';
import LanguageSelector from '../components/LanguageSelector';

const Landing = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleCreateAccount = () => {
    navigate('/register');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 safe-area-top">
      {/* Language Selector Button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setShowLanguageSelector(true)}
          className="p-3 bg-white bg-opacity-90 backdrop-blur-sm rounded-full shadow-lg hover:bg-opacity-100 transition-all"
        >
          <Globe className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Header */}
      <div className="px-6 py-8 text-center">
        <div className={`transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Heart className="w-12 h-12 text-white" fill="currentColor" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">{t('landing.title')}</h1>
          <p className="text-xl text-green-600 font-medium mb-2">
            {t('landing.subtitle')}
          </p>
          <p className="text-gray-600 text-lg">
            {t('landing.description')}
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="px-6 py-4">
        {/* CTA Buttons - Moved to Top */}
        <div className="space-y-4 mb-8">
          <button
            onClick={handleCreateAccount}
            className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-green-700 transition-all duration-200 active:scale-95 flex items-center justify-center space-x-2"
          >
            <span>{t('landing.createAccount')}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleLogin}
            className="w-full bg-white border-2 border-green-600 text-green-600 py-4 rounded-2xl font-bold text-lg hover:bg-green-50 transition-all duration-200 active:scale-95"
          >
            {t('landing.haveAccount')}
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="px-6 py-4">
        <div className="space-y-6">
          {[
            {
              icon: Shield,
              title: t('landing.features.secure.title'),
              description: t('landing.features.secure.description')
            },
            {
              icon: Heart,
              title: t('landing.features.serious.title'),
              description: t('landing.features.serious.description')
            },
            {
              icon: Users,
              title: t('landing.features.values.title'),
              description: t('landing.features.values.description')
            }
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all duration-700 ${
                  isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{ transitionDelay: `${(index + 1) * 200}ms` }}
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-8">
        <div className={`bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white transition-all duration-1000 ${
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`} style={{ transitionDelay: '800ms' }}>
          <div className="text-center mb-6">
            <VeraLogo size="md" variant="white" className="mx-auto mb-3" />
            <h3 className="text-xl font-bold mb-2">{t('landing.stats.title')}</h3>
            <p className="text-green-100">{t('landing.stats.description')}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">10K+</div>
              <div className="text-green-100 text-sm">{t('landing.stats.activeUsers')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold">2.5K+</div>
              <div className="text-green-100 text-sm">{t('landing.stats.successfulMatches')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold">500+</div>
              <div className="text-green-100 text-sm">{t('landing.stats.happyMarriages')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Terms - Moved to Bottom */}
      <div className="px-6 pb-8 safe-area-bottom">
        <div className={`text-center mt-6 transition-all duration-1000 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`} style={{ transitionDelay: '1200ms' }}>
          <p className="text-gray-500 text-sm leading-relaxed">
            {t('landing.terms')}{' '}
            <button className="underline font-medium text-green-600 hover:text-green-700">
              {t('landing.terms')}
            </button>'nı kabul edersiniz.{' '}
            <button className="underline font-medium text-green-600 hover:text-green-700">
              {t('landing.privacy')}
            </button>'mızı inceleyin.
          </p>
        </div>
      </div>
      
      {/* Language Selector Modal */}
      <LanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
    </div>
  );
};

export default Landing;