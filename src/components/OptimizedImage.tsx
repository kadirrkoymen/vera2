import React, { useState, useCallback, memo } from 'react';
import { User } from 'lucide-react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  placeholder?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean;
}

// Optimized image component with lazy loading and caching
const OptimizedImage = memo<OptimizedImageProps>(({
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
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleLoad = useCallback(() => {
    setLoaded(true);
    setError(false);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    setError(true);
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      onError?.();
    }
  }, [fallbackSrc, currentSrc, onError]);

  // Generate responsive image URLs
  const generateSrcSet = (baseSrc: string) => {
    if (!baseSrc.includes('pexels.com')) return '';
    
    const baseUrl = baseSrc.split('?')[0];
    return `
      ${baseUrl}?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop 300w,
      ${baseUrl}?auto=compress&cs=tinysrgb&w=600&h=600&fit=crop 600w,
      ${baseUrl}?auto=compress&cs=tinysrgb&w=1200&h=1200&fit=crop 1200w
    `;
  };

  const sizes = "(max-width: 300px) 300px, (max-width: 600px) 600px, 1200px";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Placeholder/Loading state */}
      {!loaded && !error && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          {placeholder || (
            <User className="w-8 h-8 text-gray-400" />
          )}
        </div>
      )}

      {/* Error state */}
      {error && !fallbackSrc && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <User className="w-8 h-8 text-gray-400" />
        </div>
      )}

      {/* Main image */}
      <img
        src={currentSrc}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        srcSet={generateSrcSet(currentSrc)}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
      />
    </div>
  );
});

OptimizedImage.displayName = 'OptimizedImage';

export default OptimizedImage;

// Image preloader utility
export class ImagePreloader {
  private static cache = new Map<string, boolean>();
  private static loadingPromises = new Map<string, Promise<void>>();

  static async preload(src: string): Promise<void> {
    if (this.cache.has(src)) {
      return Promise.resolve();
    }

    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src)!;
    }

    const promise = new Promise<void>((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        this.cache.set(src, true);
        this.loadingPromises.delete(src);
        resolve();
      };
      
      img.onerror = () => {
        this.loadingPromises.delete(src);
        reject(new Error(`Failed to load image: ${src}`));
      };
      
      img.src = src;
    });

    this.loadingPromises.set(src, promise);
    return promise;
  }

  static preloadBatch(srcs: string[]): Promise<void[]> {
    return Promise.allSettled(srcs.map(src => this.preload(src)))
      .then(results => 
        results.map(result => 
          result.status === 'fulfilled' ? result.value : undefined
        ).filter(Boolean) as void[]
      );
  }

  static isLoaded(src: string): boolean {
    return this.cache.has(src);
  }

  static clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
  }
}