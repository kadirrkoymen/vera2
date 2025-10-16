import React, { useState, useRef, useCallback, memo, useMemo } from 'react';
import { Heart, X, Star, MapPin, Briefcase, Shield, Info } from 'lucide-react';
import OptimizedImage from './OptimizedImage';

interface User {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  photos: string[];
  compatibility: number;
  distance: string;
  isOnline: boolean;
  isVerified: boolean;
  bio: string;
}

interface SwipeCardProps {
  user: User;
  onSwipeLeft: (userId: string) => void;
  onSwipeRight: (userId: string) => void;
  onSuperLike: (userId: string) => void;
  isActive: boolean;
  zIndex: number;
}

// High-performance swipe card with gesture optimization
const HighPerformanceSwipeCard = memo<SwipeCardProps>(({
  user,
  onSwipeLeft,
  onSwipeRight,
  onSuperLike,
  isActive,
  zIndex
}) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showInfo, setShowInfo] = useState(false);
  
  const cardRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number>();

  // Memoized photo navigation
  const handlePhotoTap = useCallback((e: React.MouseEvent) => {
    if (isDragging) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    if (x < width / 2) {
      setCurrentPhotoIndex(prev => Math.max(0, prev - 1));
    } else {
      setCurrentPhotoIndex(prev => Math.min(user.photos.length - 1, prev + 1));
    }
  }, [isDragging, user.photos.length]);

  // Optimized gesture handling
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!isActive) return;
    
    const touch = e.touches[0];
    startPos.current = { x: touch.clientX, y: touch.clientY };
    setIsDragging(true);
  }, [isActive]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || !isActive) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - startPos.current.x;
    const deltaY = touch.clientY - startPos.current.y;
    
    // Use requestAnimationFrame for smooth animation
    if (animationFrame.current) {
      cancelAnimationFrame(animationFrame.current);
    }
    
    animationFrame.current = requestAnimationFrame(() => {
      setDragOffset({ x: deltaX, y: deltaY });
    });
  }, [isDragging, isActive]);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging || !isActive) return;
    
    const threshold = 100;
    const { x, y } = dragOffset;
    
    if (Math.abs(x) > threshold) {
      if (x > 0) {
        onSwipeRight(user.id);
      } else {
        onSwipeLeft(user.id);
      }
    } else if (y < -threshold) {
      onSuperLike(user.id);
    }
    
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
  }, [isDragging, isActive, dragOffset, onSwipeLeft, onSwipeRight, onSuperLike, user.id]);

  // Memoized transform style for performance
  const transformStyle = useMemo(() => {
    if (!isDragging) return {};
    
    const rotation = dragOffset.x * 0.1;
    const opacity = Math.max(0.5, 1 - Math.abs(dragOffset.x) / 300);
    
    return {
      transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${rotation}deg)`,
      opacity
    };
  }, [isDragging, dragOffset]);

  // Memoized photo indicators
  const photoIndicators = useMemo(() => (
    <div className="absolute top-4 left-4 right-4 flex space-x-1 z-10">
      {user.photos.map((_, index) => (
        <div
          key={index}
          className={`flex-1 h-1 rounded-full transition-all duration-300 ${
            index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
          }`}
        />
      ))}
    </div>
  ), [user.photos.length, currentPhotoIndex]);

  // Memoized user info
  const userInfo = useMemo(() => (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6">
      <div className="text-white">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold mb-2">{user.name}, {user.age}</h2>
            <div className="flex items-center space-x-4 text-sm opacity-90">
              <div className="flex items-center space-x-1">
                <Briefcase className="w-4 h-4" />
                <span>{user.profession}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{user.distance}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
            <Star className="w-3 h-3" fill="currentColor" />
            <span>%{user.compatibility}</span>
          </div>
        </div>

        {showInfo && (
          <div className="mb-4 animate-fadeIn">
            <p className="text-sm opacity-90 mb-3 line-clamp-3">{user.bio}</p>
          </div>
        )}

        <div className="flex items-center justify-center space-x-6">
          <button 
            onClick={() => onSwipeLeft(user.id)}
            className="w-14 h-14 bg-white bg-opacity-20 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          
          <button 
            onClick={() => onSuperLike(user.id)}
            className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            <Star className="w-5 h-5 text-white" fill="currentColor" />
          </button>
          
          <button 
            onClick={() => onSwipeRight(user.id)}
            className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            <Heart className="w-7 h-7 text-white" />
          </button>
        </div>
      </div>
    </div>
  ), [user, showInfo, onSwipeLeft, onSwipeRight, onSuperLike]);

  return (
    <div
      ref={cardRef}
      className="absolute inset-4 bg-white rounded-3xl shadow-lg overflow-hidden"
      style={{ 
        zIndex,
        ...transformStyle,
        willChange: isDragging ? 'transform' : 'auto'
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Photo indicators */}
      {photoIndicators}

      {/* Top badges */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10">
        <div className="flex flex-col space-y-2">
          {user.isOnline && (
            <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              Aktif
            </div>
          )}
          {user.isVerified && (
            <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1">
              <Shield className="w-3 h-3" />
              <span>Doğrulanmış</span>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => setShowInfo(!showInfo)}
          className="w-10 h-10 bg-black bg-opacity-30 backdrop-blur-sm rounded-full flex items-center justify-center"
        >
          <Info className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Main photo */}
      <div className="relative h-full" onClick={handlePhotoTap}>
        <OptimizedImage
          src={user.photos[currentPhotoIndex]}
          alt={`${user.name} - Photo ${currentPhotoIndex + 1}`}
          className="w-full h-full"
          priority={isActive}
        />
        
        {/* Touch areas for photo navigation */}
        <div className="absolute inset-0 flex">
          <div className="flex-1" />
          <div className="flex-1" />
        </div>
      </div>

      {/* User info overlay */}
      {userInfo}

      {/* Swipe direction indicators */}
      {isDragging && (
        <>
          {dragOffset.x > 50 && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-6 py-3 rounded-full font-bold text-lg rotate-12">
              BEĞEN
            </div>
          )}
          {dragOffset.x < -50 && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-500 text-white px-6 py-3 rounded-full font-bold text-lg -rotate-12">
              GEÇ
            </div>
          )}
          {dragOffset.y < -50 && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-500 text-white px-6 py-3 rounded-full font-bold text-lg">
              SÜPER
            </div>
          )}
        </>
      )}
    </div>
  );
});

HighPerformanceSwipeCard.displayName = 'HighPerformanceSwipeCard';

export default HighPerformanceSwipeCard;