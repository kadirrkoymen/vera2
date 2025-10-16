// Profil Tamamlama Kontrol Sistemi
export interface ProfileCompletionStatus {
  overall: number;
  sections: {
    personalInfo: { completed: boolean; percentage: number; missing: string[] };
    photos: { completed: boolean; percentage: number; missing: string[] };
    education: { completed: boolean; percentage: number; missing: string[] };
    career: { completed: boolean; percentage: number; missing: string[] };
    documents: { completed: boolean; percentage: number; missing: string[] };
    family: { completed: boolean; percentage: number; missing: string[] };
    religious: { completed: boolean; percentage: number; missing: string[] };
    lifestyle: { completed: boolean; percentage: number; missing: string[] };
    expectations: { completed: boolean; percentage: number; missing: string[] };
    video: { completed: boolean; percentage: number; missing: string[] };
    reference: { completed: boolean; percentage: number; missing: string[] };
  };
  criticalMissing: string[];
  canUseApp: boolean;
  restrictions: string[];
}

export interface UserProfile {
  id: number;
  personalInfo: {
    name?: string;
    age?: number;
    city?: string;
    profession?: string;
    bio?: string;
    height?: number;
    weight?: number;
  };
  photos: string[];
  education: {
    level?: string;
    school?: string;
    field?: string;
    graduationYear?: number;
  };
  career: {
    status?: string;
    company?: string;
    position?: string;
    income?: string;
    experience?: number;
  };
  documents: {
    cv?: boolean;
    diploma?: boolean;
    workCertificate?: boolean;
    identityVerified?: boolean;
  };
  family: {
    structure?: string;
    fatherProfession?: string;
    motherStatus?: string;
    siblings?: number;
    familyIncome?: string;
    marriageApproval?: boolean;
  };
  religious: {
    prayerFrequency?: number;
    fastingCommitment?: number;
    halalFood?: boolean;
    alcoholTolerance?: number;
    smokingTolerance?: number;
    hajjUmrah?: string;
  };
  lifestyle: {
    hobbies?: string[];
    sportsActivity?: number;
    socialMediaUsage?: number;
    readingHabits?: number;
    musicPreference?: string[];
  };
  expectations: {
    marriageTimeline?: string;
    childrenDesire?: boolean;
    childrenCount?: number;
    livingArrangement?: string;
    workingSpouse?: boolean;
    locationFlexibility?: boolean;
  };
  video: {
    uploaded?: boolean;
    approved?: boolean;
    duration?: number;
  };
  reference: {
    name?: string;
    relationship?: string;
    phone?: string;
    verified?: boolean;
  };
}

export class ProfileCompletionChecker {
  static checkCompletion(profile: UserProfile): ProfileCompletionStatus {
    const sections = {
      personalInfo: this.checkPersonalInfo(profile.personalInfo),
      photos: this.checkPhotos(profile.photos),
      education: this.checkEducation(profile.education),
      career: this.checkCareer(profile.career),
      documents: this.checkDocuments(profile.documents),
      family: this.checkFamily(profile.family),
      religious: this.checkReligious(profile.religious),
      lifestyle: this.checkLifestyle(profile.lifestyle),
      expectations: this.checkExpectations(profile.expectations),
      video: this.checkVideo(profile.video),
      reference: this.checkReference(profile.reference)
    };

    // Genel tamamlanma yüzdesi hesapla
    const totalPercentage = Object.values(sections).reduce((sum, section) => sum + section.percentage, 0) / Object.keys(sections).length;
    
    // Kritik eksiklikler
    const criticalMissing = [];
    const restrictions = [];
    
    // Sadece temel bilgiler tamamen eksikse uyar
    if (sections.personalInfo.percentage < 60) {
      criticalMissing.push('Kişisel bilgiler eksik');
    }
    
    // Fotoğraf yoksa uyar ama çok sert olma
    if (sections.photos.percentage === 0) {
      criticalMissing.push('Fotoğraf yüklenmemiş');
    }
    
    // Belgeler sadece %30'dan az ise uyar
    if (sections.documents.percentage < 30) {
      criticalMissing.push('Belgeler eksik');
    }
    

    // Uygulamayı kullanabilme kriteri daha esnek
    const canUseApp = sections.personalInfo.percentage >= 40 && sections.photos.percentage >= 25;

    return {
      overall: Math.round(totalPercentage),
      sections,
      criticalMissing,
      canUseApp,
      restrictions
    };
  }

