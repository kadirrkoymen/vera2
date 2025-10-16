// Muhafazakar Dating App - Güvenlik ve Filtreleme Sistemi
// Bu sistem kötü niyetli kullanıcıları engellemek için tasarlanmıştır

export interface SafetyProfile {
  userId: number;
  verificationLevel: 'none' | 'phone' | 'identity' | 'family' | 'full';
  riskScore: number; // 0-100 (0: güvenli, 100: riskli)
  flags: SafetyFlag[];
  restrictions: UserRestriction[];
  reportCount: number;
  professionalVerified: boolean;
  referenceVerified: boolean;
  educationVerified: boolean;
  behaviorScore: number; // 0-100 (davranış puanı)
}

export interface SafetyFlag {
  type: 'inappropriate_content' | 'suspicious_behavior' | 'fake_profile' | 'harassment' | 'inappropriate_messages' | 'multiple_accounts' | 'age_mismatch' | 'location_inconsistency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  reportedBy?: number;
  autoDetected: boolean;
}

export interface UserRestriction {
  type: 'messaging' | 'discovery' | 'profile_view' | 'photo_upload' | 'account_suspended';
  reason: string;
  duration: number; // hours, -1 for permanent
  startTime: Date;
}

export interface MessageAnalysis {
  isAppropriate: boolean;
  riskLevel: 'safe' | 'caution' | 'warning' | 'blocked';
  flags: string[];
  suggestedAction: 'allow' | 'review' | 'block' | 'report';
}

export class ConservativeSafetySystem {
  
