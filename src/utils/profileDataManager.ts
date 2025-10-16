// Profile Data Manager - Onboarding verilerini profil sistemine entegre eder
export interface OnboardingData {
  name?: string;
  birthDate?: string;
  age?: number;
  gender?: string;
  city?: string;
  height?: number;
  email?: string;
  photos?: any[];
  religiousValues?: {
    prayerFrequency?: number;
    fastingCommitment?: number;
    halalFood?: boolean;
    alcoholTolerance?: number;
    mosqueAttendance?: number;
    religiousEducation?: boolean;
  };
  familyValues?: {
    familyStructure?: string;
    fatherProfession?: string;
    motherStatus?: string;
    siblingsCount?: number;
    familyIncome?: string;
    marriageApproval?: boolean;
  };
  expectations?: {
    marriageTimeline?: string;
    childrenDesire?: boolean;
    childrenCount?: number;
    livingArrangement?: string;
    workingSpouse?: boolean;
    locationFlexibility?: boolean;
    marriageHistory?: string;
  };
  interests?: string[];
  preferences?: {
    ageRange?: { min: number; max: number };
    education?: string[];
    professions?: string[];
    cities?: string[];
  };
}

export class ProfileDataManager {
  // Onboarding verilerini topla
  static collectOnboardingData(): OnboardingData {
    try {
      console.log('📊 Collecting onboarding data from localStorage...');
      
      const nameData = this.safeParseJSON('onboarding_name');
      const genderData = this.safeParseJSON('onboarding_gender');
      const locationData = this.safeParseJSON('onboarding_location');
      const heightData = this.safeParseJSON('onboarding_height');
      const emailData = localStorage.getItem('onboarding_email') || '';
      const religiousData = this.safeParseJSON('onboarding_religious');
      const familyData = this.safeParseJSON('onboarding_family');
      const expectationsData = this.safeParseJSON('onboarding_expectations');
      const interestsData = this.safeParseJSON('onboarding_interests');
      const preferencesData = this.safeParseJSON('onboarding_preferences');
      
      console.log('📝 Raw onboarding data:', {
        nameData,
        genderData,
        locationData,
        heightData,
        emailData,
        religiousData,
        familyData,
        expectationsData,
        interestsData,
        preferencesData
      });
      
      const collectedData = {
        name: nameData?.firstName,
        birthDate: nameData?.birthMonth && nameData?.birthDay && nameData?.birthYear 
          ? `${nameData.birthYear}-${nameData.birthMonth.padStart(2, '0')}-${nameData.birthDay.padStart(2, '0')}`
          : undefined,
        age: nameData?.age,
        gender: genderData?.gender,
        city: locationData?.city,
        height: heightData?.height !== 'skipped' ? parseInt(heightData?.height) : undefined,
        email: emailData,
        religiousValues: religiousData,
        familyValues: familyData,
        expectations: expectationsData,
        interests: interestsData?.selectedInterests || [],
        preferences: preferencesData
      };
      
      console.log('✅ Collected onboarding data:', collectedData);
      return collectedData;
      
    } catch (error) {
      console.error('Error collecting onboarding data:', error);
      return {};
    }
  }

  // Güvenli JSON parse
  private static safeParseJSON(key: string): any {
    try {
      const data = localStorage.getItem(key);
      console.log(`📦 Loading ${key}:`, data);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.warn(`Error parsing ${key}:`, error);
      return {};
    }
  }

  // Profil tamamlama yüzdesini hesapla
  static calculateProfileCompletion(data: OnboardingData): number {
    let completion = 20; // Telefon doğrulama için base
    
    if (data.name) completion += 10;
    if (data.birthDate) completion += 10;
    if (data.gender) completion += 5;
    if (data.city) completion += 10;
    if (data.height) completion += 5;
    if (data.email) completion += 5;
    if (data.religiousValues?.prayerFrequency) completion += 10;
    if (data.religiousValues?.fastingCommitment) completion += 5;
    if (data.religiousValues?.halalFood !== undefined) completion += 5;
    if (data.familyValues?.familyStructure) completion += 10;
    if (data.familyValues?.marriageApproval !== undefined) completion += 5;
    if (data.expectations?.marriageTimeline) completion += 10;
    if (data.expectations?.childrenDesire !== undefined) completion += 5;
    if (data.interests && data.interests.length > 0) completion += 5;
    
    return Math.min(100, completion);
  }

