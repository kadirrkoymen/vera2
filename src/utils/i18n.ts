import React from 'react';

// Çok Dilli Destek Sistemi (Türkçe/İngilizce)
export type Language = 'tr' | 'en';

export interface Translations {
  // Landing Page
  landing: {
    title: string;
    subtitle: string;
    description: string;
    createAccount: string;
    haveAccount: string;
    features: {
      secure: { title: string; description: string };
      serious: { title: string; description: string };
      values: { title: string; description: string };
    };
    stats: {
      title: string;
      description: string;
      activeUsers: string;
      successfulMatches: string;
      happyMarriages: string;
    };
    terms: string;
    privacy: string;
  };
  
  // Authentication
  auth: {
    login: string;
    register: string;
    phoneNumber: string;
    enterPhone: string;
    sendCode: string;
    verifyCode: string;
    resendCode: string;
    invalidPhone: string;
    codeExpired: string;
    wrongCode: string;
    accountExists: string;
    newAccount: string;
    forgotPassword: string;
    resetPassword: string;
  };
  
  // Onboarding
  onboarding: {
    location: {
      title: string;
      description: string;
      allowAlways: string;
      allowWhileUsing: string;
      denyLocation: string;
      manualSelection: string;
      benefits: string[];
      privacy: string;
    };
    name: {
      title: string;
      firstName: string;
      birthday: string;
      month: string;
      day: string;
      year: string;
      ageValidation: string;
    };
    gender: {
      title: string;
      description: string;
      male: string;
      female: string;
      canChange: string;
    };
    height: {
      title: string;
      description: string;
      yourHeight: string;
      skip: string;
    };
    purpose: {
      title: string;
      description: string;
      commitment: string;
      ready: string;
      warning: string;
    };
    preferences: {
      title: string;
      ageRange: string;
      education: string;
      profession: string;
      minAge: string;
      maxAge: string;
    };
    interests: {
      title: string;
      description: string;
      selectFive: string;
      categories: {
        religious: string;
        family: string;
        education: string;
        nature: string;
        social: string;
        creative: string;
        responsibility: string;
      };
    };
    religious: {
      title: string;
      description: string;
      prayer: string;
      fasting: string;
      halalFood: string;
      education: string;
      hajjUmrah: string;
    };
    family: {
      title: string;
      description: string;
      structure: string;
      fatherProfession: string;
      motherStatus: string;
      siblings: string;
      income: string;
      approval: string;
    };
    expectations: {
      title: string;
      description: string;
      timeline: string;
      children: string;
      living: string;
      workingSpouse: string;
      location: string;
      marriageHistory: string;
    };
  };
  
  // Main App
  app: {
    discover: string;
    messages: string;
    likes: string;
    profile: string;
    settings: string;
    compatibility: string;
    online: string;
    verified: string;
    newMember: string;
    activeMatch: string;
    sendMessage: string;
    viewProfile: string;
    like: string;
    pass: string;
    superLike: string;
  };
  
  // Common
  common: {
    continue: string;
    skip: string;
    save: string;
    cancel: string;
    back: string;
    next: string;
    done: string;
    loading: string;
    error: string;
    success: string;
    yes: string;
    no: string;
    maybe: string;
    required: string;
    optional: string;
  };
}

