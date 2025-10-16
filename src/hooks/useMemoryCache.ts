import { useRef, useCallback } from 'react';

// Bolt AI Uyumlu Memory Cache Hook
export const useMemoryCache = () => {
  const cache = useRef(new Map<string, { data: any; expires: number }>());
  
  const setCache = useCallback((key: string, data: any, ttl: number = 300000) => {
    cache.current.set(key, {
      data,
      expires: Date.now() + ttl
    });
    
    // Limit cache size
    if (cache.current.size > 100) {
      const firstKey = cache.current.keys().next().value;
      cache.current.delete(firstKey);
    }
  }, []);
  
  const getCache = useCallback((key: string) => {
    const item = cache.current.get(key);
    if (!item || Date.now() > item.expires) {
      cache.current.delete(key);
      return null;
    }
    return item.data;
  }, []);
  
  const clearCache = useCallback(() => {
    cache.current.clear();
  }, []);
  
  const getCacheStats = useCallback(() => {
    return {
      size: cache.current.size,
      keys: Array.from(cache.current.keys())
    };
  }, []);
  
  return { setCache, getCache, clearCache, getCacheStats };
};

// Optimized API hook with memory caching
export const useOptimizedAPI = () => {
  const { setCache, getCache } = useMemoryCache();
  
  const fetchWithCache = useCallback(async (url: string, options: RequestInit = {}, ttl: number = 300000) => {
    const cacheKey = `${url}:${JSON.stringify(options)}`;
    
    // Check cache first
    const cached = getCache(cacheKey);
    if (cached) {
      return cached;
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Cache successful responses
      setCache(cacheKey, data, ttl);
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }, [setCache, getCache]);
  
  return { fetchWithCache };
};

// Batch request hook for performance
export const useBatchRequests = () => {
  const requestQueue = useRef<Array<{ url: string; resolve: Function; reject: Function }>>([]);
  const batchTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const batchRequest = useCallback((url: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      requestQueue.current.push({ url, resolve, reject });
      
      // Clear existing timeout
      if (batchTimeout.current) {
        clearTimeout(batchTimeout.current);
      }
      
      // Batch requests for 100ms
      batchTimeout.current = setTimeout(async () => {
        const batch = [...requestQueue.current];
        requestQueue.current = [];
        
        try {
          // Process batch
          const results = await Promise.allSettled(
            batch.map(item => fetch(item.url).then(res => res.json()))
          );
          
          batch.forEach((item, index) => {
            const result = results[index];
            if (result.status === 'fulfilled') {
              item.resolve(result.value);
            } else {
              item.reject(result.reason);
            }
          });
        } catch (error) {
          batch.forEach(item => item.reject(error));
        }
      }, 100);
    });
  }, []);
  
  return { batchRequest };
};