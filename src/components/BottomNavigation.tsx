import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Heart, MessageCircle, User, Users } from 'lucide-react';

const BottomNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab');

  const navItems = [
    { 
      icon: User, 
      label: 'Profil', 
      path: '/my-profile',
      bgColor: 'bg-red-500',
      activeColor: 'text-red-600'
    },
    { 
      icon: Home, 
      label: 'Keşfet', 
      path: '/discover',
      bgColor: 'bg-yellow-400',
      activeColor: 'text-yellow-600'
    },
    { 
      icon: Users, 
      label: 'Kişiler', 
      path: '/likes',
      bgColor: 'bg-blue-500',
      activeColor: 'text-blue-600',
      tab: 'sent'
    },
    { 
      icon: Heart, 
      label: 'Beğenenler', 
      path: '/likes',
      bgColor: 'bg-pink-500',
      activeColor: 'text-pink-600',
      tab: 'received'
    },
    { 
      icon: MessageCircle, 
      label: 'Sohbet', 
      path: '/messages',
      bgColor: 'bg-green-500',
      activeColor: 'text-green-600'
    }
  ];

  const isTabActive = (item: any) => {
    if (item.tab) {
      return location.pathname === item.path && currentTab === item.tab;
    }
    return location.pathname === item.path && !currentTab;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom shadow-lg z-50">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = isTabActive(item);
          
          return (
            <button
              key={`${item.path}-${item.tab || 'default'}`}
              onClick={() => {
                if (item.tab) {
                  navigate(`${item.path}?tab=${item.tab}`);
                } else {
                  navigate(item.path);
                }
              }}
              className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-xl transition-all duration-200 active:scale-95 min-w-[60px] ${
                isActive ? 'bg-gray-50' : 'hover:bg-gray-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                isActive ? item.bgColor : 'bg-gray-300'
              }`}>
                <Icon className={`w-4 h-4 ${
                  isActive ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <span className={`text-xs font-medium leading-tight text-center ${
                isActive ? item.activeColor : 'text-gray-600'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;