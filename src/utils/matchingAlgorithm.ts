// Gelişmiş Eşleşme Algoritması - Hayırlısı Dating App
// Bu algoritma kullanıcıların girdiği tüm bilgileri analiz ederek uyumluluk hesaplar

export interface ActiveMatch {
  id: string;
  userId: string;
  matchedUserId: string;
  status: 'active' | 'completed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
  reason?: string;
}

export interface ActiveMatch {
  id: string;
  userId: string;
  matchedUserId: string;
  status: 'active' | 'completed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
  reason?: string;
}

export interface UserProfile {
  id: number;
  personalInfo: {
    age: number;
    city: string;
    profession: string;
    education: string;
    income: string;
    height: number;
    weight: number;
  };
  religiousValues: {
    prayerFrequency: number; // 1-5 skala
    fastingCommitment: number; // 1-5 skala
    halalFood: boolean;
    alcoholTolerance: number; // 0-3 (0: hiç, 3: toleranslı)
    smokingTolerance: number; // 0-3
    religiousEducation: boolean;
    hajjUmrah: boolean;
    mosqueeAttendance: number; // 1-5
  };
  familyValues: {
    familyStructure: 'muhafazakar' | 'geleneksel' | 'modern';
    parentsProfession: string[];
    siblingsCount: number;
    familyIncome: string;
    familyEducation: string;
    marriageApproval: boolean;
  };
  lifestyle: {
    hobbies: string[];
    sportsActivity: number; // 1-5
    socialMediaUsage: number; // 1-5
    travelFrequency: number; // 1-5
    readingHabits: number; // 1-5
    musicPreference: string[];
    moviePreference: string[];
  };
  expectations: {
    marriageTimeline: '6months' | '1year' | '2years';
    childrenDesire: boolean;
    childrenCount: number;
    livingArrangement: 'separate' | 'withFamily' | 'flexible';
    workingSpouse: boolean;
    financialExpectation: string;
    locationFlexibility: boolean;
  };
  preferences: {
    ageRange: { min: number; max: number };
    educationPreference: string[];
    professionPreference: string[];
    cityPreference: string[];
    heightPreference: { min: number; max: number };
    incomePreference: string[];
  };
}

export class MatchingAlgorithm {
  // Aktif eşleşme kontrolü
  static hasActiveMatch(userId: string, activeMatches: ActiveMatch[]): boolean {
    return activeMatches.some(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    );
  }
  
  // Yeni eşleşme yapabilir mi kontrolü
  static canCreateNewMatch(userId: string, activeMatches: ActiveMatch[]): {
    canMatch: boolean;
    reason?: string;
    activeMatchId?: string;
  } {
    const activeMatch = activeMatches.find(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    );
    
    if (activeMatch) {
      const otherUserId = activeMatch.userId === userId ? activeMatch.matchedUserId : activeMatch.userId;
      return {
        canMatch: false,
        reason: `Aktif eşleşmeniz var. Önce mevcut eşleşmeyi tamamlayın.`,
        activeMatchId: activeMatch.id
      };
    }
    
    return { canMatch: true };
  }
  
  // Eşleşme tamamlama
  static completeMatch(matchId: string, reason: 'success' | 'incompatible' | 'user_cancelled'): ActiveMatch {
    return {
      id: matchId,
      userId: '',
      matchedUserId: '',
      status: 'completed',
      startedAt: new Date(),
      completedAt: new Date(),
      reason: reason
    };
  }
  
  // Aktif eşleşme kontrolü
  static hasActiveMatch(userId: string, activeMatches: ActiveMatch[]): boolean {
    return activeMatches.some(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    );
  }
  
  // Yeni eşleşme yapabilir mi kontrolü
  static canCreateNewMatch(userId: string, activeMatches: ActiveMatch[]): {
    canMatch: boolean;
    reason?: string;
    activeMatchId?: string;
  } {
    const activeMatch = activeMatches.find(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    );
    
    if (activeMatch) {
      const otherUserId = activeMatch.userId === userId ? activeMatch.matchedUserId : activeMatch.userId;
      return {
        canMatch: false,
        reason: `Aktif eşleşmeniz var. Önce mevcut eşleşmeyi tamamlayın.`,
        activeMatchId: activeMatch.id
      };
    }
    
    return { canMatch: true };
  }
  