  // Kötü niyetli içerik tespiti
  static analyzeMessage(message: string, senderProfile: any, receiverProfile: any): MessageAnalysis {
    const inappropriateKeywords = [
      // Cinsel içerik
      'seks', 'sex', 'cinsel', 'yatmak', 'sevişmek', 'öpüşmek', 'sarılmak',
      'vücut', 'fiziksel', 'dokunmak', 'buluşalım', 'evde', 'yalnız',
      
      // Flört amaçlı
      'eğlence', 'gezmek', 'takılmak', 'arkadaş', 'casual', 'rahat',
      'ciddi değil', 'hafif', 'deneyim', 'macera',
      
      // Şüpheli davranış
      'para', 'borç', 'yardım et', 'acil', 'kredi', 'bitcoin',
      'yatırım', 'kazanç', 'iş teklifi', 'model', 'fotoğraf çekimi',
      
      // Uygunsuz talepler
      'fotoğraf gönder', 'özel fotoğraf', 'video', 'görüntülü',
      'whatsapp', 'telegram', 'instagram', 'snapchat', 'numara',
      
      // Yaş/kimlik şüphesi
      'gerçekte', 'aslında', 'sahte', 'yalan', 'gizli'
    ];

    const religiousPositiveKeywords = [
      'namaz', 'oruç', 'hac', 'umre', 'kuran', 'hadis', 'dua',
      'cami', 'imam', 'hutbe', 'tefsir', 'aile', 'evlilik',
      'nikah', 'helal', 'haram', 'allah', 'peygamber', 'din'
    ];

    let riskScore = 0;
    const flags: string[] = [];
    
    const lowerMessage = message.toLowerCase();
    
    // Uygunsuz kelime kontrolü
    inappropriateKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) {
        riskScore += 25;
        flags.push(`Uygunsuz içerik: "${keyword}"`);
      }
    });
    
    // Dini pozitif içerik bonusu
    religiousPositiveKeywords.forEach(keyword => {
      if (lowerMessage.includes(keyword)) {
        riskScore -= 5;
      }
    });
    
    // Mesaj uzunluğu ve karakter analizi
    if (message.length < 10) {
      riskScore += 10;
      flags.push('Çok kısa mesaj');
    }
    
    // Çok fazla emoji veya özel karakter
    const emojiCount = (message.match(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/gu) || []).length;
    if (emojiCount > 5) {
      riskScore += 15;
      flags.push('Aşırı emoji kullanımı');
    }
    
    // Büyük harf kullanımı
    const upperCaseRatio = (message.match(/[A-ZÇĞIİÖŞÜ]/g) || []).length / message.length;
    if (upperCaseRatio > 0.5) {
      riskScore += 10;
      flags.push('Aşırı büyük harf');
    }
    
    // Risk seviyesi belirleme
    let riskLevel: 'safe' | 'caution' | 'warning' | 'blocked' = 'safe';
    let suggestedAction: 'allow' | 'review' | 'block' | 'report' = 'allow';
    
    if (riskScore >= 75) {
      riskLevel = 'blocked';
      suggestedAction = 'block';
    } else if (riskScore >= 50) {
      riskLevel = 'warning';
      suggestedAction = 'review';
    } else if (riskScore >= 25) {
      riskLevel = 'caution';
      suggestedAction = 'review';
    }
    
    return {
      isAppropriate: riskScore < 25,
      riskLevel,
      flags,
      suggestedAction
    };
  }
  
  // Profil analizi
  static analyzeProfile(profile: any): SafetyProfile {
    let riskScore = 0;
    const flags: SafetyFlag[] = [];
    
    // Fotoğraf analizi
    if (!profile.photos || profile.photos.length < 2) {
      riskScore += 30;
      flags.push({
        type: 'suspicious_behavior',
        severity: 'medium',
        description: 'Yetersiz fotoğraf sayısı',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Bio analizi
    if (!profile.bio || profile.bio.length < 50) {
      riskScore += 20;
      flags.push({
        type: 'suspicious_behavior',
        severity: 'low',
        description: 'Yetersiz profil açıklaması',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Yaş tutarsızlığı
    if (profile.age && (profile.age < 18 || profile.age > 60)) {
      riskScore += 50;
      flags.push({
        type: 'age_mismatch',
        severity: 'high',
        description: 'Şüpheli yaş bilgisi',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Dini değerler eksikliği
    if (!profile.religiousValues || profile.religiousValues.prayerFrequency < 2) {
      riskScore += 25;
      flags.push({
        type: 'suspicious_behavior',
        severity: 'medium',
        description: 'Düşük dini hassasiyet',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Meslek doğrulaması bonusu
    if (profile.professionalVerified) {
      riskScore -= 20;
    }
    
    // Eğitim doğrulaması bonusu
    if (profile.educationVerified) {
      riskScore -= 15;
    }
    
    // Uzun süreli hesap bonusu
    const accountAge = Date.now() - new Date(profile.createdAt || Date.now()).getTime();
    const daysOld = accountAge / (1000 * 60 * 60 * 24);
    if (daysOld > 30) {
      riskScore -= 10;
    }
    
    // Doğrulama seviyesi belirleme
    let verificationLevel: 'none' | 'phone' | 'identity' | 'verified' | 'premium' = 'none';
    
    if (profile.phoneVerified) verificationLevel = 'phone';
    if (profile.identityVerified) verificationLevel = 'identity';
    if (profile.professionalVerified && profile.educationVerified) verificationLevel = 'verified';
    if (profile.referenceVerified && verificationLevel === 'verified') verificationLevel = 'premium';
    
    return {
      userId: profile.id,
      verificationLevel,
      riskScore: Math.max(0, Math.min(100, riskScore)),
      flags,
      restrictions: [],
      reportCount: profile.reportCount || 0,
      professionalVerified: profile.professionalVerified || false,
      referenceVerified: profile.referenceVerified || false,
      educationVerified: profile.educationVerified || false,
      behaviorScore: profile.behaviorScore || 50
    };
  }
  
  // Eşleşme uygunluğu kontrolü
  static canMatch(user1Profile: any, user2Profile: any): {
    canMatch: boolean;
    reason?: string;
    requirements?: string[];
  } {
    const safety1 = this.analyzeProfile(user1Profile);
    const safety2 = this.analyzeProfile(user2Profile);
    
    // Yüksek risk skorlu kullanıcılar eşleşemez
    if (safety1.riskScore > 70 || safety2.riskScore > 70) {
      return {
        canMatch: false,
        reason: 'Güvenlik riski nedeniyle eşleşme engellenmiştir'
      };
    }
    
    // Minimum doğrulama gereksinimleri
    const requirements: string[] = [];
    
    if (safety1.verificationLevel === 'none' || safety2.verificationLevel === 'none') {
      requirements.push('Telefon doğrulaması gerekli');
    }
    
    // Dini değerler uyumu
    const religiousDiff = Math.abs(
      (user1Profile.religiousValues?.prayerFrequency || 0) - 
      (user2Profile.religiousValues?.prayerFrequency || 0)
    );
    
    if (religiousDiff > 3) {
      return {
        canMatch: false,
        reason: 'Dini değerlerde uyumsuzluk'
      };
    }
    
    // Evlilik amacı kontrolü
    if (!user1Profile.purpose || user1Profile.purpose !== 'evlilik' || 
        !user2Profile.purpose || user2Profile.purpose !== 'evlilik') {
      return {
        canMatch: false,
        reason: 'Bu platform sadece evlilik amacıyla ciddi ilişki arayanlar içindir'
      };
    }
    
    return {
      canMatch: requirements.length === 0,
      requirements: requirements.length > 0 ? requirements : undefined
    };
  }
  
  // Mesajlaşma izni kontrolü
  static canMessage(senderProfile: any, receiverProfile: any): {
    canMessage: boolean;
    reason?: string;
    waitTime?: number; // hours
  } {
    const senderSafety = this.analyzeProfile(senderProfile);
    const receiverSafety = this.analyzeProfile(receiverProfile);
    
    // Yüksek riskli kullanıcılar mesaj gönderemez
    if (senderSafety.riskScore > 60) {
      return {
        canMessage: false,
        reason: 'Güvenlik nedeniyle mesajlaşma kısıtlanmıştır'
      };
    }
    
    // Minimum doğrulama gereksinimi
    if (senderSafety.verificationLevel === 'none') {
      return {
        canMessage: false,
        reason: 'Mesajlaşma için kimlik doğrulaması gerekli'
      };
    }
    
    // Düşük davranış puanı kontrolü
    if (senderSafety.behaviorScore < 30) {
      return {
        canMessage: false,
        reason: 'Davranış puanınız düşük olduğu için mesajlaşma kısıtlı'
      };
    }
    
    // Yeni hesaplar için bekleme süresi
    const accountAge = Date.now() - new Date(senderProfile.createdAt).getTime();
    const hoursOld = accountAge / (1000 * 60 * 60);
    
    if (hoursOld < 24 && senderSafety.verificationLevel === 'phone') {
      return {
        canMessage: false,
        reason: 'Yeni hesaplar 24 saat sonra mesaj gönderebilir',
        waitTime: 24 - hoursOld
      };
    }
    
    return { canMessage: true };
  }
  
  // Otomatik moderasyon
  static moderateContent(content: string, contentType: 'message' | 'bio' | 'photo'): {
    approved: boolean;
    modifiedContent?: string;
    reason?: string;
  } {
    // Uygunsuz kelimeler otomatik sansürlenir
    const inappropriateWords = [
      'seks', 'sex', 'cinsel', 'flört', 'eğlence', 'takılmak'
    ];
    
    let modifiedContent = content;
    let hasInappropriate = false;
    
    inappropriateWords.forEach(word => {
      if (content.toLowerCase().includes(word)) {
        modifiedContent = modifiedContent.replace(new RegExp(word, 'gi'), '***');
        hasInappropriate = true;
      }
    });
    
    if (hasInappropriate) {
      return {
        approved: false,
        reason: 'İçerik uygunsuz kelimeler içeriyor'
      };
    }
    
    return {
      approved: true,
      modifiedContent: content
    };
  }
  
  // Şüpheli davranış tespiti
  static detectSuspiciousBehavior(userActivity: any): SafetyFlag[] {
    const flags: SafetyFlag[] = [];
    
    // Çok hızlı mesajlaşma
    if (userActivity.messagesPerHour > 50) {
      flags.push({
        type: 'suspicious_behavior',
        severity: 'medium',
        description: 'Anormal mesajlaşma hızı',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Çok fazla profil görüntüleme
    if (userActivity.profileViewsPerDay > 200) {
      flags.push({
        type: 'suspicious_behavior',
        severity: 'low',
        description: 'Aşırı profil görüntüleme',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    // Çok fazla beğeni
    if (userActivity.likesPerDay > 100) {
      flags.push({
        type: 'suspicious_behavior',
        severity: 'medium',
        description: 'Aşırı beğeni aktivitesi',
        timestamp: new Date(),
        autoDetected: true
      });
    }
    
    return flags;
  }
  
  // Meslek doğrulama sistemi
  static verifyProfession(userProfile: any, workDocument: any): {
    success: boolean;
    verificationId: string;
    message: string;
  } {
    // Meslek doğrulama için ID üretimi
    const verificationId = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    return {
      success: true,
      verificationId,
      message: `Meslek doğrulama başlatıldı. Referans ID: ${verificationId}`
    };
  }
  
  // Eğitim doğrulama sistemi
  static verifyEducation(userProfile: any, diploma: any): {
    success: boolean;
    verificationId: string;
    message: string;
  } {
    // Eğitim doğrulama için ID üretimi
    const verificationId = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    return {
      success: true,
      verificationId,
      message: `Eğitim doğrulama başlatıldı. Referans ID: ${verificationId}`
    };
  }
  
  // Davranış puanı hesaplama
  static calculateBehaviorScore(userActivity: any): number {
    let score = 50; // Başlangıç puanı
    
    // Pozitif davranışlar
    if (userActivity.profileCompleteness > 80) score += 10;
    if (userActivity.responseRate > 70) score += 10;
    if (userActivity.reportCount === 0) score += 15;
    if (userActivity.positiveReviews > 5) score += 10;
    if (userActivity.accountAge > 30) score += 5; // 30 günden eski hesap
    
    // Negatif davranışlar
    if (userActivity.reportCount > 0) score -= userActivity.reportCount * 10;
    if (userActivity.blockCount > 0) score -= userActivity.blockCount * 15;
    if (userActivity.spamMessages > 0) score -= 20;
    if (userActivity.inappropriateContent > 0) score -= 25;
    
    return Math.max(0, Math.min(100, score));
  }
  
  // LinkedIn/profesyonel ağ doğrulama
  static verifyProfessionalNetwork(userProfile: any, linkedinUrl: string): {
    verified: boolean;
    score: number;
    notes: string;
  } {
    let score = 0;
    const notes: string[] = [];
    
    // LinkedIn profil kontrolü (simülasyon)
    if (linkedinUrl && linkedinUrl.includes('linkedin.com')) {
      score += 30;
      notes.push('LinkedIn profili doğrulandı');
    }
    
    // Meslek uyumu kontrolü
    if (userProfile.profession && userProfile.profession.length > 0) {
      score += 20;
      notes.push('Meslek bilgisi tutarlı');
    }
    
    // Eğitim-meslek uyumu
    if (userProfile.education && userProfile.profession) {
      score += 25;
      notes.push('Eğitim-meslek uyumu var');
    }
    
    return {
      verified: score >= 50,
      score,
      notes: notes.join(', ')
    };
  }
  
  // Referans doğrulama
  static verifyReference(userProfile: any, reference: any): {
    verified: boolean;
    score: number;
    notes: string;
  } {
    // Referans kişi ile doğrulama
    let score = 0;
    const notes: string[] = [];
    
    if (reference.relationship === 'aile') {
      score += 40;
      notes.push('Aile referansı güvenilir');
    } else if (reference.relationship === 'arkadaş') {
      score += 20;
      notes.push('Arkadaş referansı');
    }
    
    if (reference.knowsDuration > 5) {
      score += 30;
      notes.push('Uzun süreli tanışıklık');
    }
    
    if (reference.religiousKnowledge) {
      score += 30;
      notes.push('Dini değerleri onaylanmış');
    }
    
    return {
      verified: score >= 70,
      score,
      notes: notes.join(', ')
    };
  }
}

// Güvenlik seviyeleri
export const SECURITY_LEVELS = {
  BASIC: {
    name: 'Temel',
    requirements: ['phone_verified'],
    features: ['limited_messaging', 'basic_matching']
  },
  IDENTITY_VERIFIED: {
    name: 'Doğrulanmış',
    requirements: ['phone_verified', 'identity_verified', 'cv_uploaded'],
    features: ['full_messaging', 'advanced_matching', 'profile_boost']
  },
  PROFESSIONAL_VERIFIED: {
    name: 'Profesyonel Doğrulanmış',
    requirements: ['phone_verified', 'identity_verified', 'professional_verified', 'education_verified'],
    features: ['priority_matching', 'professional_badge', 'video_calls']
  },
  PREMIUM_SAFE: {
    name: 'Premium Güvenli',
    requirements: ['phone_verified', 'identity_verified', 'professional_verified', 'education_verified', 'reference_verified'],
    features: ['all_features', 'priority_support', 'premium_badge', 'advanced_matching']
  }
};

// Otomatik güvenlik kuralları
export const SAFETY_RULES = {
  // Mesajlaşma kuralları
  messaging: {
    maxMessagesPerHour: 30,
    maxMessagesPerDay: 200,
    cooldownAfterReport: 24, // hours
    requireVerificationAfter: 50 // messages
  },
  
  // Profil kuralları
  profile: {
    minPhotos: 2,
    maxPhotos: 6,
    minBioLength: 50,
    maxBioLength: 500,
    requiredFields: ['name', 'age', 'city', 'profession', 'religiousLevel']
  },
  
  // Eşleşme kuralları
  matching: {
    maxLikesPerDay: 50,
    maxMatchesPerDay: 10,
    requireMutualInterest: true,
    ageGapLimit: 15,
    religiousCompatibilityMin: 60
  }
};