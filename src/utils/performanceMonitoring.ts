// Performance Monitoring ve Analytics
export interface PerformanceMetrics {
  pageLoadTime: number;
  apiResponseTime: number;
  imageLoadTime: number;
  userInteractionTime: number;
  memoryUsage: number;
  errorCount: number;
}

export interface UserEngagementMetrics {
  sessionDuration: number;
  swipesPerSession: number;
  messagesPerSession: number;
  profileViewsPerSession: number;
  conversionEvents: string[];
}

export class PerformanceMonitor {
  private static metrics: PerformanceMetrics = {
    pageLoadTime: 0,
    apiResponseTime: 0,
    imageLoadTime: 0,
    userInteractionTime: 0,
    memoryUsage: 0,
    errorCount: 0
  };

  // Sayfa yükleme süresi ölçme
  static measurePageLoad() {
    if (typeof window !== 'undefined' && window.performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      this.metrics.pageLoadTime = navigation.loadEventEnd - navigation.fetchStart;
      
      console.log(`📊 Page load time: ${this.metrics.pageLoadTime}ms`);
      
      // Yavaş yükleme uyarısı
      if (this.metrics.pageLoadTime > 3000) {
        console.warn('⚠️ Slow page load detected');
        this.reportSlowPerformance('page_load', this.metrics.pageLoadTime);
      }
    }
  }

  // API yanıt süresi ölçme
  static measureApiCall<T>(apiCall: () => Promise<T>): Promise<T> {
    const startTime = performance.now();
    
    return apiCall().then(result => {
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      this.metrics.apiResponseTime = responseTime;
      console.log(`🔗 API response time: ${responseTime}ms`);
      
      if (responseTime > 1000) {
        console.warn('⚠️ Slow API response detected');
        this.reportSlowPerformance('api_call', responseTime);
      }
      
      return result;
    }).catch(error => {
      this.metrics.errorCount++;
      console.error('❌ API call failed:', error);
      throw error;
    });
  }

  // Görsel yükleme süresi ölçme
  static measureImageLoad(imageUrl: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const startTime = performance.now();
      const img = new Image();
      
      img.onload = () => {
        const loadTime = performance.now() - startTime;
        this.metrics.imageLoadTime = loadTime;
        console.log(`🖼️ Image load time: ${loadTime}ms`);
        resolve(loadTime);
      };
      
      img.onerror = () => {
        this.metrics.errorCount++;
        reject(new Error('Image load failed'));
      };
      
      img.src = imageUrl;
    });
  }

  // Kullanıcı etkileşim süresi ölçme
  static measureUserInteraction(action: string, callback: () => void) {
    const startTime = performance.now();
    
    callback();
    
    const interactionTime = performance.now() - startTime;
    this.metrics.userInteractionTime = interactionTime;
    
    console.log(`👆 ${action} interaction time: ${interactionTime}ms`);
  }

  // Bellek kullanımı izleme
  static monitorMemoryUsage() {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
      
      console.log(`💾 Memory usage: ${this.metrics.memoryUsage.toFixed(2)}MB`);
      
      // Yüksek bellek kullanımı uyarısı
      if (this.metrics.memoryUsage > 100) {
        console.warn('⚠️ High memory usage detected');
        this.reportSlowPerformance('memory_usage', this.metrics.memoryUsage);
      }
    }
  }

  // Yavaş performans raporlama
  private static reportSlowPerformance(type: string, value: number) {
    const report = {
      type,
      value,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      metrics: this.metrics
    };
    
    // Analytics service'e gönder
    console.log('📈 Performance report:', report);
  }

  // Genel performans raporu
  static getPerformanceReport(): PerformanceMetrics {
    return { ...this.metrics };
  }
}

// User Engagement Analytics
export class EngagementAnalytics {
  private static sessionStart: number = Date.now();
  private static interactions: any[] = [];

  // Session başlatma
  static startSession(userId: string) {
    this.sessionStart = Date.now();
    this.interactions = [];
    
    console.log('📱 Session started for user:', userId);
  }

  // Etkileşim kaydetme
  static trackInteraction(type: string, data: any = {}) {
    const interaction = {
      type,
      data,
      timestamp: Date.now(),
      sessionTime: Date.now() - this.sessionStart
    };
    
    this.interactions.push(interaction);
    console.log('👆 Interaction tracked:', interaction);
  }