  private static checkPersonalInfo(info: UserProfile['personalInfo']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['name', 'age', 'city', 'profession', 'bio'];
    const optional = ['height', 'weight'];
    
    const missing = required.filter(field => !info[field]);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => info[field]).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          name: 'İsim',
          age: 'Yaş',
          city: 'Şehir',
          profession: 'Meslek',
          bio: 'Hakkımda',
          height: 'Boy',
          weight: 'Kilo'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkPhotos(photos: string[]): { completed: boolean; percentage: number; missing: string[] } {
    const minRequired = 2;
    const maxOptional = 4;
    
    const missing = [];
    if (photos.length < minRequired) {
      missing.push(`En az ${minRequired} fotoğraf gerekli (${photos.length}/${minRequired})`);
    }
    
    const completed = photos.length >= minRequired;
    const percentage = Math.min(Math.round((photos.length / maxOptional) * 100), 100);
    
    return { completed, percentage, missing };
  }

  private static checkEducation(education: UserProfile['education']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['level', 'school'];
    const optional = ['field', 'graduationYear'];
    
    const missing = required.filter(field => !education[field]);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => education[field]).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          level: 'Eğitim seviyesi',
          school: 'Okul',
          field: 'Bölüm',
          graduationYear: 'Mezuniyet yılı'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkCareer(career: UserProfile['career']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['status'];
    const optional = ['company', 'position', 'income', 'experience'];
    
    const missing = required.filter(field => !career[field]);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => career[field]).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          status: 'Çalışma durumu',
          company: 'Şirket',
          position: 'Pozisyon',
          income: 'Gelir',
          experience: 'Deneyim'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkDocuments(documents: UserProfile['documents']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['cv', 'identityVerified'];
    const optional = ['diploma', 'workCertificate'];
    
    const missing = required.filter(field => !documents[field]);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => documents[field]).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          cv: 'CV',
          identityVerified: 'Kimlik doğrulama',
          diploma: 'Diploma',
          workCertificate: 'İş belgesi'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkFamily(family: UserProfile['family']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['structure', 'marriageApproval'];
    const optional = ['fatherProfession', 'motherStatus', 'siblings', 'familyIncome'];
    
    const missing = required.filter(field => family[field] === undefined);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => family[field] !== undefined).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          structure: 'Aile yapısı',
          marriageApproval: 'Aile onayı',
          fatherProfession: 'Baba mesleği',
          motherStatus: 'Anne durumu',
          siblings: 'Kardeş sayısı',
          familyIncome: 'Aile geliri'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkReligious(religious: UserProfile['religious']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['prayerFrequency', 'fastingCommitment', 'halalFood'];
    const optional = ['alcoholTolerance', 'smokingTolerance', 'hajjUmrah'];
    
    const missing = required.filter(field => religious[field] === undefined);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => religious[field] !== undefined).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          prayerFrequency: 'Namaz sıklığı',
          fastingCommitment: 'Oruç durumu',
          halalFood: 'Helal gıda tercihi',
          alcoholTolerance: 'Alkol toleransı',
          smokingTolerance: 'Sigara toleransı',
          hajjUmrah: 'Hac/Umre durumu'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkLifestyle(lifestyle: UserProfile['lifestyle']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['hobbies'];
    const optional = ['sportsActivity', 'socialMediaUsage', 'readingHabits', 'musicPreference'];
    
    const missing = required.filter(field => !lifestyle[field] || (Array.isArray(lifestyle[field]) && lifestyle[field].length === 0));
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => lifestyle[field] !== undefined).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          hobbies: 'Hobiler',
          sportsActivity: 'Spor aktivitesi',
          socialMediaUsage: 'Sosyal medya kullanımı',
          readingHabits: 'Okuma alışkanlığı',
          musicPreference: 'Müzik tercihi'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkExpectations(expectations: UserProfile['expectations']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['marriageTimeline', 'childrenDesire'];
    const optional = ['childrenCount', 'livingArrangement', 'workingSpouse', 'locationFlexibility'];
    
    const missing = required.filter(field => expectations[field] === undefined);
    const completed = missing.length === 0;
    const filledRequired = required.length - missing.length;
    const filledOptional = optional.filter(field => expectations[field] !== undefined).length;
    
    const percentage = Math.round(((filledRequired + filledOptional * 0.5) / (required.length + optional.length * 0.5)) * 100);
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          marriageTimeline: 'Evlilik planı',
          childrenDesire: 'Çocuk isteği',
          childrenCount: 'Çocuk sayısı',
          livingArrangement: 'Yaşam düzeni',
          workingSpouse: 'Eş çalışma durumu',
          locationFlexibility: 'Şehir değişikliği'
        };
        return fieldNames[field] || field;
      })
    };
  }

  private static checkVideo(video: UserProfile['video']): { completed: boolean; percentage: number; missing: string[] } {
    const missing = [];
    
    if (!video.uploaded) {
      missing.push('Video yüklenmemiş');
    } else if (!video.approved) {
      missing.push('Video onay bekliyor');
    }
    
    const completed = video.uploaded && video.approved;
    const percentage = video.uploaded ? (video.approved ? 100 : 50) : 0;
    
    return { completed, percentage, missing };
  }

  private static checkReference(reference: UserProfile['reference']): { completed: boolean; percentage: number; missing: string[] } {
    const required = ['name', 'relationship', 'phone'];
    
    const missing = required.filter(field => !reference[field]);
    const completed = missing.length === 0 && reference.verified;
    
    let percentage = Math.round(((required.length - missing.length) / required.length) * 100);
    if (percentage === 100 && !reference.verified) {
      percentage = 80; // Bilgiler tam ama doğrulama bekliyor
      missing.push('Referans doğrulama bekliyor');
    }
    
    return {
      completed,
      percentage,
      missing: missing.map(field => {
        const fieldNames = {
          name: 'Referans adı',
          relationship: 'Yakınlık derecesi',
          phone: 'Telefon numarası'
        };
        return fieldNames[field] || field;
      })
    };
  }

  // Kullanıcıya gösterilecek öncelikli eksiklikler
  static getPriorityMissing(profile: UserProfile): string[] {
    const status = this.checkCompletion(profile);
    const priority = [];
    
    // Sadece gerçekten kritik olanları göster
    if (status.sections.personalInfo.percentage < 60) {
      priority.push('Kişisel bilgilerinizi tamamlayın');
    }
    
    if (status.sections.photos.percentage < 25) {
      priority.push('En az 2 fotoğraf yükleyin');
    }
    
    // Sadece profil %40'ın altındaysa diğer uyarıları göster
    if (status.overall < 40) {
      if (status.sections.documents.percentage < 30) {
        priority.push('CV yükleyin');
      }
      
      if (!status.sections.religious.completed) {
        priority.push('Dini değerler bölümünü doldurun');
      }
    }
    
    return priority.slice(0, 2); // En fazla 2 öncelik göster
  }

  // Kullanıcının hangi özellikleri kullanabileceğini kontrol et
  static getFeatureRestrictions(profile: UserProfile): {
    canDiscover: boolean;
    canMessage: boolean;
    canViewProfiles: boolean;
    canReceiveMatches: boolean;
    restrictions: string[];
  } {
    const status = this.checkCompletion(profile);
    
    // Daha esnek kısıtlamalar
    const canDiscover = status.sections.personalInfo.percentage >= 40 && status.sections.photos.percentage >= 25;
    const canMessage = status.sections.documents.percentage >= 30 && status.overall >= 35;
    const canViewProfiles = status.sections.personalInfo.percentage >= 30;
    const canReceiveMatches = status.overall >= 50;
    
    const restrictions = [];
    
    if (!canDiscover) {
      restrictions.push('Keşfet özelliği için temel bilgiler gerekli');
    }
    
    if (!canMessage) {
      restrictions.push('Mesajlaşma için CV yükleme gerekli');
    }
    
    if (!canReceiveMatches) {
      restrictions.push('Daha iyi eşleşmeler için profili geliştirin');
    }
    
    return {
      canDiscover,
      canMessage,
      canViewProfiles,
      canReceiveMatches,
      restrictions
    };
  }
}

// Mock kullanıcı profili (test için)
export const mockUserProfile: UserProfile = {
  id: 1,
  personalInfo: {
    name: "Ahmet",
    age: 28,
    city: "İstanbul",
    profession: "Mühendis",
    // bio eksik
  },
  photos: ["photo1.jpg"], // 1 fotoğraf var, 2 gerekli
  education: {
    level: "Lisans",
    school: "İTÜ",
    // field eksik
  },
  career: {
    status: "Çalışıyor",
    company: "ABC Şirketi",
    // income eksik
  },
  documents: {
    cv: true,
    identityVerified: false, // Kimlik doğrulama eksik
  },
  family: {
    structure: "Muhafazakar",
    // marriageApproval eksik
  },
  religious: {
    prayerFrequency: 4,
    fastingCommitment: 5,
    // halalFood eksik
  },
  lifestyle: {
    hobbies: ["spor", "okuma"],
    sportsActivity: 4,
  },
  expectations: {
    marriageTimeline: "1 yıl içinde",
    // childrenDesire eksik
  },
  video: {
    uploaded: false, // Video eksik
  },
  reference: {
    name: "Ali Yılmaz",
    relationship: "Kardeş",
    phone: "5551234567",
    verified: false, // Doğrulama eksik
  }
};