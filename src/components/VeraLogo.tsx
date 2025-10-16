import React from 'react';

interface VeraLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'white' | 'gradient';
  className?: string;
}

const VeraLogo: React.FC<VeraLogoProps> = ({ 
  size = 'md', 
  variant = 'default',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const getColors = () => {
    switch (variant) {
      case 'white':
        return {
          primary: '#ffffff',
          secondary: '#f3f4f6',
          accent: '#e5e7eb'
        };
      case 'gradient':
        return {
          primary: 'url(#veraGradient)',
          secondary: '#10b981',
          accent: '#059669'
        };
      default:
        return {
          primary: '#10b981',
          secondary: '#059669',
          accent: '#047857'
        };
    }
  };

  const colors = getColors();

  return (
    <div className={`${sizeClasses[size]} ${className} flex items-center justify-center`}>
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Gradient Definition */}
        <defs>
          <linearGradient id="veraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3"/>
          </filter>
        </defs>

        {/* Main Circle Background */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill={colors.primary}
          filter="url(#shadow)"
        />

        {/* Inner Circle */}
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke={variant === 'white' ? '#f9fafb' : '#ffffff'}
          strokeWidth="2"
          opacity="0.3"
        />

        {/* V Letter - Stylized */}
        <path
          d="M 25 25 L 40 65 L 50 45 L 60 65 L 75 25"
          fill="none"
          stroke={variant === 'white' ? '#ffffff' : '#ffffff'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Heart Accent */}
        <path
          d="M 45 35 C 45 32, 47 30, 50 30 C 53 30, 55 32, 55 35 C 55 38, 50 43, 50 43 C 50 43, 45 38, 45 35 Z"
          fill={variant === 'white' ? '#ffffff' : '#ffffff'}
          opacity="0.9"
        />

        {/* Decorative Dots */}
        <circle cx="30" cy="70" r="2" fill={variant === 'white' ? '#ffffff' : '#ffffff'} opacity="0.6" />
        <circle cx="70" cy="70" r="2" fill={variant === 'white' ? '#ffffff' : '#ffffff'} opacity="0.6" />
        <circle cx="50" cy="75" r="1.5" fill={variant === 'white' ? '#ffffff' : '#ffffff'} opacity="0.4" />
      </svg>
    </div>
  );
};

export default VeraLogo;