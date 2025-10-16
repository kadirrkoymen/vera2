// Bolt AI Uyumlu Memory-Based Cache Manager
export class MemoryCacheManager {
  private static profiles = new Map<string, { data: any; expires: number }>();
  private static images = new Map<string, { data: string; expires: number }>();
  private static matches = new Map<string, { data: any; expires: number }>();
  private static messages = new Map<string, { data: any[]; expires: number }>();
  
  // Initialize cache system
  static initialize(): void {
    console.log('🚀 Memory Cache Manager initialized (Bolt AI compatible)');
    
    // Cleanup expired entries every 5 minutes
    setInterval(() => {
      this.cleanupExpired();
    }, 5 * 60 * 1000);
    
    // Monitor memory usage
    this.monitorMemoryUsage();
  }

  // Generic cache operations
  static set(category: 'profiles' | 'images' | 'matches' | 'messages', key: string, value: any, ttl: number = 3600000): void {
    const cache = this[category];
    cache.set(key, {
      data: value,
      expires: Date.now() + ttl
    });
    
    // Limit cache size to prevent memory leaks
    if (cache.size > 1000) {
      this.evictOldest(category);
    }
  }

  static get(category: 'profiles' | 'images' | 'matches' | 'messages', key: string): any | null {
    const cache = this[category];
    const item = cache.get(key);
    
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  // Profile caching
  static setProfile(userId: string, profile: any, ttl: number = 600000): void {
    this.set('profiles', userId, profile, ttl);
  }

  static getProfile(userId: string): any | null {
    return this.get('profiles', userId);
  }

  // Image caching with base64 support
  static setImage(imageUrl: string, imageData: string, ttl: number = 1800000): void {
    this.set('images', imageUrl, imageData, ttl);
  }

  static getImage(imageUrl: string): string | null {
    return this.get('images', imageUrl);
  }

  // Match caching
  static setMatches(userId: string, matches: any[], ttl: number = 300000): void {
    this.set('matches', userId, matches, ttl);
  }

  static getMatches(userId: string): any[] | null {
    return this.get('matches', userId);
  }

  // Message caching
  static setMessages(chatId: string, messages: any[], ttl: number = 600000): void {
    this.set('messages', chatId, messages, ttl);
  }

  static getMessages(chatId: string): any[] | null {
    return this.get('messages', chatId);
  }

  // Cleanup operations
  private static cleanupExpired(): void {
    const now = Date.now();
    
    [this.profiles, this.images, this.matches, this.messages].forEach(cache => {
      for (const [key, item] of cache.entries()) {
        if (now > item.expires) {
          cache.delete(key);
        }
      }
    });
    
    console.log('🧹 Expired cache entries cleaned');
  }

  private static evictOldest(category: string): void {
    const cache = this[category];
    const firstKey = cache.keys().next().value;
    if (firstKey) {
      cache.delete(firstKey);
    }
  }

  // Memory monitoring
  private static monitorMemoryUsage(): void {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory;
        const memoryUsage = {
          used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
          total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
          limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
        };

        if (memoryUsage.used > memoryUsage.limit * 0.8) {
          console.warn('⚠️ High memory usage detected:', memoryUsage);
          this.cleanup();
        }
      }, 30000);
    }
  }

  // Preload critical data
  static async preloadCriticalData(userId: string): Promise<void> {
    try {
      // Preload user profile
      const profile = await this.fetchProfile(userId);
      if (profile) {
        this.setProfile(userId, profile);
      }

      // Preload recent matches
      const matches = await this.fetchMatches(userId);
      if (matches) {
        this.setMatches(userId, matches);
      }

      console.log('✅ Critical data preloaded for user:', userId);
    } catch (error) {
      console.error('❌ Failed to preload critical data:', error);
    }
  }

  // Mock API calls (replace with real Supabase calls)
  private static async fetchProfile(userId: string): Promise<any> {
    // Replace with actual Supabase call
    return new Promise(resolve => {
      setTimeout(() => resolve({ id: userId, name: 'User' }), 100);
    });
  }

  private static async fetchMatches(userId: string): Promise<any[]> {
    // Replace with actual Supabase call
    return new Promise(resolve => {
      setTimeout(() => resolve([]), 100);
    });
  }

  // Full cleanup
  static cleanup(): void {
    this.profiles.clear();
    this.images.clear();
    this.matches.clear();
    this.messages.clear();
    
    console.log('🧹 Memory cache cleared');
  }

  // Cache statistics
  static getStats(): any {
    return {
      profiles: this.profiles.size,
      images: this.images.size,
      matches: this.matches.size,
      messages: this.messages.size,
      totalEntries: this.profiles.size + this.images.size + this.matches.size + this.messages.size
    };
  }
}

// Memory-based image preloader
export class MemoryImagePreloader {
  private static cache = new Map<string, string>();
  private static loadingPromises = new Map<string, Promise<string>>();

  static async preload(src: string): Promise<string> {
    // Check memory cache first
    if (this.cache.has(src)) {
      return this.cache.get(src)!;
    }

    // Check if already loading
    if (this.loadingPromises.has(src)) {
      return this.loadingPromises.get(src)!;
    }

    // Start loading
    const promise = new Promise<string>((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        // Cache the image URL directly to avoid CORS issues
        this.cache.set(src, src);
        this.loadingPromises.delete(src);
        resolve(src);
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

  static getCached(src: string): string | null {
    return this.cache.get(src) || null;
  }

  static clearCache(): void {
    this.cache.clear();
    this.loadingPromises.clear();
  }
}