  // Profil verilerini Supabase formatına çevir
  static convertToSupabaseProfile(data: OnboardingData, userId: string): any {
    return {
      user_id: userId,
      first_name: data.name || 'Kullanıcı',
      birth_date: data.birthDate || '1995-01-01',
      gender: data.gender || 'erkek',
      city: data.city || 'İstanbul',
      height: data.height || null,
      email: data.email || null,
      profession: 'Mühendis', // Default
      bio: 'Aileme değer veren, dini hassasiyetleri olan biriyim.',
      education_level: 'lisans',
      prayer_frequency: data.religiousValues?.prayerFrequency || 3,
      fasting_commitment: data.religiousValues?.fastingCommitment || 3,
      halal_food: data.religiousValues?.halalFood !== undefined ? data.religiousValues.halalFood : true,
      alcohol_tolerance: data.religiousValues?.alcoholTolerance || 0,
      religious_education: data.religiousValues?.religiousEducation || false,
      family_structure: data.familyValues?.familyStructure || 'geleneksel',
      father_profession: data.familyValues?.fatherProfession || null,
      mother_status: data.familyValues?.motherStatus || null,
      siblings_count: data.familyValues?.siblingsCount || 0,
      family_income: data.familyValues?.familyIncome || null,
      marriage_approval: data.familyValues?.marriageApproval || false,
      marriage_timeline: data.expectations?.marriageTimeline || '1year',
      children_desire: data.expectations?.childrenDesire !== undefined ? data.expectations.childrenDesire : true,
      children_count: data.expectations?.childrenCount || 2,
      living_arrangement: data.expectations?.livingArrangement || 'separate',
      working_spouse: data.expectations?.workingSpouse !== undefined ? data.expectations.workingSpouse : true,
      location_flexibility: data.expectations?.locationFlexibility || false,
      hobbies: data.interests || [],
      age_min: data.preferences?.ageRange?.min || 22,
      age_max: data.preferences?.ageRange?.max || 35,
      education_preferences: data.preferences?.education || [],
      profession_preferences: data.preferences?.professions || [],
      city_preferences: data.preferences?.cities || [],
      phone_verified: true,
      profile_status: 'active',
      profile_completion: this.calculateProfileCompletion(data),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  // Onboarding verilerini temizle
  static clearOnboardingData(): void {
    try {
      const onboardingKeys = [
        'onboarding_location',
        'onboarding_name',
        'onboarding_gender',
        'onboarding_height',
        'onboarding_email',
        'onboarding_purpose',
        'onboarding_preferences',
        'onboarding_interests',
        'onboarding_religious',
        'onboarding_family',
        'onboarding_expectations'
      ];
      
      onboardingKeys.forEach(key => {
        localStorage.removeItem(key);
      });
      
      console.log('✅ Onboarding data cleared');
    } catch (error) {
      console.warn('Error clearing onboarding data:', error);
    }
  }

  // Profil verilerini localStorage'dan yükle
  static loadProfileFromStorage(): any {
    try {
      const currentProfile = localStorage.getItem('current_user_profile');
      if (currentProfile) {
        return JSON.parse(currentProfile);
      }
      
      // Fallback: onboarding verilerinden profil oluştur
      const onboardingData = this.collectOnboardingData();
      if (Object.keys(onboardingData).length > 0) {
        const profile = this.convertToSupabaseProfile(onboardingData, 'demo-user');
        localStorage.setItem('current_user_profile', JSON.stringify(profile));
        return profile;
      }
      
      return null;
    } catch (error) {
      console.error('Error loading profile from storage:', error);
      return null;
    }
  }

  // Profil verilerini kaydet
  static saveProfileToStorage(profileData: any): void {
    try {
      localStorage.setItem('current_user_profile', JSON.stringify(profileData));
      localStorage.setItem('profile_form_data', JSON.stringify({
        name: profileData.first_name,
        age: profileData.birth_date ? this.calculateAge(profileData.birth_date) : "28",
        city: profileData.city,
        profession: profileData.profession,
        bio: profileData.bio,
        marriagePlan: profileData.marriage_timeline,
        children: profileData.children_desire ? "İstiyorum" : "İstemiyorum",
        familyType: profileData.family_structure,
        education: profileData.education_level,
        religiousLevel: profileData.prayer_frequency,
        gender: profileData.gender,
        previousMarriage: "Hayır"
      }));
      
      console.log('✅ Profile data saved to storage');
    } catch (error) {
      console.error('Error saving profile to storage:', error);
    }
  }

  // Yaş hesaplama
  private static calculateAge(birthDate: string): string {
    try {
      const birth = new Date(birthDate);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      
      return age.toString();
    } catch (error) {
      return "28";
    }
  }
}