  // Eşleşme tamamlama
  static completeMatch(matchId: string, reason: 'success' | 'incompatible' | 'user_cancelled'): ActiveMatch {
    return {
      id: matchId,
      userId: '',
      matchedUserId: '',
      status: 'completed',
      startedAt: new Date(),
      completedAt: new Date(),
      reason: reason
    };
  }
  
  // Ana uyumluluk hesaplama fonksiyonu
  static calculateCompatibility(user1: UserProfile, user2: UserProfile): number {
    const weights = {
      demographic: 0.20,      // Yaş, şehir, eğitim uyumu
      religious: 0.30,        // Dini değerler uyumu (en önemli)
      family: 0.25,          // Aile değerleri uyumu
      lifestyle: 0.15,       // Yaşam tarzı uyumu
      expectations: 0.10     // Gelecek beklentileri uyumu
    };

    const demographicScore = this.calculateDemographicCompatibility(user1, user2);
    const religiousScore = this.calculateReligiousCompatibility(user1, user2);
    const familyScore = this.calculateFamilyCompatibility(user1, user2);
    const lifestyleScore = this.calculateLifestyleCompatibility(user1, user2);
    const expectationsScore = this.calculateExpectationsCompatibility(user1, user2);

    const totalScore = 
      (demographicScore * weights.demographic) +
      (religiousScore * weights.religious) +
      (familyScore * weights.family) +
      (lifestyleScore * weights.lifestyle) +
      (expectationsScore * weights.expectations);

    return Math.round(totalScore);
  }

  // Demografik uyumluluk (yaş, eğitim, meslek, şehir)
  private static calculateDemographicCompatibility(user1: UserProfile, user2: UserProfile): number {
    let score = 0;
    let factors = 0;

    // Yaş uyumu
    const ageDiff = Math.abs(user1.personalInfo.age - user2.personalInfo.age);
    if (ageDiff <= 2) score += 100;
    else if (ageDiff <= 5) score += 80;
    else if (ageDiff <= 8) score += 60;
    else score += 30;
    factors++;

    // Şehir uyumu
    if (user1.personalInfo.city === user2.personalInfo.city) {
      score += 100;
    } else {
      // Yakın şehirler için bonus
      const nearCities = this.getNearCities(user1.personalInfo.city);
      if (nearCities.includes(user2.personalInfo.city)) {
        score += 70;
      } else {
        score += 40;
      }
    }
    factors++;

    // Eğitim seviyesi uyumu
    const educationLevels = ['lise', 'önlisans', 'lisans', 'yükseklisans', 'doktora'];
    const edu1Index = educationLevels.indexOf(user1.personalInfo.education.toLowerCase());
    const edu2Index = educationLevels.indexOf(user2.personalInfo.education.toLowerCase());
    const eduDiff = Math.abs(edu1Index - edu2Index);
    
    if (eduDiff === 0) score += 100;
    else if (eduDiff === 1) score += 80;
    else if (eduDiff === 2) score += 60;
    else score += 40;
    factors++;

    // Gelir uyumu
    const incomeCompatibility = this.calculateIncomeCompatibility(
      user1.personalInfo.income, 
      user2.personalInfo.income
    );
    score += incomeCompatibility;
    factors++;

    return score / factors;
  }

