import React from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Share } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Welcome = () => {
  const navigate = useNavigate();

  // Sayfa yüklendiğinde en üste scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Onboarding verilerini yükle
  const loadOnboardingData = () => {
    try {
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
      
      return {
        name: nameData.firstName,
        lastName: nameData.lastName,
        birthDate: nameData.birthMonth && nameData.birthDay && nameData.birthYear 
          ? `${nameData.birthYear}-${nameData.birthMonth.padStart(2, '0')}-${nameData.birthDay.padStart(2, '0')}`
          : null,
        age: nameData.age,
        gender: genderData.gender,
        city: locationData.city,
        location: locationData,
        height: heightData.height !== 'skipped' ? parseInt(heightData.height) : null,
        email: emailData,
        purpose: purposeData,
        education: {
          level: preferencesData.education?.[0] || null,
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
        religiousValues: religiousData,
        familyValues: familyData,
        expectations: expectationsData,
        interests: interestsData.selectedInterests || [],
        preferences: preferencesData
      };
    } catch (error) {
      console.warn('Error loading onboarding data:', error);
      return {};
    }
  };

  // Onboarding verilerini Supabase'e aktar
  const transferOnboardingDataToSupabase = async (userId: string, cleanPhone: string) => {
    try {
      console.log('📊 Final transfer of onboarding data to Supabase for user:', userId);
      
      const onboardingData = loadOnboardingData();
      
      if (Object.keys(onboardingData).length === 0) {
        console.warn('⚠️ No onboarding data found for final transfer');
        return;
      }
      
      // Profil verilerini hazırla - TÜM onboarding verilerini dahil et
      const profileData = {
        first_name: onboardingData.name || 'Kullanıcı',
        last_name: onboardingData.lastName || null,
        birth_date: onboardingData.birthDate || '1995-01-01',
        gender: onboardingData.gender || 'erkek',
        city: onboardingData.city || 'İstanbul',
        height: onboardingData.height || null,
        weight: onboardingData.weight || null,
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
        prayer_frequency: onboardingData.religiousValues?.prayerFrequency || null,
        fasting_commitment: onboardingData.religiousValues?.fastingCommitment || null,
        halal_food: onboardingData.religiousValues?.halalFood,
        alcohol_tolerance: onboardingData.religiousValues?.alcoholTolerance || null,
        smoking_tolerance: onboardingData.religiousValues?.smokingTolerance || null,
        religious_education: onboardingData.religiousValues?.religiousEducation,
        hajj_umrah: onboardingData.religiousValues?.hajjUmrah || null,
        mosque_attendance: onboardingData.religiousValues?.mosqueAttendance || null,
        family_structure: onboardingData.familyValues?.familyStructure || null,
        father_profession: onboardingData.familyValues?.fatherProfession || null,
        mother_status: onboardingData.familyValues?.motherStatus || null,
        siblings_count: onboardingData.familyValues?.siblingsCount || null,
        family_income: onboardingData.familyValues?.familyIncome || null,
        family_education: onboardingData.familyValues?.familyEducation || null,
        marriage_approval: onboardingData.familyValues?.marriageApproval,
        hobbies: onboardingData.interests || [],
        sports_activity: onboardingData.lifestyle?.sportsActivity || null,
        social_media_usage: onboardingData.lifestyle?.socialMediaUsage || null,
        travel_frequency: onboardingData.lifestyle?.travelFrequency || null,
        reading_habits: onboardingData.lifestyle?.readingHabits || null,
        music_preferences: onboardingData.lifestyle?.musicPreference || [],
        movie_preferences: onboardingData.lifestyle?.moviePreference || [],
        marriage_timeline: onboardingData.expectations?.marriageTimeline || null,
        children_desire: onboardingData.expectations?.childrenDesire,
        children_count: onboardingData.expectations?.childrenCount || null,
        living_arrangement: onboardingData.expectations?.livingArrangement || null,
        working_spouse: onboardingData.expectations?.workingSpouse,
        financial_expectation: onboardingData.expectations?.financialExpectation || null,
        location_flexibility: onboardingData.expectations?.locationFlexibility,
        age_min: onboardingData.preferences?.ageRange?.min || null,
        age_max: onboardingData.preferences?.ageRange?.max || null,
        education_preferences: onboardingData.preferences?.education || [],
        profession_preferences: onboardingData.preferences?.professions || [],
        city_preferences: onboardingData.preferences?.cities || [],
        height_min: onboardingData.preferences?.heightRange?.min || null,
        height_max: onboardingData.preferences?.heightRange?.max || null,
        income_preferences: onboardingData.preferences?.incomePreferences || [],
        updated_at: new Date().toISOString()
      };
      
      // Mevcut profili güncelle
      const { error: updateError } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('user_id', userId);
      
      if (updateError) {
        console.error('❌ Final profile update error:', updateError);
      } else {
        console.log('✅ Final profile update successful');
      }
      
    } catch (error) {
      console.error('❌ Error in final data transfer:', error);
    }
  };

  const handleStartConnecting = () => {
    // Onboarding tamamlandı olarak işaretle ve discover'a git
    localStorage.setItem('onboarding_completed', 'true');
    
    console.log('✅ Onboarding completed, transferring final data to Supabase');
    
    // Son kez veri aktarımını kontrol et
    const checkAndTransferData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Onboarding verilerini tekrar aktar
          const onboardingData = loadOnboardingData();
          if (Object.keys(onboardingData).length > 0) {
            await transferOnboardingDataToSupabase(user.id, '');
            console.log('✅ Final data transfer completed');
          }
        }
      } catch (error) {
        console.warn('⚠️ Final data transfer failed:', error);
      }
    };
    
    checkAndTransferData();
    
    navigate('/discover');
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      {/* Header - Bumble Style */}
      <div className="px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Vera</h1>
        <button className="p-2">
          <MoreHorizontal className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Background Image - Full Screen */}
      <div className="absolute inset-0 top-16">
        <img
          src="https://images.pexels.com/photos/3762881/pexels-photo-3762881.jpeg"
          alt="Welcome"
          className="w-full h-full object-cover rounded-t-3xl"
        />
        <div className="absolute top-4 right-4 w-10 h-10 bg-black bg-opacity-30 rounded-full flex items-center justify-center">
          <Share className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Bottom Modal - Bumble Style */}
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl px-6 py-8">
        {/* Icon - Bumble Net Style */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 relative">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Net pattern */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#FCD34D" strokeWidth="2"/>
              <circle cx="50" cy="50" r="30" fill="none" stroke="#FCD34D" strokeWidth="2"/>
              <circle cx="50" cy="50" r="20" fill="none" stroke="#FCD34D" strokeWidth="2"/>
              <line x1="10" y1="50" x2="90" y2="50" stroke="#FCD34D" strokeWidth="2"/>
              <line x1="50" y1="10" x2="50" y2="90" stroke="#FCD34D" strokeWidth="2"/>
              <line x1="25" y1="25" x2="75" y2="75" stroke="#FCD34D" strokeWidth="2"/>
              <line x1="75" y1="25" x2="25" y2="75" stroke="#FCD34D" strokeWidth="2"/>
              {/* Hearts */}
              <circle cx="35" cy="35" r="4" fill="#FCD34D"/>
              <circle cx="65" cy="35" r="4" fill="#FCD34D"/>
              <circle cx="50" cy="65" r="4" fill="#FCD34D"/>
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
          Hayat arkadaşını bulma zamanı
        </h2>

        {/* Description */}
        <p className="text-gray-600 text-center text-lg leading-relaxed mb-8">
          Değerli insanlarla tanışmaya hazır mısınız? Ortak değerleri paylaşan, 
          evlilik odaklı kişilerle anlamlı bağlantılar kuracaksınız.
        </p>

        {/* Start Button - Bumble Style */}
        <button
          onClick={handleStartConnecting}
          className="w-full bg-gray-900 text-white py-4 rounded-full text-lg font-semibold hover:bg-gray-800 transition-colors"
        >
          Bağlantı kurmaya başla
        </button>
      </div>
    </div>
  );
};

export default Welcome;