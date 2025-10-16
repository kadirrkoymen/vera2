import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './components/AuthProvider';
import { useAuth } from './hooks/useAuth';
import { I18nService } from './utils/i18n';
import { StreamErrorBoundary } from './components/ErrorBoundary';
import { NavigationErrorBoundary } from './components/NavigationErrorBoundary';
import { SafeNavigation } from './utils/safeNavigation';
import Login from './pages/Login';
import VerifyPhone from './pages/VerifyPhone';
import OnboardingLocation from './pages/OnboardingLocation';
import OnboardingNotifications from './pages/OnboardingNotifications';
import OnboardingName from './pages/OnboardingName';
import OnboardingHeight from './pages/OnboardingHeight';
import OnboardingGender from './pages/OnboardingGender';
import OnboardingEmail from './pages/OnboardingEmail';
import OnboardingPurpose from './pages/OnboardingPurpose';
import OnboardingPreferences from './pages/OnboardingPreferences';
import OnboardingReligious from './pages/OnboardingReligious';
import OnboardingFamily from './pages/OnboardingFamily';
import OnboardingExpectations from './pages/OnboardingExpectations';
import OnboardingInterests from './pages/OnboardingInterests';
import OnboardingPhotos from './pages/OnboardingPhotos';
import OnboardingLocationPermission from './pages/OnboardingLocationPermission';
import OnboardingManualLocation from './pages/OnboardingManualLocation';
import Register from './pages/Register';
import Discover from './pages/Discover';
import Likes from './pages/Likes';
import Welcome from './pages/Welcome';
import Filters from './pages/Filters';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Chat from './pages/Chat';
import Settings from './pages/Settings';
import MyProfile from './pages/MyProfile';
import EmailConfirmation from './pages/EmailConfirmation';
import ResetPassword from './pages/ResetPassword';
import ForgotPassword from './pages/ForgotPassword';
import ReportUser from './pages/ReportUser';
import EmailRegister from './pages/EmailRegister';
import AdminDashboard from './pages/AdminDashboard';
import Landing from './pages/Landing';
import { MatchingSystem } from './utils/matchingSystem';

// Create QueryClient with optimized settings for high traffic
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 30 * 60 * 1000, // 30 minutes
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
    },
    mutations: {
      retry: 3,
      retryDelay: 1000
    }
  }
});

const AppRoutes = () => {
  const { user, loading } = useAuth();
  
  // Onboarding kontrolü için
  const isOnboardingCompleted = localStorage.getItem('onboarding_completed') === 'true';
  const isAuthenticated = localStorage.getItem('demo_authenticated') === 'true';
  
  // useEffect hook'u conditional return'den önce çağrılmalı
  React.useEffect(() => {
    console.log('🚀 App initializing...');
    
    // Initialize i18n system
    try {
      I18nService.initialize();
      console.log('✅ I18n initialized');
    } catch (error) {
      console.error('I18n initialization error:', error);
    }
    
    // Initialize matching system
    try {
      MatchingSystem.initialize();
      console.log('✅ Matching system initialized');
    } catch (error) {
      console.error('Matching system initialization error:', error);
    }
    
    // Initialize safe navigation
    try {
      SafeNavigation.initialize();
      console.log('✅ Safe navigation initialized');
    } catch (error) {
      console.error('Safe navigation initialization error:', error);
    }
    
    // Debug için log
    console.log('🔍 Auth status:', { isAuthenticated, isOnboardingCompleted, currentPath: window.location.pathname });
  }, [isAuthenticated, isOnboardingCompleted]);
  
  // Global error handling
  React.useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      // Prevent default browser error handling
      event.preventDefault();
      
      // Try to recover gracefully
      if (event.reason?.message?.includes('navigation') || event.reason?.message?.includes('route')) {
        console.log('🔄 Navigation error detected, attempting recovery...');
        SafeNavigation.handleNavigationError();
      }
    };

    const handleError = (event: ErrorEvent) => {
      console.error('Global error:', event.error);
      // Prevent error from crashing the app
      event.preventDefault();
      
      // Check if it's a navigation-related error
      if (event.error?.message?.includes('navigation') || event.error?.message?.includes('route')) {
        console.log('🔄 Route error detected, attempting recovery...');
        SafeNavigation.handleNavigationError();
      }
    };

    const handlePopState = (event: PopStateEvent) => {
      console.log('🔄 PopState event:', event.state);
      // Ensure scroll position is reset on navigation
      setTimeout(() => {
        try {
          window.scrollTo(0, 0);
        } catch (error) {
          console.warn('Scroll reset failed:', error);
        }
      }, 100);
    };
    
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }
  
  return (
    <NavigationErrorBoundary>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-phone" element={<VerifyPhone />} />
      <Route path="/email-register" element={<EmailRegister />} />
      <Route path="/email-confirmation" element={<EmailConfirmation />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/onboarding-location-permission" element={<OnboardingLocationPermission />} />
      <Route path="/onboarding-manual-location" element={<OnboardingManualLocation />} />
      <Route path="/onboarding-notifications" element={<OnboardingNotifications />} />
      <Route path="/onboarding-name" element={<OnboardingName />} />
      <Route path="/onboarding-height" element={<OnboardingHeight />} />
      <Route path="/onboarding-gender" element={<OnboardingGender />} />
      <Route path="/onboarding-email" element={<OnboardingEmail />} />
      <Route path="/onboarding-purpose" element={<OnboardingPurpose />} />
      <Route path="/onboarding-preferences" element={<OnboardingPreferences />} />
      <Route path="/onboarding-interests" element={<OnboardingInterests />} />
      <Route path="/onboarding-photos" element={<OnboardingPhotos />} />
      <Route path="/onboarding-religious" element={<OnboardingReligious />} />
      <Route path="/onboarding-family" element={<OnboardingFamily />} />
      <Route path="/onboarding-expectations" element={<OnboardingExpectations />} />
      <Route path="/discover" element={<Discover />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/filters" element={<Filters />} />
      <Route path="/likes" element={<Likes />} />
      <Route path="/profile/:id" element={<Profile />} />
      <Route path="/messages" element={<Messages />} />
      <Route path="/chat/:id" element={<Chat />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/my-profile" element={<MyProfile />} />
      <Route path="/report/:id" element={<ReportUser />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
    </NavigationErrorBoundary>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StreamErrorBoundary>
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <AppRoutes />
            </div>
          </Router>
        </AuthProvider>
      </StreamErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;