  // Dini değerler uyumu (en kritik faktör)
  private static calculateReligiousCompatibility(user1: UserProfile, user2: UserProfile): number {
    let score = 0;
    let factors = 0;

    // Namaz kılma sıklığı uyumu
    const prayerDiff = Math.abs(user1.religiousValues.prayerFrequency - user2.religiousValues.prayerFrequency);
    if (prayerDiff === 0) score += 100;
    else if (prayerDiff === 1) score += 80;
    else if (prayerDiff === 2) score += 60;
    else score += 30;
    factors++;

    // Oruç tutma uyumu
    const fastingDiff = Math.abs(user1.religiousValues.fastingCommitment - user2.religiousValues.fastingCommitment);
    if (fastingDiff === 0) score += 100;
    else if (fastingDiff === 1) score += 75;
    else score += 40;
    factors++;

    // Helal gıda tercihi
    if (user1.religiousValues.halalFood === user2.religiousValues.halalFood) {
      score += user1.religiousValues.halalFood ? 100 : 80;
    } else {
      score += 30;
    }
    factors++;

    // Alkol toleransı
    const alcoholDiff = Math.abs(user1.religiousValues.alcoholTolerance - user2.religiousValues.alcoholTolerance);
    if (alcoholDiff === 0) score += 100;
    else if (alcoholDiff === 1) score += 70;
    else score += 40;
    factors++;

    // Sigara toleransı
    const smokingDiff = Math.abs(user1.religiousValues.smokingTolerance - user2.religiousValues.smokingTolerance);
    if (smokingDiff === 0) score += 100;
    else if (smokingDiff === 1) score += 70;
    else score += 40;
    factors++;

    // Cami katılımı
    const mosqueDiff = Math.abs(user1.religiousValues.mosqueeAttendance - user2.religiousValues.mosqueeAttendance);
    if (mosqueDiff <= 1) score += 100;
    else if (mosqueDiff <= 2) score += 75;
    else score += 50;
    factors++;

    return score / factors;
  }

  // Aile değerleri uyumu
  private static calculateFamilyCompatibility(user1: UserProfile, user2: UserProfile): number {
    let score = 0;
    let factors = 0;

    // Aile yapısı uyumu
    if (user1.familyValues.familyStructure === user2.familyValues.familyStructure) {
      score += 100;
    } else {
      const structureCompatibility = this.getFamilyStructureCompatibility(
        user1.familyValues.familyStructure,
        user2.familyValues.familyStructure
      );
      score += structureCompatibility;
    }
    factors++;

    // Aile gelir seviyesi uyumu
    const familyIncomeScore = this.calculateIncomeCompatibility(
      user1.familyValues.familyIncome,
      user2.familyValues.familyIncome
    );
    score += familyIncomeScore;
    factors++;

    // Aile eğitim seviyesi uyumu
    const familyEducationScore = this.calculateEducationCompatibility(
      user1.familyValues.familyEducation,
      user2.familyValues.familyEducation
    );
    score += familyEducationScore;
    factors++;

    // Evlilik onayı
    if (user1.familyValues.marriageApproval && user2.familyValues.marriageApproval) {
      score += 100;
    } else if (user1.familyValues.marriageApproval || user2.familyValues.marriageApproval) {
      score += 70;
    } else {
      score += 40;
    }
    factors++;

    return score / factors;
  }

  // Yaşam tarzı uyumu
  private static calculateLifestyleCompatibility(user1: UserProfile, user2: UserProfile): number {
    let score = 0;
    let factors = 0;

    // Ortak hobiler
    const commonHobbies = user1.lifestyle.hobbies.filter(hobby => 
      user2.lifestyle.hobbies.includes(hobby)
    );
    const hobbyScore = (commonHobbies.length / Math.max(user1.lifestyle.hobbies.length, user2.lifestyle.hobbies.length)) * 100;
    score += hobbyScore;
    factors++;

    // Spor aktivitesi uyumu
    const sportsDiff = Math.abs(user1.lifestyle.sportsActivity - user2.lifestyle.sportsActivity);
    if (sportsDiff <= 1) score += 100;
    else if (sportsDiff <= 2) score += 75;
    else score += 50;
    factors++;

    // Sosyal medya kullanımı uyumu
    const socialMediaDiff = Math.abs(user1.lifestyle.socialMediaUsage - user2.lifestyle.socialMediaUsage);
    if (socialMediaDiff <= 1) score += 100;
    else if (socialMediaDiff <= 2) score += 80;
    else score += 60;
    factors++;

    // Okuma alışkanlığı uyumu
    const readingDiff = Math.abs(user1.lifestyle.readingHabits - user2.lifestyle.readingHabits);
    if (readingDiff <= 1) score += 100;
    else if (readingDiff <= 2) score += 80;
    else score += 60;
    factors++;

    return score / factors;
  }

