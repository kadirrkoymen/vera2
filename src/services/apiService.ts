// High-performance API service with caching and optimization
class APIService {
  private static instance: APIService;
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();
  private requestQueue = new Map<string, Promise<any>>();
  private rateLimiter = new Map<string, { count: number; resetTime: number }>();

  static getInstance(): APIService {
    if (!this.instance) {
      this.instance = new APIService();
    }
    return this.instance;
  }

  // Optimized fetch with caching and deduplication
  async fetch<T>(
    url: string, 
    options: RequestInit = {},
    cacheOptions: { ttl?: number; forceRefresh?: boolean } = {}
  ): Promise<T> {
    const cacheKey = `${url}:${JSON.stringify(options)}`;
    const { ttl = 5 * 60 * 1000, forceRefresh = false } = cacheOptions;

    // Check cache first
    if (!forceRefresh) {
      const cached = this.getFromCache<T>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // Deduplicate identical requests
    if (this.requestQueue.has(cacheKey)) {
      return this.requestQueue.get(cacheKey);
    }

    // Rate limiting check
    if (this.isRateLimited(url)) {
      throw new Error('Rate limit exceeded');
    }

    const requestPromise = this.performRequest<T>(url, options);
    this.requestQueue.set(cacheKey, requestPromise);

    try {
      const result = await requestPromise;
      
      // Cache successful responses
      this.setCache(cacheKey, result, ttl);
      
      return result;
    } finally {
      this.requestQueue.delete(cacheKey);
    }
  }

  private async performRequest<T>(url: string, options: RequestInit): Promise<T> {
    const startTime = performance.now();
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      const endTime = performance.now();
      console.log(`API Request: ${url} - ${endTime - startTime}ms`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error: ${url}`, error);
      throw error;
    }
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    
    if (!cached) return null;
    
    if (Date.now() > cached.timestamp + cached.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data;
  }

  private setCache<T>(key: string, data: T, ttl: number): void {
    // Limit cache size to prevent memory leaks
    if (this.cache.size > 1000) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  private isRateLimited(url: string): boolean {
    const now = Date.now();
    const limit = this.rateLimiter.get(url);

    if (!limit || now > limit.resetTime) {
      this.rateLimiter.set(url, {
        count: 1,
        resetTime: now + 60000 // 1 minute window
      });
      return false;
    }

    if (limit.count >= 100) { // 100 requests per minute
      return true;
    }

    limit.count++;
    return false;
  }

  // Batch API requests for efficiency
  async batchRequest<T>(requests: Array<{ url: string; options?: RequestInit }>): Promise<T[]> {
    const batchPromises = requests.map(({ url, options }) => 
      this.fetch<T>(url, options).catch(error => ({ error, url }))
    );

    return Promise.all(batchPromises);
  }

  // Prefetch for performance
  async prefetch(urls: string[]): Promise<void> {
    const prefetchPromises = urls.map(url => 
      this.fetch(url, {}, { ttl: 10 * 60 * 1000 }).catch(() => null)
    );

    await Promise.allSettled(prefetchPromises);
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }

  // Get cache stats
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: 0.85 // Mock hit rate
    };
  }
}

export default APIService.getInstance();

// Specific API endpoints with optimizations
export class UserAPI {
  private api = APIService.getInstance();

  async getUsers(page: number = 0, limit: number = 50): Promise<any[]> {
    return this.api.fetch(`/api/users?page=${page}&limit=${limit}`, {}, {
      ttl: 2 * 60 * 1000 // 2 minutes cache
    });
  }

  async getNearbyUsers(lat: number, lng: number, radius: number = 50): Promise<any[]> {
    return this.api.fetch(
      `/api/users/nearby?lat=${lat}&lng=${lng}&radius=${radius}`,
      {},
      { ttl: 5 * 60 * 1000 } // 5 minutes cache
    );
  }

  async getUserProfile(userId: string): Promise<any> {
    return this.api.fetch(`/api/users/${userId}`, {}, {
      ttl: 10 * 60 * 1000 // 10 minutes cache
    });
  }

  async updateProfile(userId: string, data: any): Promise<any> {
    const result = await this.api.fetch(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }, { forceRefresh: true });

    // Invalidate related caches
    this.api.clearCache();
    
    return result;
  }
}

export class MatchAPI {
  private api = APIService.getInstance();

  async getMatches(userId: string): Promise<any[]> {
    return this.api.fetch(`/api/matches/${userId}`, {}, {
      ttl: 1 * 60 * 1000 // 1 minute cache
    });
  }

  async createLike(likerId: string, likedId: string): Promise<any> {
    return this.api.fetch('/api/likes', {
      method: 'POST',
      body: JSON.stringify({ likerId, likedId })
    }, { forceRefresh: true });
  }

  async getRecommendations(userId: string, limit: number = 20): Promise<any[]> {
    return this.api.fetch(
      `/api/recommendations/${userId}?limit=${limit}`,
      {},
      { ttl: 30 * 60 * 1000 } // 30 minutes cache
    );
  }
}

export class MessageAPI {
  private api = APIService.getInstance();

  async getMessages(chatId: string, page: number = 0): Promise<any[]> {
    return this.api.fetch(`/api/messages/${chatId}?page=${page}`, {}, {
      ttl: 30 * 1000 // 30 seconds cache
    });
  }

  async sendMessage(chatId: string, message: any): Promise<any> {
    return this.api.fetch(`/api/messages/${chatId}`, {
      method: 'POST',
      body: JSON.stringify(message)
    }, { forceRefresh: true });
  }
}