import React, { useState, useEffect, useCallback } from 'react';
import { User } from 'lucide-react';
import { MemoryImagePreloader } from '../utils/memoryCacheManager';

interface BoltOptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  placeholder?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
}

// Bolt AI Uyumlu Optimized Image Component (Service Worker olmadan)
const BoltOptimizedImage: React.FC<BoltOptimizedImageProps> = ({
  src,
  alt,
  className = '',
  fallbackSrc,
  placeholder,
  onLoad,
  onError,
  priority = false
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>('');

  // Memory-based image loading
  useEffect(() => {
    let isMounted = true;

    const loadImage = async () => {
      try {
        // Check memory cache first
        const cached = MemoryImagePreloader.getCached(src);
        if (cached && isMounted) {
          setImageSrc(cached);
          setLoaded(true);
          onLoad?.();
          return;
        }

        // Load and cache image
        const loadedImage = await MemoryImagePreloader.preload(src);
        if (isMounted) {
          setImageSrc(loadedImage);
          setLoaded(true);
          onLoad?.();
        }
      } catch (err) {
        if (isMounted) {
          setError(true);
          
          // Try fallback
          if (fallbackSrc && fallbackSrc !== src) {
            try {
              const fallbackImage = await MemoryImagePreloader.preload(fallbackSrc);
              if (isMounted) {
                setImageSrc(fallbackImage);
                setLoaded(true);
                return;
              }
            } catch {
              // Fallback also failed
            }
          }
          
          onError?.();
        }
      }
    };

    loadImage();

    return () => {
      isMounted = false;
    };
  }, [src, fallbackSrc, onLoad, onError]);

  if (error && !imageSrc) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        {placeholder || <User className="w-8 h-8 text-gray-400" />}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Loading placeholder */}
      {!loaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          {placeholder || <User className="w-8 h-8 text-gray-400" />}
        </div>
      )}

      {/* Main image */}
      {imageSrc && (
        <img
          src={imageSrc}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      )}
    </div>
  );
};

export default BoltOptimizedImage;