  // Gelecek beklentileri uyumu
  private static calculateExpectationsCompatibility(user1: UserProfile, user2: UserProfile): number {
    let score = 0;
    let factors = 0;

    // Evlilik zaman çizelgesi uyumu
    const timelineCompatibility = this.getTimelineCompatibility(
      user1.expectations.marriageTimeline,
      user2.expectations.marriageTimeline
    );
    score += timelineCompatibility;
    factors++;

    // Çocuk isteme uyumu
    if (user1.expectations.childrenDesire === user2.expectations.childrenDesire) {
      score += 100;
      
      // Çocuk sayısı uyumu (eğer ikisi de çocuk istiyorsa)
      if (user1.expectations.childrenDesire) {
        const childrenDiff = Math.abs(user1.expectations.childrenCount - user2.expectations.childrenCount);
        if (childrenDiff === 0) score += 100;
        else if (childrenDiff === 1) score += 80;
        else score += 60;
        factors++;
      }
    } else {
      score += 20;
    }
    factors++;

    // Yaşam düzeni tercihi
    if (user1.expectations.livingArrangement === user2.expectations.livingArrangement) {
      score += 100;
    } else if (user1.expectations.livingArrangement === 'flexible' || user2.expectations.livingArrangement === 'flexible') {
      score += 80;
    } else {
      score += 40;
    }
    factors++;

    // Çalışan eş tercihi
    if (user1.expectations.workingSpouse === user2.expectations.workingSpouse) {
      score += 100;
    } else {
      score += 50;
    }
    factors++;

    return score / factors;
  }

  // Yardımcı fonksiyonlar
  private static getNearCities(city: string): string[] {
    const cityGroups = {
      'İstanbul': ['Kocaeli', 'Bursa', 'Tekirdağ'],
      'Ankara': ['Eskişehir', 'Konya', 'Kırıkkale'],
      'İzmir': ['Manisa', 'Aydın', 'Muğla'],
      'Bursa': ['İstanbul', 'Balıkesir', 'Kocaeli']
    };
    return cityGroups[city] || [];
  }

  private static calculateIncomeCompatibility(income1: string, income2: string): number {
    const incomeRanges = {
      'düşük': 1,
      'orta-alt': 2,
      'orta': 3,
      'orta-üst': 4,
      'yüksek': 5
    };
    
    const level1 = incomeRanges[income1.toLowerCase()] || 3;
    const level2 = incomeRanges[income2.toLowerCase()] || 3;
    const diff = Math.abs(level1 - level2);
    
    if (diff === 0) return 100;
    else if (diff === 1) return 80;
    else if (diff === 2) return 60;
    else return 40;
  }

  private static calculateEducationCompatibility(edu1: string, edu2: string): number {
    const educationLevels = {
      'ilkokul': 1,
      'ortaokul': 2,
      'lise': 3,
      'önlisans': 4,
      'lisans': 5,
      'yükseklisans': 6,
      'doktora': 7
    };
    
    const level1 = educationLevels[edu1.toLowerCase()] || 5;
    const level2 = educationLevels[edu2.toLowerCase()] || 5;
    const diff = Math.abs(level1 - level2);
    
    if (diff === 0) return 100;
    else if (diff === 1) return 85;
    else if (diff === 2) return 70;
    else return 50;
  }

  private static getFamilyStructureCompatibility(structure1: string, structure2: string): number {
    const compatibilityMatrix = {
      'muhafazakar': { 'geleneksel': 80, 'modern': 40 },
      'geleneksel': { 'muhafazakar': 80, 'modern': 70 },
      'modern': { 'muhafazakar': 40, 'geleneksel': 70 }
    };
    
    return compatibilityMatrix[structure1]?.[structure2] || 50;
  }