  // Session sonlandırma
  static endSession(userId: string) {
    const sessionDuration = Date.now() - this.sessionStart;
    const metrics: UserEngagementMetrics = {
      sessionDuration,
      swipesPerSession: this.interactions.filter(i => i.type === 'swipe').length,
      messagesPerSession: this.interactions.filter(i => i.type === 'message').length,
      profileViewsPerSession: this.interactions.filter(i => i.type === 'profile_view').length,
      conversionEvents: this.interactions.filter(i => i.type === 'conversion').map(i => i.data.event)
    };
    
    console.log('📊 Session ended:', metrics);
    this.sendAnalytics(userId, metrics);
  }

  // Analytics gönderme
  private static sendAnalytics(userId: string, metrics: UserEngagementMetrics) {
    const analyticsData = {
      userId,
      metrics,
      timestamp: new Date().toISOString(),
      platform: this.getPlatform(),
      appVersion: '1.0.0'
    };
    
    // Analytics service'e gönder (Google Analytics, Mixpanel, etc.)
    console.log('📈 Analytics data:', analyticsData);
  }

  private static getPlatform(): string {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (/android/.test(userAgent)) return 'android';
    if (/iphone|ipad|ipod/.test(userAgent)) return 'ios';
    if (/mobile/.test(userAgent)) return 'mobile_web';
    return 'desktop_web';
  }

  // Conversion tracking
  static trackConversion(event: string, value?: number) {
    this.trackInteraction('conversion', { event, value });
    
    // Önemli conversion'lar için özel tracking
    if (['premium_purchase', 'first_match', 'first_message'].includes(event)) {
      console.log(`🎯 Important conversion: ${event}`);
    }
  }

  // Funnel analysis
  static getFunnelData(): any {
    const funnelSteps = [
      'app_open',
      'profile_complete',
      'first_swipe',
      'first_match',
      'first_message',
      'premium_purchase'
    ];
    
    const funnelData = funnelSteps.map(step => ({
      step,
      count: this.interactions.filter(i => i.type === step).length,
      timestamp: this.interactions.find(i => i.type === step)?.timestamp
    }));
    
    return funnelData;
  }
}

// Error tracking
export class ErrorTracker {
  static trackError(error: Error, context: any = {}) {
    const errorReport = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent
    };
    
    console.error('❌ Error tracked:', errorReport);
    
    // Error reporting service'e gönder (Sentry, Bugsnag, etc.)
    this.sendErrorReport(errorReport);
  }

  private static sendErrorReport(report: any) {
    // Mock error reporting
    console.log('📤 Error report sent:', report);
  }

  // JavaScript error yakalama
  static initGlobalErrorHandling() {
    window.addEventListener('error', (event) => {
      this.trackError(new Error(event.message), {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.trackError(new Error('Unhandled Promise Rejection'), {
        reason: event.reason
      });
    });
  }
}

// A/B Testing framework
export class ABTestManager {
  private static tests: Map<string, any> = new Map();

  static initTest(testName: string, variants: string[], userId: string) {
    const hash = this.hashUserId(userId);
    const variantIndex = hash % variants.length;
    const selectedVariant = variants[variantIndex];
    
    this.tests.set(testName, {
      variant: selectedVariant,
      userId,
      startTime: Date.now()
    });
    
    console.log(`🧪 A/B Test ${testName}: User ${userId} assigned to ${selectedVariant}`);
    return selectedVariant;
  }

  static getVariant(testName: string): string | null {
    const test = this.tests.get(testName);
    return test ? test.variant : null;
  }

  static trackConversion(testName: string, conversionEvent: string) {
    const test = this.tests.get(testName);
    if (test) {
      console.log(`🎯 A/B Test conversion: ${testName} - ${test.variant} - ${conversionEvent}`);
      
      // Analytics service'e gönder
      this.sendABTestData(testName, test.variant, conversionEvent);
    }
  }

  private static hashUserId(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private static sendABTestData(testName: string, variant: string, event: string) {
    const data = {
      testName,
      variant,
      event,
      timestamp: new Date().toISOString()
    };
    
    console.log('📊 A/B Test data:', data);
  }
}