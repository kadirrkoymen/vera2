import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  lastWorkingPath: string;
}

// Navigation-specific error boundary
export class NavigationErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      lastWorkingPath: '/'
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('🚨 Navigation Error Boundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });

    // Save last working path
    const currentPath = window.location.pathname;
    if (!currentPath.includes('error') && !currentPath.includes('undefined')) {
      this.setState({ lastWorkingPath: currentPath });
    }

    // Report navigation error
    this.reportNavigationError(error, errorInfo);
  }

  private reportNavigationError(error: Error, errorInfo: ErrorInfo) {
    const errorReport = {
      type: 'navigation_error',
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      currentPath: window.location.pathname,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      localStorage: this.getRelevantLocalStorage()
    };

    console.log('📤 Navigation error report:', errorReport);
    
    // Store error for debugging
    try {
      sessionStorage.setItem('last_navigation_error', JSON.stringify(errorReport));
    } catch (storageError) {
      console.warn('Error storage failed:', storageError);
    }
  }

  private getRelevantLocalStorage() {
    try {
      return {
        authenticated: localStorage.getItem('demo_authenticated'),
        onboardingCompleted: localStorage.getItem('onboarding_completed'),
        activeMatch: localStorage.getItem('demo_active_match'),
        currentUserProfile: localStorage.getItem('current_user_profile') ? 'exists' : 'missing',
        onboardingName: localStorage.getItem('onboarding_name') ? 'exists' : 'missing',
        matchingSystemData: localStorage.getItem('demo_active_matches') ? 'exists' : 'missing'
      };
    } catch (error) {
      return { error: 'localStorage access failed' };
    }
  }

  private handleRetry = () => {
    console.log('🔄 Retrying navigation...');
    
    // Clear error state
    this.setState({ hasError: false, error: null, errorInfo: null });
    
    // Clear any problematic states
    try {
      // Reset scroll position
      window.scrollTo(0, 0);
      
      // Clear any error classes
      document.body.classList.remove('navigation-error', 'route-error');
      
      // Clear session storage errors
      sessionStorage.removeItem('navigation_error');
      sessionStorage.removeItem('route_error');
      
    } catch (error) {
      console.warn('Retry scroll failed:', error);
    }
  };

  private handleGoHome = () => {
    console.log('🏠 Going to home page...');
    try {
      // Clear error state and go home
      this.setState({ hasError: false, error: null, errorInfo: null });
      
      // Clear all error states
      sessionStorage.clear();
      
      window.location.href = '/';
    } catch (error) {
      console.error('Home navigation failed:', error);
      // Force reload as last resort
      window.location.reload();
    }
  };

  private handleGoBack = () => {
    console.log('⬅️ Going back to last working page...');
    try {
      this.setState({ hasError: false, error: null, errorInfo: null });
      
      // Validate last working path
      const lastPath = this.state.lastWorkingPath;
      if (lastPath && lastPath !== '/' && !lastPath.includes('error') && !lastPath.includes('undefined')) {
        window.location.href = lastPath;
      } else {
        window.location.href = '/';
      }
    } catch (error) {
      console.error('Back navigation failed:', error);
      this.handleGoHome();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 safe-area-top">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Sayfa Yükleme Hatası
            </h2>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              Sayfa geçişi sırasında bir sorun oluştu. Lütfen tekrar deneyin veya ana sayfaya dönün.
            </p>

            {/* Error Details (Development) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="bg-gray-100 rounded-lg p-4 mb-6 text-left">
                <h4 className="font-medium text-gray-800 mb-2">Hata Detayları:</h4>
                <p className="text-sm text-gray-600 font-mono break-all">
                  {this.state.error.message}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Path: {window.location.pathname}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Last Working: {this.state.lastWorkingPath}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={this.handleRetry}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Tekrar Dene</span>
              </button>
              
              {this.state.lastWorkingPath !== '/' && (
                <button
                  onClick={this.handleGoBack}
                  className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center justify-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Önceki Sayfaya Dön</span>
                </button>
              )}
              
              <button
                onClick={this.handleGoHome}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Home className="w-4 h-4" />
                <span>Ana Sayfaya Dön</span>
              </button>
            </div>

            {/* Emergency Actions */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <p className="text-gray-500 text-sm mb-3">
                Sorun devam ediyorsa:
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    sessionStorage.clear();
                    window.location.reload();
                  }}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium underline block mx-auto"
                >
                  Sayfayı Yenile
                </button>
                <button
                  onClick={() => {
                    if (confirm('Tüm uygulama verileri silinecek. Emin misiniz?')) {
                      localStorage.clear();
                      sessionStorage.clear();
                      window.location.href = '/';
                    }
                  }}
                  className="text-red-600 hover:text-red-700 text-sm font-medium underline block mx-auto"
                >
                  Uygulamayı Sıfırla
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default NavigationErrorBoundary;