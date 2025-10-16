// Safe Navigation Utility - Sayfa geçişlerinde hata önleme
export class SafeNavigation {
  private static navigationHistory: string[] = [];
  private static maxHistorySize = 10;
  private static isNavigating = false;
  private static navigationTimeout: NodeJS.Timeout | null = null;

  // Initialize safe navigation system
  static initialize(): void {
    console.log('🧭 Safe Navigation initializing...');
    
    // Add current page to history
    this.addToHistory(window.location.pathname);
    
    // Listen for navigation events
    this.setupNavigationListeners();
    
    console.log('✅ Safe Navigation initialized');
  }

  private static setupNavigationListeners(): void {
    // Listen for beforeunload to prevent navigation during critical operations
    window.addEventListener('beforeunload', (e) => {
      if (this.isNavigating) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    // Listen for popstate events
    window.addEventListener('popstate', (e) => {
      console.log('🔄 PopState navigation detected');
      this.handleSafeNavigation();
    });
  }

  // Güvenli sayfa geçişi
  static navigateTo(path: string, navigate?: any): boolean {
    if (this.isNavigating) {
      console.warn('⚠️ Navigation already in progress, ignoring request');
      return false;
    }

    try {
      console.log('🧭 Safe navigation to:', path);
      this.isNavigating = true;
      
      // Add to history
      this.addToHistory(window.location.pathname);
      
      // Clear any error states
      this.clearErrorStates();
      
      // Clear any existing navigation timeout
      if (this.navigationTimeout) {
        clearTimeout(this.navigationTimeout);
      }
      
      // Set navigation timeout
      this.navigationTimeout = setTimeout(() => {
        this.isNavigating = false;
      }, 2000);
      
      if (navigate) {
        navigate(path);
      } else {
        window.location.href = path;
      }
      
      // Handle post-navigation tasks
      this.handleSafeNavigation();
      
      return true;
    } catch (error) {
      console.error('❌ Navigation error:', error);
      this.isNavigating = false;
      this.handleNavigationError(error, path);
      return false;
    }
  }

  // Handle safe navigation tasks
  private static handleSafeNavigation(): void {
    try {
      // Reset scroll position
      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 50);
      
      // Clear any temporary states
      this.clearTemporaryStates();
      
    } catch (error) {
      console.warn('Safe navigation handling error:', error);
    }
  }

  // Clear temporary states that might cause issues
  private static clearTemporaryStates(): void {
    try {
      // Clear any modal states
      const modals = document.querySelectorAll('[role="dialog"], .modal, .fixed.inset-0');
      modals.forEach(modal => {
        if (modal.parentNode) {
          modal.parentNode.removeChild(modal);
        }
      });
      
      // Clear any loading states
      sessionStorage.removeItem('loading_state');
      sessionStorage.removeItem('form_submitting');
      
    } catch (error) {
      console.warn('Temporary state clear error:', error);
    }
  }
  // Navigation history management
  private static addToHistory(path: string): void {
    try {
      // Avoid duplicate entries
      if (this.navigationHistory[this.navigationHistory.length - 1] !== path) {
        this.navigationHistory.push(path);
        if (this.navigationHistory.length > this.maxHistorySize) {
          this.navigationHistory.shift();
        }
      }
    } catch (error) {
      console.warn('History management error:', error);
    }
  }

  // Get last working page
  static getLastWorkingPage(): string {
    try {
      const validPaths = this.navigationHistory.filter(path => 
        !path.includes('error') && 
        path !== '/404' && 
        path !== '/undefined' &&
        path.length > 0
      );
      return validPaths[validPaths.length - 1] || '/';
    } catch (error) {
      console.warn('Get last working page error:', error);
      return '/';
    }
  }

  // Clear error states
  private static clearErrorStates(): void {
    try {
      // Clear any error flags
      sessionStorage.removeItem('navigation_error');
      sessionStorage.removeItem('last_error');
      sessionStorage.removeItem('route_error');
      
      // Clear any error classes from body
      document.body.classList.remove('navigation-error', 'route-error');
      
    } catch (error) {
      console.warn('Error state clear failed:', error);
    }
  }

  // Handle navigation errors
  static handleNavigationError(error?: any, targetPath?: string): void {
    console.error('🚨 Navigation error to', targetPath, ':', error);
    this.isNavigating = false;
    
    // Save error info
    try {
      sessionStorage.setItem('navigation_error', JSON.stringify({
        error: error?.message || 'Unknown navigation error',
        targetPath,
        timestamp: new Date().toISOString(),
        currentPath: window.location.pathname
      }));
    } catch (storageError) {
      console.warn('Error storage failed:', storageError);
    }
    
    // Try fallback navigation
    this.fallbackNavigation();
  }

  // Fallback navigation strategy
  private static fallbackNavigation(): void {
    try {
      const lastWorking = this.getLastWorkingPage();
      console.log('🔄 Fallback navigation to:', lastWorking);
      
      // Prevent infinite loops
      if (lastWorking === window.location.pathname) {
        console.log('🏠 Already on last working page, going to home');
        window.location.href = '/';
        return;
      }
      
      setTimeout(() => {
        window.location.href = lastWorking;
      }, 100);
    } catch (error) {
      console.error('❌ Fallback navigation failed:', error);
      // Last resort - reload page
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    }
  }

  // Check if current navigation is safe
  static isNavigationSafe(): boolean {
    try {
      // Don't allow navigation if already navigating
      if (this.isNavigating) {
        return false;
      }
      
      // Check for common navigation blockers
      const hasActiveRequests = this.hasActiveNetworkRequests();
      const hasUnfinishedAnimations = this.hasUnfinishedAnimations();
      const hasFormData = this.hasUnsavedFormData();
      
      return !hasActiveRequests && !hasUnfinishedAnimations && !hasFormData;
    } catch (error) {
      console.warn('Navigation safety check failed:', error);
      return true; // Default to safe
    }
  }

  // Check for active network requests
  private static hasActiveNetworkRequests(): boolean {
    try {
      // Check for loading indicators
      const loadingElements = document.querySelectorAll('.loading, [data-loading="true"], .animate-spin');
      return loadingElements.length > 0;
    } catch (error) {
      return false;
    }
  }

  // Check for unfinished animations
  private static hasUnfinishedAnimations(): boolean {
    try {
      const animatingElements = document.querySelectorAll(
        '.animate-spin:not(.w-8):not(.w-5), .animate-pulse:not(.bg-gray-200), .animate-bounce, .transition-transform'
      );
      return animatingElements.length > 0;
    } catch (error) {
      return false;
    }
  }

  // Check for unsaved form data
  private static hasUnsavedFormData(): boolean {
    try {
      const forms = document.querySelectorAll('form:not([data-ignore-unsaved])');
      for (const form of forms) {
        const formData = new FormData(form);
        const entries = Array.from(formData.entries());
        if (entries.length > 0 && entries.some(([key, value]) => value && value.toString().trim())) {
          return true;
        }
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  // Safe back navigation
  static goBack(navigate?: any): boolean {
    try {
      if (this.isNavigating) {
        console.warn('⚠️ Navigation in progress, ignoring back request');
        return false;
      }
      
      const lastPage = this.getLastWorkingPage();
      return this.navigateTo(lastPage, navigate);
    } catch (error) {
      console.error('❌ Back navigation error:', error);
      return this.navigateTo('/', navigate);
    }
  }

  // Emergency navigation reset
  static emergencyReset(): void {
    try {
      console.log('🚨 Emergency navigation reset');
      
      this.isNavigating = false;
      if (this.navigationTimeout) {
        clearTimeout(this.navigationTimeout);
        this.navigationTimeout = null;
      }
      
      // Clear all navigation state
      this.navigationHistory = [];
      sessionStorage.clear();
      
      // Clear any problematic localStorage items
      const problematicKeys = ['navigation_error', 'route_error', 'loading_state'];
      problematicKeys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.warn(`Failed to remove ${key}:`, error);
        }
      });
      
      // Go to safe page
      window.location.href = '/';
    } catch (error) {
      console.error('❌ Emergency reset failed:', error);
      window.location.reload();
    }
  }

  // Get navigation status
  static getNavigationStatus(): any {
    return {
      isNavigating: this.isNavigating,
      historySize: this.navigationHistory.length,
      lastPage: this.getLastWorkingPage(),
      currentPath: window.location.pathname
    };
  }
}