  private static getTimelineCompatibility(timeline1: string, timeline2: string): number {
    if (timeline1 === timeline2) return 100;
    
    const timelineOrder = ['6months', '1year', '2years'];
    const index1 = timelineOrder.indexOf(timeline1);
    const index2 = timelineOrder.indexOf(timeline2);
    const diff = Math.abs(index1 - index2);
    
    if (diff === 1) return 80;
    else return 50;
  }

  // Kullanıcı için en uygun eşleşmeleri bulma
  static findBestMatches(currentUser: UserProfile, allUsers: UserProfile[], limit: number = 10): Array<{user: UserProfile, compatibility: number}> {
    const matches = allUsers
      .filter(user => user.id !== currentUser.id)
      .map(user => ({
        user,
        compatibility: this.calculateCompatibility(currentUser, user)
      }))
      .sort((a, b) => b.compatibility - a.compatibility)
      .slice(0, limit);

    return matches;
  }

  // Uyumluluk detaylarını açıklama
  static getCompatibilityBreakdown(user1: UserProfile, user2: UserProfile): {
    overall: number;
    breakdown: {
      demographic: number;
      religious: number;
      family: number;
      lifestyle: number;
      expectations: number;
    };
    strengths: string[];
    concerns: string[];
  } {
    const demographic = this.calculateDemographicCompatibility(user1, user2);
    const religious = this.calculateReligiousCompatibility(user1, user2);
    const family = this.calculateFamilyCompatibility(user1, user2);
    const lifestyle = this.calculateLifestyleCompatibility(user1, user2);
    const expectations = this.calculateExpectationsCompatibility(user1, user2);
    
    const overall = this.calculateCompatibility(user1, user2);
    
    const strengths = [];
    const concerns = [];
    
    if (religious >= 80) strengths.push("Dini değerlerde yüksek uyum");
    else if (religious < 60) concerns.push("Dini değerlerde farklılıklar");
    
    if (family >= 80) strengths.push("Aile değerlerinde uyum");
    else if (family < 60) concerns.push("Aile yapısında farklılıklar");
    
    if (expectations >= 80) strengths.push("Gelecek planlarında uyum");
    else if (expectations < 60) concerns.push("Evlilik beklentilerinde farklılıklar");
    
    return {
      overall,
      breakdown: { demographic, religious, family, lifestyle, expectations },
      strengths,
      concerns
    };
  }
}

// Örnek kullanım ve test verileri
export const sampleUsers: UserProfile[] = [
  {
    id: 1,
    personalInfo: {
      age: 26,
      city: "İstanbul",
      profession: "Öğretmen",
      education: "lisans",
      income: "orta",
      height: 165,
      weight: 55
    },
    religiousValues: {
      prayerFrequency: 5,
      fastingCommitment: 5,
      halalFood: true,
      alcoholTolerance: 0,
      smokingTolerance: 0,
      religiousEducation: true,
      hajjUmrah: false,
      mosqueeAttendance: 4
    },
    familyValues: {
      familyStructure: "muhafazakar",
      parentsProfession: ["Mühendis", "Ev Hanımı"],
      siblingsCount: 2,
      familyIncome: "orta-üst",
      familyEducation: "lisans",
      marriageApproval: true
    },
    lifestyle: {
      hobbies: ["okuma", "yemek yapma", "doğa yürüyüşü"],
      sportsActivity: 3,
      socialMediaUsage: 2,
      travelFrequency: 2,
      readingHabits: 5,
      musicPreference: ["ilahi", "klasik"],
      moviePreference: ["aile", "drama"]
    },
    expectations: {
      marriageTimeline: "1year",
      childrenDesire: true,
      childrenCount: 2,
      livingArrangement: "separate",
      workingSpouse: true,
      financialExpectation: "orta",
      locationFlexibility: false
    },
    preferences: {
      ageRange: { min: 25, max: 32 },
      educationPreference: ["lisans", "yükseklisans"],
      professionPreference: ["mühendis", "doktor", "öğretmen"],
      cityPreference: ["İstanbul", "Ankara"],
      heightPreference: { min: 170, max: 185 },
      incomePreference: ["orta", "orta-üst", "yüksek"]
    }
  }
];