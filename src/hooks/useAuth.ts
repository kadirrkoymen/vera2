import { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, phone: string, photos: File[]) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithPhone: (phone: string, smsCode: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: any) => Promise<{ success: boolean; error?: string }>;
  sendOTP: (phone: string) => Promise<{ success: boolean; error?: string }>;
  verifyOTP: (phone: string, token: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthProvider = (): AuthContextType => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Clear any invalid tokens on startup
    const clearInvalidTokens = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          // Clear any stored auth data if no valid session
          localStorage.removeItem('supabase.auth.token');
          await supabase.auth.signOut();
        }
      } catch (error) {
        console.log('Auth cleanup:', error);
        try {
          await supabase.auth.signOut();
        } catch (signOutError) {
          console.warn('Sign out failed:', signOutError);
        }
      }
    };
    
    clearInvalidTokens();
    
    // Supabase auth state'i dinle
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔐 Auth state changed:', event, session?.user?.id);
        
        try {
          setUser(session?.user ?? null);
          setSession(session);
          setLoading(false);
        } catch (error) {
          console.error('Auth state update error:', error);
          setLoading(false);
        }
        
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('✅ User signed in:', session.user.id);
          
          try {
            // Demo için eşleşme sistemini temizle
            localStorage.removeItem('demo_active_matches');
            localStorage.removeItem('demo_active_match');
            localStorage.removeItem('demo_match_data');
            
            // Onboarding kontrolü
            const onboardingCompleted = localStorage.getItem('onboarding_completed');
            if (!onboardingCompleted || onboardingCompleted !== 'true') {
              const currentPath = window.location.pathname;
              if (currentPath === '/discover' || currentPath === '/') {
                setTimeout(() => {
                  window.location.href = '/onboarding-location-permission';
                }, 100);
              }
            }
          } catch (error) {
            console.warn('Onboarding check error:', error);
          }
        }
      }
    );
    
    return () => subscription.unsubscribe();
  }, []);

  const sendOTP = async (phone: string) => {
    try {
      console.log('📱 Sending OTP to:', phone);
      
      // Telefon numarasını temizle ve formatla
      const cleanPhone = phone.replace(/\D/g, '');
      let formattedPhone = cleanPhone;
      
      // Türkiye numarası formatı kontrolü
      if (cleanPhone.startsWith('90')) {
        formattedPhone = `+${cleanPhone}`;
      } else if (cleanPhone.startsWith('0')) {
        formattedPhone = `+90${cleanPhone.slice(1)}`;
      } else if (cleanPhone.startsWith('5')) {
        formattedPhone = `+90${cleanPhone}`;
      } else {
        formattedPhone = `+90${cleanPhone}`;
      }
      
      // sendOTP fonksiyonu hem kayıt hem giriş için kullanılıyor
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
        options: {
          shouldCreateUser: true
        }
      });
      
      if (error) {
        console.error('❌ OTP send error:', error);
        
        // Hata mesajlarını Türkçe'ye çevir
        let errorMessage = error.message;
        if (error.message.includes('Phone number is invalid')) {
          errorMessage = 'Telefon numarası geçersiz. Lütfen geçerli bir Türkiye numarası girin.';
        } else if (error.message.includes('SMS provider is not configured') || error.message.includes('sms_send_failed')) {
          errorMessage = 'SMS servisi yapılandırılmamış. Lütfen yönetici ile iletişime geçin.';
        } else if (error.message.includes('Authenticate') || error.message.includes('20003')) {
          errorMessage = 'SMS servisi kimlik doğrulama hatası. Lütfen daha sonra tekrar deneyin veya e-posta ile kayıt olun.';
        } else if (error.message.includes('Rate limit exceeded')) {
          errorMessage = 'Çok fazla deneme yapıldı. Lütfen 1 dakika bekleyin.';
        } else if (error.message.includes('Phone signups are disabled')) {
          errorMessage = 'Telefon ile kayıt şu anda kapalı. E-posta ile kayıt olmayı deneyin.';
        } else if (error.message.includes('unverified') && error.message.includes('Trial accounts')) {
          errorMessage = 'SMS gönderilemedi: Twilio deneme hesabı kısıtlaması nedeniyle telefon numaranız doğrulanmadı. Lütfen yönetici ile iletişime geçin veya e-posta ile kayıt olun.';
        } else if (error.message.includes('21608') || error.message.includes('twilio.com/user/account/phone-numbers/verified')) {
          errorMessage = 'SMS gönderilemedi: Telefon numarası doğrulanmamış. Lütfen yönetici ile iletişime geçin veya e-posta ile kayıt olun.';
        } else if (error.message.includes('provider')) {
          errorMessage = 'SMS servisi geçici olarak kullanılamıyor. E-posta ile kayıt olmayı deneyin.';
        }
        
        return { success: false, error: errorMessage };
      }
      
      console.log('✅ OTP sent successfully');
      return { success: true };
      
    } catch (error: any) {
      console.error('❌ OTP send error:', error);
      return { success: false, error: error.message || 'SMS gönderilemedi' };
    }
  };

  const verifyOTP = async (phone: string, token: string) => {
    try {
      console.log('🔐 Verifying OTP for:', phone);
      
      // Telefon numarasını temizle ve formatla
      const cleanPhone = phone.replace(/\D/g, '');
      let formattedPhone = cleanPhone;
      
      if (cleanPhone.startsWith('90')) {
        formattedPhone = `+${cleanPhone}`;
      } else if (cleanPhone.startsWith('0')) {
        formattedPhone = `+90${cleanPhone.slice(1)}`;
      } else if (cleanPhone.startsWith('5')) {
        formattedPhone = `+90${cleanPhone}`;
      } else {
        formattedPhone = `+90${cleanPhone}`;
      }
      
      // OTP doğrulama
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: token,
        type: 'sms'
      });
      
      if (error) {
        console.error('❌ OTP verification error:', error);
        
        // Hata mesajlarını Türkçe'ye çevir
        let errorMessage = error.message;
        if (error.message.includes('Invalid token')) {
          errorMessage = 'Geçersiz kod. Lütfen doğru kodu girin.';
        } else if (error.message.includes('Token has expired')) {
          errorMessage = 'Kodun süresi dolmuş. Yeni kod talep edin.';
        } else if (error.message.includes('otp_expired')) {
          errorMessage = 'Kodun süresi dolmuş. Yeni kod talep edin.';
        } else if (error.message.includes('Too many attempts')) {
          errorMessage = 'Çok fazla yanlış deneme. Lütfen bekleyin.';
        }
        
        return { success: false, error: errorMessage };
      }
      
      if (data.user) {
        console.log('✅ OTP verification successful');
        
        // Telefon numarasını kayıtlı numaralar listesine ekle
        const registeredPhones = JSON.parse(localStorage.getItem('registered_phones') || '[]');
        const phoneNumber = cleanPhone.startsWith('90') ? cleanPhone.slice(2) : cleanPhone;
        
        if (!registeredPhones.includes(phoneNumber)) {
          registeredPhones.push(phoneNumber);
          localStorage.setItem('registered_phones', JSON.stringify(registeredPhones));
          console.log('📝 Phone number registered:', phoneNumber);
        }
        
        // Onboarding verilerini Supabase'e aktar (hata durumunda devam et)
        try {
          await transferOnboardingDataToSupabase(data.user.id, cleanPhone);
        } catch (transferError) {
          console.warn('⚠️ Data transfer failed, continuing:', transferError);
        }
        
        // Demo mode için localStorage'a kaydet
        localStorage.setItem('demo_user', JSON.stringify(data.user));
        localStorage.setItem('demo_authenticated', 'true');
        
        // Onboarding'i sıfırla ve başlat
        localStorage.removeItem('onboarding_completed');
        
        return { success: true };
      }
      
    } catch (error: unknown) {
      console.error('❌ OTP verification error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Doğrulama başarısız';
      return { success: false, error: errorMessage };
    }
  };

  const translateError = (errorMessage: string): string => {
    if (errorMessage.includes('Invalid token')) {
      return 'Geçersiz kod. Lütfen doğru kodu girin.';
    } else if (errorMessage.includes('Token has expired')) {
      return 'Kodun süresi dolmuş. Yeni kod talep edin.';
    } else if (errorMessage.includes('Too many attempts')) {
      return 'Çok fazla yanlış deneme. Lütfen bekleyin.';
    }
    return errorMessage;
  };

  // Onboarding verilerini Supabase'e aktar
  const transferOnboardingDataToSupabase = async (userId: string, phone: string) => {
    try {
      console.log('📊 Transferring onboarding data to Supabase for user:', userId);
      
      // Onboarding verilerini topla
      const onboardingData = loadOnboardingData();
      
      if (Object.keys(onboardingData).length === 0) {
        console.warn('⚠️ No onboarding data found');
        return;
      }
      
      // Profil verilerini hazırla - TÜM onboarding verilerini dahil et
      const profileData = {
        user_id: userId,
        first_name: onboardingData.name || 'Kullanıcı',
        last_name: onboardingData.lastName || null,
        birth_date: onboardingData.birthDate || '1995-01-01',
        gender: onboardingData.gender || 'erkek',
        city: onboardingData.city || 'İstanbul',
        height: onboardingData.height || null,
        weight: onboardingData.weight || null,
        phone: phone,
        email: onboardingData.email || null,
        profession: onboardingData.profession || null,
        bio: onboardingData.bio || null,
        education_level: onboardingData.education?.level || null,
        school_name: onboardingData.education?.school || null,
        graduation_year: onboardingData.education?.graduationYear || null,
        field_of_study: onboardingData.education?.field || null,
        work_status: onboardingData.career?.status || null,
        company_name: onboardingData.career?.company || null,
        job_title: onboardingData.career?.position || null,
        income_range: onboardingData.career?.income || null,
        work_experience: onboardingData.career?.experience || null,
        prayer_frequency: onboardingData.religiousValues?.prayerFrequency || 3,
        fasting_commitment: onboardingData.religiousValues?.fastingCommitment || 3,
        halal_food: onboardingData.religiousValues?.halalFood !== undefined ? onboardingData.religiousValues.halalFood : true,
        alcohol_tolerance: onboardingData.religiousValues?.alcoholTolerance || 0,
        smoking_tolerance: onboardingData.religiousValues?.smokingTolerance || 0,
        religious_education: onboardingData.religiousValues?.religiousEducation || false,
        hajj_umrah: onboardingData.religiousValues?.hajjUmrah || 'hayır',
        mosque_attendance: onboardingData.religiousValues?.mosqueAttendance || 3,
        family_structure: onboardingData.familyValues?.familyStructure || 'geleneksel',
        father_profession: onboardingData.familyValues?.fatherProfession || null,
        mother_status: onboardingData.familyValues?.motherStatus || null,
        siblings_count: onboardingData.familyValues?.siblingsCount || 0,
        family_income: onboardingData.familyValues?.familyIncome || null,
        family_education: onboardingData.familyValues?.familyEducation || null,
        marriage_approval: onboardingData.familyValues?.marriageApproval || false,
        hobbies: onboardingData.interests || [],
        sports_activity: onboardingData.lifestyle?.sportsActivity || null,
        social_media_usage: onboardingData.lifestyle?.socialMediaUsage || null,
        travel_frequency: onboardingData.lifestyle?.travelFrequency || null,
        reading_habits: onboardingData.lifestyle?.readingHabits || null,
        music_preferences: onboardingData.lifestyle?.musicPreference || [],
        movie_preferences: onboardingData.lifestyle?.moviePreference || [],
        marriage_timeline: onboardingData.expectations?.marriageTimeline || '1year',
        children_desire: onboardingData.expectations?.childrenDesire !== undefined ? onboardingData.expectations.childrenDesire : true,
        children_count: onboardingData.expectations?.childrenCount || 2,
        living_arrangement: onboardingData.expectations?.livingArrangement || 'separate',
        working_spouse: onboardingData.expectations?.workingSpouse !== undefined ? onboardingData.expectations.workingSpouse : true,
        financial_expectation: onboardingData.expectations?.financialExpectation || null,
        location_flexibility: onboardingData.expectations?.locationFlexibility || false,
        age_min: onboardingData.preferences?.ageRange?.min || 22,
        age_max: onboardingData.preferences?.ageRange?.max || 35,
        education_preferences: onboardingData.preferences?.education || [],
        profession_preferences: onboardingData.preferences?.professions || [],
        city_preferences: onboardingData.preferences?.cities || [],
        height_min: onboardingData.preferences?.heightRange?.min || null,
        height_max: onboardingData.preferences?.heightRange?.max || null,
        income_preferences: onboardingData.preferences?.incomePreferences || [],
        phone_verified: true,
        email_verified: false,
        identity_verified: false,
        face_verified: false,
        professional_verified: false,
        education_verified: false,
        reference_verified: false,
        behavior_score: 50,
        risk_score: 0,
        report_count: 0,
        block_count: 0,
        profile_status: 'active',
        profile_completion: calculateProfileCompletion(onboardingData),
        last_active: new Date().toISOString(),
        is_online: true
      };
      
      // Önce mevcut profil var mı kontrol et
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (existingProfile) {
        // Mevcut profili güncelle
        const { error: updateError } = await supabase
          .from('profiles')
          .update(profileData)
          .eq('user_id', userId);
        
        if (updateError) {
          console.error('❌ Profile update error:', updateError);
        } else {
          console.log('✅ Profile updated successfully');
        }
      } else {
        // Yeni profil oluştur
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([profileData]);
        
        if (insertError) {
          console.error('❌ Profile insert error:', insertError);
        } else {
          console.log('✅ Profile created successfully');
        }
      }
      
      // localStorage'ı da güncelle
      localStorage.setItem('current_user_profile', JSON.stringify(profileData));
      
    } catch (error) {
      console.error('❌ Error transferring onboarding data:', error);
    }
  };

  const createUserProfile = async (userId: string, phone: string) => {
    try {
      console.log('👤 Creating new user profile...');
      
      const cleanPhone = phone.replace(/\D/g, '');
      const phoneNumber = cleanPhone.startsWith('90') ? cleanPhone.slice(2) : cleanPhone;
      
      // Onboarding verilerini yükle
      const onboardingData = loadOnboardingData();
      
      const newProfile = {
        user_id: userId,
        first_name: onboardingData.name || 'Kullanıcı',
        birth_date: onboardingData.birthDate || '1995-01-01',
        gender: onboardingData.gender || 'erkek',
        city: onboardingData.city || 'İstanbul',
        height: onboardingData.height || null,
        bio: onboardingData.bio || '',
        profession: onboardingData.profession || '',
        education_level: onboardingData.education || 'lisans',
        prayer_frequency: onboardingData.religiousValues?.prayerFrequency || 3,
        fasting_commitment: onboardingData.religiousValues?.fastingCommitment || 3,
        halal_food: onboardingData.religiousValues?.halalFood || true,
        alcohol_tolerance: onboardingData.religiousValues?.alcoholTolerance || 0,
        family_structure: onboardingData.familyValues?.familyStructure || 'geleneksel',
        marriage_approval: onboardingData.familyValues?.marriageApproval || false,
        marriage_timeline: onboardingData.expectations?.marriageTimeline || '1year',
        children_desire: onboardingData.expectations?.childrenDesire || true,
        living_arrangement: onboardingData.expectations?.livingArrangement || 'separate',
        working_spouse: onboardingData.expectations?.workingSpouse || true,
        location_flexibility: onboardingData.expectations?.locationFlexibility || false,
        hobbies: onboardingData.interests || [],
        phone: phoneNumber,
        phone_verified: true,
        profile_status: 'active',
        profile_completion: calculateProfileCompletion(onboardingData),
        created_at: new Date().toISOString()
      };
      
      // localStorage'a kaydet
      localStorage.setItem(`user_${phoneNumber}`, JSON.stringify(newProfile));
      localStorage.setItem('current_user_profile', JSON.stringify(newProfile));
      
      console.log('✅ User profile created successfully');
      return newProfile;
    } catch (error: any) {
      console.error('❌ Profile creation failed:', error);
      throw error;
    }
  };

  // Onboarding verilerini yükle
  const loadOnboardingData = () => {
    try {
      console.log('📦 Loading onboarding data from localStorage...');
      
      const nameData = JSON.parse(localStorage.getItem('onboarding_name') || '{}');
      const genderData = JSON.parse(localStorage.getItem('onboarding_gender') || '{}');
      const locationData = JSON.parse(localStorage.getItem('onboarding_location') || '{}');
      const heightData = JSON.parse(localStorage.getItem('onboarding_height') || '{}');
      const emailData = localStorage.getItem('onboarding_email') || '';
      const purposeData = localStorage.getItem('onboarding_purpose') || '';
      const preferencesData = JSON.parse(localStorage.getItem('onboarding_preferences') || '{}');
      const interestsData = JSON.parse(localStorage.getItem('onboarding_interests') || '{}');
      const religiousData = JSON.parse(localStorage.getItem('onboarding_religious') || '{}');
      const familyData = JSON.parse(localStorage.getItem('onboarding_family') || '{}');
      const expectationsData = JSON.parse(localStorage.getItem('onboarding_expectations') || '{}');
      
      console.log('📊 Loading onboarding data:', {
        nameData,
        genderData,
        locationData,
        heightData,
        emailData,
        purposeData,
        preferencesData,
        interestsData,
        religiousData,
        familyData,
        expectationsData
      });
      
      // Safe data extraction with error handling
      const extractedData = {
        name: nameData?.firstName || null,
        lastName: nameData?.lastName || null,
        birthDate: null,
        age: nameData?.age || null,
        gender: genderData?.gender || null,
        city: locationData?.city || null,
        location: locationData || {},
        height: null,
        email: emailData || null,
        purpose: purposeData || null,
        education: {
          level: null,
          school: null,
          field: null,
          graduationYear: null
        },
        career: {
          status: null,
          company: null,
          position: null,
          income: null,
          experience: null
        },
        lifestyle: {
          sportsActivity: null,
          socialMediaUsage: null,
          travelFrequency: null,
          readingHabits: null,
          musicPreference: [],
          moviePreference: []
        },
        religiousValues: religiousData || {},
        familyValues: familyData || {},
        expectations: expectationsData || {},
        interests: interestsData?.selectedInterests || [],
        preferences: preferencesData || {}
      };
      
      // Safe birth date calculation
      try {
        if (nameData?.birthMonth && nameData?.birthDay && nameData?.birthYear) {
          extractedData.birthDate = `${nameData.birthYear}-${nameData.birthMonth.padStart(2, '0')}-${nameData.birthDay.padStart(2, '0')}`;
        }
      } catch (error) {
        console.warn('Birth date calculation error:', error);
      }
      
      // Safe height extraction
      try {
        if (heightData?.height && heightData.height !== 'skipped') {
          extractedData.height = parseInt(heightData.height);
        }
      } catch (error) {
        console.warn('Height extraction error:', error);
      }
      
      console.log('✅ Extracted onboarding data:', extractedData);
      return {
        ...extractedData,
        education: {
          ...extractedData.education,
          level: preferencesData?.education?.[0] || null
        }
      };
    } catch (error) {
      console.warn('Error loading onboarding data:', error);
      return {};
    }
  };

  // Profil tamamlama yüzdesini hesapla
  const calculateProfileCompletion = (data: any) => {
    let completion = 20; // Telefon doğrulama için base
    
    if (data.name) completion += 10;
    if (data.lastName) completion += 5;
    if (data.birthDate) completion += 10;
    if (data.gender) completion += 5;
    if (data.city) completion += 10;
    if (data.height) completion += 5;
    if (data.weight) completion += 3;
    if (data.email) completion += 5;
    if (data.purpose) completion += 5;
    if (data.education?.level) completion += 8;
    if (data.career?.status) completion += 5;
    if (data.religiousValues?.prayerFrequency) completion += 10;
    if (data.religiousValues?.fastingCommitment) completion += 5;
    if (data.religiousValues?.halalFood !== undefined) completion += 3;
    if (data.religiousValues?.alcoholTolerance !== undefined) completion += 3;
    if (data.religiousValues?.smokingTolerance !== undefined) completion += 3;
    if (data.religiousValues?.religiousEducation !== undefined) completion += 3;
    if (data.religiousValues?.hajjUmrah) completion += 3;
    if (data.religiousValues?.mosqueAttendance) completion += 3;
    if (data.familyValues?.familyStructure) completion += 10;
    if (data.familyValues?.fatherProfession) completion += 3;
    if (data.familyValues?.motherStatus) completion += 3;
    if (data.familyValues?.siblingsCount !== undefined) completion += 2;
    if (data.familyValues?.familyIncome) completion += 3;
    if (data.familyValues?.familyEducation) completion += 3;
    if (data.expectations?.marriageTimeline) completion += 10;
    if (data.expectations?.childrenDesire !== undefined) completion += 5;
    if (data.expectations?.childrenCount !== undefined) completion += 3;
    if (data.expectations?.livingArrangement) completion += 5;
    if (data.expectations?.workingSpouse !== undefined) completion += 3;
    if (data.expectations?.locationFlexibility !== undefined) completion += 3;
    if (data.interests?.length > 0) completion += 5;
    if (data.preferences?.ageRange) completion += 5;
    if (data.preferences?.education?.length > 0) completion += 3;
    if (data.preferences?.professions?.length > 0) completion += 3;
    if (data.preferences?.cities?.length > 0) completion += 3;
    
    return Math.min(100, completion);
  };

  // Kullanıcı profilini yükle
  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (profile) {
        localStorage.setItem('current_user_profile', JSON.stringify(profile));
        console.log('✅ User profile loaded from database');
      } else if (error) {
        console.warn('⚠️ Profile not found in database, using localStorage');
        // Fallback to localStorage profile
        const localProfile = localStorage.getItem('current_user_profile');
        if (!localProfile) {
          // Create profile from onboarding data
          await createUserProfile(userId, '');
        }
      }
    } catch (error) {
      console.warn('⚠️ Error loading profile, using fallback:', error);
    }
  };

  const signUp = async (email: string, password: string, phone: string, photos: File[] = []) => {
    try {
      console.log('🔐 Starting signup process...');
      
      // Demo mode için direkt başarılı dön
      return { success: true };

    } catch (error: any) {
      console.error('❌ Signup error:', error);
      
      return { success: false, error: error.message || 'Kayıt işlemi başarısız' };
    }
  };

  const createProfile = async (userId: string, phone: string) => {
    try {
      console.log('👤 Creating profile for user:', userId);
      
      // Telefon numarasından sadece rakamları al
      const cleanPhone = phone.replace(/\D/g, '');
      
      // Create profile in Supabase
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert([{
          user_id: userId,
          first_name: 'Kullanıcı',
          phone: cleanPhone.startsWith('90') ? cleanPhone.slice(2) : cleanPhone,
          birth_date: '1995-01-01',
          gender: 'erkek',
          city: 'İstanbul',
          phone_verified: true,
          profile_status: 'active',
          profile_completion: 20
        }])
        .select()
        .single();

      if (profileError) {
        console.error('❌ Profile creation error:', profileError);
        // Fallback to localStorage if Supabase fails
        const demoProfile = {
          user_id: userId,
          first_name: 'Kullanıcı',
          phone: cleanPhone.startsWith('90') ? cleanPhone.slice(2) : cleanPhone,
          birth_date: '1995-01-01',
          gender: 'erkek',
          city: 'İstanbul',
          phone_verified: true,
          profile_status: 'active'
        };
        localStorage.setItem('demo_profile', JSON.stringify(demoProfile));
        return { success: true };
      }
      
      console.log('✅ Profile created successfully');
      return { success: true };
    } catch (error: any) {
      console.error('❌ Profile creation exception:', error);
      // Fallback to demo mode if error occurs
      const demoProfile = {
        user_id: userId,
        first_name: 'Kullanıcı',
        phone: phone.replace(/\D/g, ''),
        birth_date: '1995-01-01',
        gender: 'erkek',
        city: 'İstanbul',
        phone_verified: true,
        profile_status: 'active'
      };
      localStorage.setItem('demo_profile', JSON.stringify(demoProfile));
      return { success: true };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('🔐 Starting signin process...');
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('❌ Signin error:', error);
        return { success: false, error: error.message };
      }

      console.log('✅ Signin successful');
      return { success: true };
    } catch (error: any) {
      console.error('❌ Signin error:', error);
      return { success: false, error: error.message };
    }
  };

  const signInWithPhone = async (email: string, password: string) => {
    try {
      console.log('🔐 Verifying phone with OTP...');
      
      // Phone ile giriş için OTP doğrulama
      const cleanPhone = email.replace(/\D/g, '');
      let formattedPhone = cleanPhone;
      
      if (cleanPhone.startsWith('90')) {
        formattedPhone = `+${cleanPhone}`;
      } else if (cleanPhone.startsWith('0')) {
        formattedPhone = `+90${cleanPhone.slice(1)}`;
      } else if (cleanPhone.startsWith('5')) {
        formattedPhone = `+90${cleanPhone}`;
      } else {
        formattedPhone = `+90${cleanPhone}`;
      }
      
      console.log('📱 Signing in with phone:', formattedPhone);
      
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: password,
        type: 'sms'
      });
      
      if (error) {
        console.error('❌ Phone signin error:', error);
        
        // Hata mesajlarını Türkçe'ye çevir
        let errorMessage = error.message;
        if (error.message.includes('Invalid token')) {
          errorMessage = 'Geçersiz kod. Lütfen doğru kodu girin.';
        } else if (error.message.includes('Token has expired')) {
          errorMessage = 'Kodun süresi dolmuş. Yeni kod talep edin.';
        } else if (error.message.includes('User not found')) {
          errorMessage = 'Bu telefon numarası ile kayıtlı hesap bulunamadı. Lütfen kayıt olun.';
        }
        
        return { success: false, error: errorMessage };
      }
      
      if (data.user) {
        console.log('✅ Phone signin successful');
        
        // Demo mode için localStorage'a kaydet
        localStorage.setItem('demo_user', JSON.stringify(data.user));
        localStorage.setItem('demo_authenticated', 'true');
        
        // Profil verilerini yükle
        try {
          await loadUserProfile(data.user.id);
        } catch (profileError) {
          console.warn('⚠️ Profile load failed, continuing:', profileError);
        }
        
        return { success: true };
      }
      
      return { success: false, error: 'Giriş başarısız' };
      
    } catch (error: any) {
      console.error('❌ Phone verification error:', error);
      return { success: false, error: error.message };
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('❌ Sign out error:', error);
    } else {
      console.log('✅ Signed out successfully');
      setUser(null);
      setSession(null);
    }
  };

  const updateProfile = async (updates: any) => {
    try {
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signInWithPhone,
    signOut,
    updateProfile,
    sendOTP,
    verifyOTP
  };
};

export { AuthContext };