const translations: Record<Language, Translations> = {
  tr: {
    landing: {
      title: "Vera",
      subtitle: "Değerli İlişkiler Platformu",
      description: "Ciddi ilişki ve evlilik amacıyla değerli insanların güvenli tanışma platformu",
      createAccount: "Hesap Oluştur",
      haveAccount: "Hesabım Var",
      features: {
        secure: { 
          title: "Güvenilir Platform", 
          description: "Kimlik doğrulama ve değer odaklı güvenli tanışma" 
        },
        serious: { 
          title: "Ciddi İlişkiler", 
          description: "Kalıcı mutluluk ve evlilik odaklı anlamlı bağlantılar" 
        },
        values: { 
          title: "Değer Odaklı", 
          description: "Ortak değerler, saygı ve güven temelli yaklaşım" 
        }
      },
      stats: {
        title: "Binlerce Mutlu Çift",
        description: "Değerli eşlerini bulan kullanıcılarımız",
        activeUsers: "Aktif Kullanıcı",
        successfulMatches: "Başarılı Eşleşme",
        happyMarriages: "Mutlu Evlilik"
      },
      terms: "Kullanım Şartları",
      privacy: "Gizlilik Politikası"
    },
    auth: {
      login: "Giriş Yap",
      register: "Kayıt Ol",
      phoneNumber: "Telefon Numarası",
      enterPhone: "Telefon numaranızı girin",
      sendCode: "SMS Kodu Gönder",
      verifyCode: "Kodu Doğrula",
      resendCode: "Kodu tekrar gönder",
      invalidPhone: "Geçerli bir telefon numarası girin",
      codeExpired: "Kodun süresi dolmuş",
      wrongCode: "Geçersiz kod",
      accountExists: "Bu numara ile kayıtlı hesap var",
      newAccount: "Yeni hesap oluşturuluyor",
      forgotPassword: "Şifremi Unuttum",
      resetPassword: "Şifre Sıfırla"
    },
    onboarding: {
      location: {
        title: "Konum Servislerini Açın",
        description: "Size yakındaki uyumlu kişileri gösterebilmemiz için konumunuza erişim izni verin",
        allowAlways: "Her Zaman İzin Ver",
        allowWhileUsing: "Uygulamayı Kullanırken",
        denyLocation: "İzin Verme",
        manualSelection: "Manuel olarak şehir seçmek istiyorum",
        benefits: [
          "Size en yakın kişileri gösterir",
          "Mesafe bazlı filtreleme yapar",
          "Daha uyumlu eşleşmeler sağlar",
          "Güvenli buluşma noktaları önerir"
        ],
        privacy: "Konum bilginiz şifrelenerek saklanır ve sadece eşleşme algoritması için kullanılır",
        permissionChoice: "Your Location Permission Choice",
        alwaysDescription: "Recommended option for best matches. Updates location in background.",
        accurateDistance: "✓ Most accurate distance calculation",
        whileUsingDescription: "Only gets location when app is open. Saves battery.",
        balancedUsage: "✓ Balanced usage",
        manualDescription: "I will manually select city. Location will not be shared.",
        limitedMatching: "⚠️ Limited matching",
        whichCity: "Which city are you in?",
        selectCityDescription: "Select your city so we can show you people nearby",
        searchCity: "Search city..."
      },
      name: {
        title: "Merhaba! Tanışalım",
        description: "Birbirimizi daha iyi tanıyalım. Kendinizden bahsedin.",
        firstName: "Adınız",
        birthday: "Doğum tarihiniz",
        month: "Ay",
        day: "Gün",
        year: "Yıl",
        ageValidation: "18 yaşından büyük olmalısınız"
      },
      gender: {
        title: "güzel bir isim",
        description: "Size en uygun kişileri gösterebilmemiz için cinsiyetinizi seçin",
        male: "Erkek",
        female: "Kadın",
        canChange: "Bu bilgiyi daha sonra değiştirebilirsiniz"
      },
      height: {
        title: "Şimdi sizden bahsedelim",
        description: "Küçük konuşmaları geçelim. Derin ve anlamlı konulara daha sonra geleceğiz",
        yourHeight: "Boyunuz",
        skip: "Geç"
      },
      email: {
        title: "E-posta adresinizi alabilir miyiz?",
        description: "Giriş yapamadığınız durumlarda hesabınızı kurtarmak için kullanacağız."
      },
      purpose: {
        title: "Ciddi İlişki İçin Hazır mısınız?",
        description: "Vera sadece evlilik amacıyla ciddi ilişki arayanlar içindir",
        commitment: "Evlilik Taahhüdü",
        ready: "Evet, evlilik için hazırım",
        warning: "Bu platform sadece evlilik amacıyla tasarlanmıştır",
        quote: "Ortak değerleri paylaşan hayat arkadaşımı bulup mutlu, huzurlu bir yuva kurmak istiyorum",
        forMarriage: "Evlilik amacıyla ciddi ilişki arayanlar için",
        respectfulMeeting: "Değerlerle saygılı tanışma",
        familyValues: "Aile değerleriyle güvenli süreç",
        meaningfulUnion: "Değerli ve anlamlı birliktelik hedefi",
        importantWarning: "Önemli Uyarı",
        warningText: "Bu platform sadece evlilik amacıyla tasarlanmıştır. Flört, eğlence veya arkadaşlık amaçlı kullanım kesinlikle yasaktır ve hesap kapatılmasına neden olur.",
        loveQuote: "Gerçek aşk, ortak değerleri paylaşan ve birbirini destekleyen kalplerde doğar."
      },
      preferences: {
        title: "Eş Tercihleriniz",
        ageRange: "Yaş Aralığı Tercihiniz",
        education: "Eğitim Seviyesi Tercihi",
        profession: "Meslek Tercihi",
        minAge: "Minimum Yaş",
        maxAge: "Maksimum Yaş"
      },
      interests: {
        title: "5 ilgi alanınızı seçin",
        description: "Ortak ilgi alanları olan kişilerle eşleşmenize yardımcı olacak",
        selectFive: "En az 3 ilgi alanı seçmelisiniz",
        categories: {
          religious: "Dini ve Manevi",
          family: "Aile ve Ev",
          education: "Eğitim ve Kültür",
          nature: "Doğa ve Spor",
          social: "Sosyal ve Kültürel",
          creative: "Yaratıcı Aktiviteler",
          responsibility: "Sosyal Sorumluluk"
        }
      },
      religious: {
        title: "Dini Değerleriniz",
        description: "Size uygun kişileri bulabilmemiz için dini hassasiyetinizi belirtin",
        prayer: "Namaz Kılma Sıklığınız",
        fasting: "Oruç Tutma Durumunuz",
        halalFood: "Helal Gıda Tercihi",
        education: "Dini Eğitim Aldınız mı?",
        hajjUmrah: "Hac/Umre Durumunuz"
      },
      family: {
        title: "Aile Değerleriniz",
        description: "Aile yapınız ve değerleriniz hakkında bilgi verin",
        structure: "Aile Yapınız",
        fatherProfession: "Babanızın Mesleği",
        motherStatus: "Annenizin Mesleği",
        siblings: "Kaç Kardeşsiniz?",
        income: "Aile Gelir Durumu",
        approval: "Aileniz Evliliğinizi Onaylıyor mu?"
      },
      expectations: {
        title: "Evlilik Beklentileriniz",
        description: "Gelecek planlarınız ve beklentileriniz neler?",
        timeline: "Ne Zaman Evlenmek İstiyorsunuz?",
        children: "Çocuk Sahibi Olmak İstiyor musunuz?",
        living: "Evlilik Sonrası Yaşam Düzeni",
        workingSpouse: "Eşinizin Çalışması Hakkında",
        location: "Şehir Değişikliği",
        marriageHistory: "Daha Önce Evliliğiniz Oldu mu?"
      }
    },
    app: {
      discover: "Keşfet",
      messages: "Mesajlar",
      likes: "Beğeniler",
      profile: "Profil",
      settings: "Ayarlar",
      compatibility: "uyumlu",
      online: "Aktif",
      verified: "Doğrulanmış",
      newMember: "Yeni Üye",
      activeMatch: "Aktif Eşleşme",
      sendMessage: "Mesaj Gönder",
      viewProfile: "Profil Görüntüle",
      like: "Beğen",
      pass: "Geç",
      superLike: "Süper Beğeni"
    },
    common: {
      continue: "Devam Et",
      skip: "Geç",
      save: "Kaydet",
      cancel: "İptal",
      back: "Geri",
      next: "İleri",
      done: "Tamam",
      loading: "Yükleniyor",
      error: "Hata",
      success: "Başarılı",
      yes: "Evet",
      no: "Hayır",
      maybe: "Belki",
      required: "Gerekli",
      optional: "Opsiyonel"
    }
  },
  
  en: {
    landing: {
      title: "Vera",
      subtitle: "Meaningful Relationships Platform",
      description: "Secure dating platform for valuable people seeking serious relationships and marriage",
      createAccount: "Create Account",
      haveAccount: "I Have Account",
      features: {
        secure: { 
          title: "Trusted Platform", 
          description: "Identity verification and value-based secure dating" 
        },
        serious: { 
          title: "Serious Relationships", 
          description: "Lasting happiness and marriage-focused meaningful connections" 
        },
        values: { 
          title: "Value-Based", 
          description: "Approach based on shared values, respect and trust" 
        }
      },
      stats: {
        title: "Thousands of Happy Couples",
        description: "Our users who found their valuable partners",
        activeUsers: "Active Users",
        successfulMatches: "Successful Matches",
        happyMarriages: "Happy Marriages"
      },
      terms: "Terms of Service",
      privacy: "Privacy Policy"
    },
    auth: {
      login: "Sign In",
      register: "Sign Up",
      phoneNumber: "Phone Number",
      enterPhone: "Enter your phone number",
      sendCode: "Send SMS Code",
      verifyCode: "Verify Code",
      resendCode: "Resend code",
      invalidPhone: "Enter a valid phone number",
      codeExpired: "Code has expired",
      wrongCode: "Invalid code",
      accountExists: "Account exists with this number",
      newAccount: "Creating new account",
      forgotPassword: "Forgot Password",
      resetPassword: "Reset Password",
      email: "Email Address",
      emailPlaceholder: "example@email.com"
    },
    onboarding: {
      location: {
        title: "Enable Location Services",
        description: "Allow location access so we can show you compatible people nearby",
        allowAlways: "Allow Always",
        allowWhileUsing: "While Using App",
        denyLocation: "Don't Allow",
        manualSelection: "I want to select city manually",
        benefits: [
          "Shows you the closest people",
          "Distance-based filtering",
          "More compatible matches",
          "Suggests safe meeting points"
        ],
        privacy: "Your location is encrypted and used only for matching algorithm"
      },
      name: {
        title: "Oh hey! Let's start with an intro",
        firstName: "Your first name",
        birthday: "Your birthday",
        month: "Month",
        day: "Day",
        year: "Year",
        ageValidation: "You must be over 18 years old"
      },
      gender: {
        title: "is a beautiful name",
        description: "Select your gender so we can show you the most suitable people",
        male: "Male",
        female: "Female",
        canChange: "You can change this information later"
      },
      height: {
        title: "Now, let's talk about you",
        description: "Let's get the small talk out of the way. We'll get into the deep and meaningful later",
        yourHeight: "Your height",
        skip: "Skip"
      },
      purpose: {
        title: "Ready for Serious Relationship?",
        description: "Vera is only for those seeking serious relationships for marriage",
        commitment: "Marriage Commitment",
        ready: "Yes, I'm ready for marriage",
        warning: "This platform is designed only for marriage purposes",
        quote: '"I want to find my life partner who shares common values and build a happy, peaceful home"',
        forMarriage: "For those seeking serious relationships for marriage",
        respectfulMeeting: "Respectful dating with values",
        familyValues: "Safe process with family values",
        meaningfulUnion: "Goal of valuable and meaningful union",
        importantWarning: "Important Warning",
        warningText: "This platform is designed only for marriage purposes. Dating, entertainment or friendship purposes are strictly prohibited and will result in account closure.",
        loveQuote: '"True love is born in hearts that share common values and support each other."'
      },
      preferences: {
        title: "Your Partner Preferences",
        ageRange: "Your Age Range Preference",
        education: "Education Level Preference",
        profession: "Profession Preference",
        minAge: "Minimum Age",
        maxAge: "Maximum Age"
      },
      interests: {
        title: "Select your 5 interests",
        description: "This will help you match with people who have common interests",
        selectFive: "You must select at least 3 interests",
        categories: {
          religious: "Religious & Spiritual",
          family: "Family & Home",
          education: "Education & Culture",
          nature: "Nature & Sports",
          social: "Social & Cultural",
          creative: "Creative Activities",
          responsibility: "Social Responsibility"
        }
      },
      religious: {
        title: "Your Religious Values",
        description: "Specify your religious sensitivity so we can find suitable people for you",
        prayer: "Your Prayer Frequency",
        fasting: "Your Fasting Status",
        halalFood: "Halal Food Preference",
        education: "Did You Receive Religious Education?",
        hajjUmrah: "Your Hajj/Umrah Status"
      },
      family: {
        title: "Your Family Values",
        description: "Provide information about your family structure and values",
        structure: "Your Family Structure",
        fatherProfession: "Your Father's Profession",
        motherStatus: "Your Mother's Profession",
        siblings: "How Many Siblings?",
        income: "Family Income Status",
        approval: "Does Your Family Approve Your Marriage?"
      },
      expectations: {
        title: "Your Marriage Expectations",
        description: "What are your future plans and expectations?",
        timeline: "When Do You Want to Get Married?",
        children: "Do You Want to Have Children?",
        living: "Post-Marriage Living Arrangement",
        workingSpouse: "About Your Spouse Working",
        location: "City Change",
        marriageHistory: "Have You Been Married Before?"
      }
    },
    app: {
      discover: "Discover",
      messages: "Messages",
      likes: "Likes",
      profile: "Profile",
      settings: "Settings",
      compatibility: "compatible",
      online: "Online",
      verified: "Verified",
      newMember: "New Member",
      activeMatch: "Active Match",
      sendMessage: "Send Message",
      viewProfile: "View Profile",
      like: "Like",
      pass: "Pass",
      superLike: "Super Like"
    },
    common: {
      continue: "Continue",
      skip: "Skip",
      save: "Save",
      cancel: "Cancel",
      back: "Back",
      next: "Next",
      done: "Done",
      loading: "Loading",
      error: "Error",
      success: "Success",
      yes: "Yes",
      no: "No",
      maybe: "Maybe",
      required: "Required",
      optional: "Optional",
      country: "Country",
      gender: "Select your gender"
    }
  }
};

export class I18nService {
  private static currentLanguage: Language = 'tr';
  
  static setLanguage(language: Language) {
    this.currentLanguage = language;
    localStorage.setItem('app_language', language);
  }
  
  static getLanguage(): Language {
    const saved = localStorage.getItem('app_language') as Language;
    return saved || 'tr';
  }
  
  static t(key: string): string {
    const keys = key.split('.');
    let value: any = translations[this.currentLanguage];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  }
  
  static getCurrentTranslations(): Translations {
    return translations[this.currentLanguage];
  }
  
  static initialize() {
    this.currentLanguage = this.getLanguage();
  }
}

// React hook for translations
export const useTranslation = () => {
  const [language, setLanguageState] = React.useState<Language>(I18nService.getLanguage());
  
  const setLanguage = (lang: Language) => {
    I18nService.setLanguage(lang);
    setLanguageState(lang);
  };
  
  const t = (key: string) => I18nService.t(key);
  
  return { language, setLanguage, t };
};

// Initialize on import
I18nService.initialize();