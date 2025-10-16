// Gelişmiş Eşleşme Algoritması - ML Tabanlı Öneri Sistemi
export interface UserBehavior {
  swipePatterns: {
    rightSwipeRate: number;
    leftSwipeRate: number;
    superLikeRate: number;
    averageDecisionTime: number;
  };
  activityScore: number;
  engagementLevel: 'low' | 'medium' | 'high';
  preferenceConsistency: number;
}

export interface MatchingFactors {
  location: number;      // 0.25
  age: number;          // 0.20
  interests: number;    // 0.15
  education: number;    // 0.15
  lifestyle: number;    // 0.10
  religion: number;     // 0.10
  userActivity: number; // 0.05
}

export class AdvancedMatchingEngine {
  private static readonly MATCHING_WEIGHTS: MatchingFactors = {
    location: 0.25,
    age: 0.20,
    interests: 0.15,
    education: 0.15,
    lifestyle: 0.10,
    religion: 0.10,
    userActivity: 0.05
  };

  // ML tabanlı uyumluluk hesaplama
  static calculateMLCompatibility(user1: any, user2: any, behaviorData?: UserBehavior): number {
    const baseScore = this.calculateBaseCompatibility(user1, user2);
    const behaviorBonus = behaviorData ? this.calculateBehaviorBonus(behaviorData) : 0;
    const activityScore = this.calculateActivityScore(user1, user2);
    
    return Math.min(100, baseScore + behaviorBonus + activityScore);
  }

  // Temel uyumluluk hesaplama
  private static calculateBaseCompatibility(user1: any, user2: any): number {
    const locationScore = this.calculateLocationScore(user1.location, user2.location);
    const ageScore = this.calculateAgeCompatibility(user1.age, user2.age);
    const interestScore = this.calculateInterestOverlap(user1.interests, user2.interests);
    const educationScore = this.calculateEducationCompatibility(user1.education, user2.education);
    const lifestyleScore = this.calculateLifestyleCompatibility(user1.lifestyle, user2.lifestyle);
    const religionScore = this.calculateReligionCompatibility(user1.religion, user2.religion);

    return (
      locationScore * this.MATCHING_WEIGHTS.location +
      ageScore * this.MATCHING_WEIGHTS.age +
      interestScore * this.MATCHING_WEIGHTS.interests +
      educationScore * this.MATCHING_WEIGHTS.education +
      lifestyleScore * this.MATCHING_WEIGHTS.lifestyle +
      religionScore * this.MATCHING_WEIGHTS.religion
    );
  }

  // Konum uyumluluğu (Haversine formula)
  private static calculateLocationScore(loc1: {lat: number, lng: number}, loc2: {lat: number, lng: number}): number {
    const distance = this.calculateDistance(loc1.lat, loc1.lng, loc2.lat, loc2.lng);
    
    if (distance <= 5) return 100;
    if (distance <= 15) return 90;
    if (distance <= 30) return 75;
    if (distance <= 50) return 60;
    if (distance <= 100) return 40;
    return 20;
  }

  // Haversine formula - iki nokta arası mesafe
  private static calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Yaş uyumluluğu
  private static calculateAgeCompatibility(age1: number, age2: number): number {
    const ageDiff = Math.abs(age1 - age2);
    
    if (ageDiff <= 2) return 100;
    if (ageDiff <= 5) return 85;
    if (ageDiff <= 8) return 70;
    if (ageDiff <= 12) return 50;
    return 25;
  }

  // İlgi alanları örtüşmesi
  private static calculateInterestOverlap(interests1: string[], interests2: string[]): number {
    const commonInterests = interests1.filter(interest => interests2.includes(interest));
    const totalInterests = new Set([...interests1, ...interests2]).size;
    
    if (totalInterests === 0) return 50;
    return (commonInterests.length / totalInterests) * 100;
  }

  // Eğitim uyumluluğu
  private static calculateEducationCompatibility(edu1: string, edu2: string): number {
    const educationLevels = {
      'lise': 1,
      'önlisans': 2,
      'lisans': 3,
      'yükseklisans': 4,
      'doktora': 5
    };
    
    const level1 = educationLevels[edu1.toLowerCase()] || 3;
    const level2 = educationLevels[edu2.toLowerCase()] || 3;
    const diff = Math.abs(level1 - level2);
    
    if (diff === 0) return 100;
    if (diff === 1) return 85;
    if (diff === 2) return 70;
    return 50;
  }

  // Yaşam tarzı uyumluluğu
  private static calculateLifestyleCompatibility(lifestyle1: any, lifestyle2: any): number {
    let score = 0;
    let factors = 0;

    // Spor aktivitesi
    const sportsDiff = Math.abs((lifestyle1.sportsActivity || 0) - (lifestyle2.sportsActivity || 0));
    score += Math.max(0, 100 - (sportsDiff * 20));
    factors++;

    // Sosyal medya kullanımı
    const socialDiff = Math.abs((lifestyle1.socialMedia || 0) - (lifestyle2.socialMedia || 0));
    score += Math.max(0, 100 - (socialDiff * 15));
    factors++;

    // Seyahat sıklığı
    const travelDiff = Math.abs((lifestyle1.travel || 0) - (lifestyle2.travel || 0));
    score += Math.max(0, 100 - (travelDiff * 20));
    factors++;

    return factors > 0 ? score / factors : 50;
  }

  // Din/inanç uyumluluğu
  private static calculateReligionCompatibility(religion1: any, religion2: any): number {
    if (!religion1 || !religion2) return 50;

    let score = 0;
    let factors = 0;

    // Namaz sıklığı
    if (religion1.prayer && religion2.prayer) {
      const prayerDiff = Math.abs(religion1.prayer - religion2.prayer);
      score += Math.max(0, 100 - (prayerDiff * 20));
      factors++;
    }

    // Oruç tutma
    if (religion1.fasting && religion2.fasting) {
      const fastingDiff = Math.abs(religion1.fasting - religion2.fasting);
      score += Math.max(0, 100 - (fastingDiff * 15));
      factors++;
    }

    return factors > 0 ? score / factors : 50;
  }

  // Davranış bonusu hesaplama
  private static calculateBehaviorBonus(behavior: UserBehavior): number {
    let bonus = 0;

    // Yüksek aktivite skoru bonusu
    if (behavior.activityScore > 80) bonus += 5;
    
    // Tutarlı tercihler bonusu
    if (behavior.preferenceConsistency > 0.8) bonus += 3;
    
    // Dengeli swipe pattern bonusu
    const swipeBalance = Math.abs(behavior.swipePatterns.rightSwipeRate - 0.3);
    if (swipeBalance < 0.1) bonus += 2;

    return bonus;
  }

  // Aktivite skoru hesaplama
  private static calculateActivityScore(user1: any, user2: any): number {
    const user1Activity = user1.lastActive ? this.getActivityScore(user1.lastActive) : 0;
    const user2Activity = user2.lastActive ? this.getActivityScore(user2.lastActive) : 0;
    
    return (user1Activity + user2Activity) / 2 * this.MATCHING_WEIGHTS.userActivity;
  }

  private static getActivityScore(lastActive: string): number {
    const now = new Date();
    const lastActiveDate = new Date(lastActive);
    const hoursDiff = (now.getTime() - lastActiveDate.getTime()) / (1000 * 60 * 60);
    
    if (hoursDiff <= 1) return 100;
    if (hoursDiff <= 6) return 90;
    if (hoursDiff <= 24) return 75;
    if (hoursDiff <= 72) return 50;
    return 25;
  }

  // Collaborative filtering - benzer kullanıcıların tercihlerini analiz et
  static getCollaborativeRecommendations(userId: string, allUsers: any[], userInteractions: any[]): string[] {
    const userLikes = userInteractions.filter(i => i.userId === userId && i.action === 'like');
    const similarUsers = this.findSimilarUsers(userId, allUsers, userInteractions);
    
    const recommendations = [];
    
    for (const similarUser of similarUsers) {
      const similarUserLikes = userInteractions.filter(i => 
        i.userId === similarUser.id && i.action === 'like'
      );
      
      for (const like of similarUserLikes) {
        if (!userLikes.some(ul => ul.targetUserId === like.targetUserId)) {
          recommendations.push(like.targetUserId);
        }
      }
    }
    
    return [...new Set(recommendations)].slice(0, 10);
  }

  // Benzer kullanıcıları bulma
  private static findSimilarUsers(userId: string, allUsers: any[], interactions: any[]): any[] {
    const userProfile = allUsers.find(u => u.id === userId);
    if (!userProfile) return [];

    return allUsers
      .filter(u => u.id !== userId)
      .map(user => ({
        ...user,
        similarity: this.calculateUserSimilarity(userProfile, user, interactions)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 20);
  }

  // Kullanıcı benzerliği hesaplama
  private static calculateUserSimilarity(user1: any, user2: any, interactions: any[]): number {
    const profileSimilarity = this.calculateBaseCompatibility(user1, user2);
    const behaviorSimilarity = this.calculateBehaviorSimilarity(user1.id, user2.id, interactions);
    
    return (profileSimilarity * 0.7) + (behaviorSimilarity * 0.3);
  }

  // Davranış benzerliği
  private static calculateBehaviorSimilarity(userId1: string, userId2: string, interactions: any[]): number {
    const user1Likes = interactions.filter(i => i.userId === userId1 && i.action === 'like');
    const user2Likes = interactions.filter(i => i.userId === userId2 && i.action === 'like');
    
    const commonLikes = user1Likes.filter(like1 => 
      user2Likes.some(like2 => like2.targetUserId === like1.targetUserId)
    );
    
    const totalLikes = new Set([
      ...user1Likes.map(l => l.targetUserId),
      ...user2Likes.map(l => l.targetUserId)
    ]).size;
    
    return totalLikes > 0 ? (commonLikes.length / totalLikes) * 100 : 0;
  }

  // A/B Testing için farklı algoritma versiyonları
  static getAlgorithmVersion(userId: string): 'v1' | 'v2' | 'v3' {
    const hash = this.simpleHash(userId);
    const bucket = hash % 3;
    
    switch (bucket) {
      case 0: return 'v1'; // Mevcut algoritma
      case 1: return 'v2'; // Davranış ağırlıklı
      case 2: return 'v3'; // ML tabanlı
      default: return 'v1';
    }
  }

  private static simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  // Real-time recommendation engine
  static generateRealTimeRecommendations(
    userId: string, 
    currentContext: any,
    recentActivity: any[]
  ): any[] {
    const timeOfDay = new Date().getHours();
    const dayOfWeek = new Date().getDay();
    
    // Zaman bazlı ağırlıklandırma
    const timeWeights = this.getTimeBasedWeights(timeOfDay, dayOfWeek);
    
    // Son aktiviteye göre öneri
    const activityBasedWeight = this.getActivityBasedWeight(recentActivity);
    
    return this.applyContextualWeights(timeWeights, activityBasedWeight);
  }

  private static getTimeBasedWeights(hour: number, day: number): any {
    // Akşam saatleri daha romantik profiller
    if (hour >= 19 && hour <= 23) {
      return { romantic: 1.2, serious: 1.1, casual: 0.8 };
    }
    
    // Hafta sonu daha sosyal profiller
    if (day === 0 || day === 6) {
      return { social: 1.2, active: 1.1, quiet: 0.9 };
    }
    
    return { balanced: 1.0 };
  }

  private static getActivityBasedWeight(recentActivity: any[]): any {
    const recentLikes = recentActivity.filter(a => a.action === 'like').length;
    const recentPasses = recentActivity.filter(a => a.action === 'pass').length;
    
    // Çok seçici kullanıcılar için daha kaliteli öneriler
    if (recentPasses > recentLikes * 3) {
      return { quality: 1.3, verified: 1.2 };
    }
    
    return { standard: 1.0 };
  }

  private static applyContextualWeights(timeWeights: any, activityWeights: any): any[] {
    // Contextual weighting implementation
    return [];
  }
}

// Performance monitoring
export class MatchingPerformanceMonitor {
  static trackMatchingMetrics(userId: string, recommendations: any[], responseTime: number) {
    const metrics = {
      userId,
      recommendationCount: recommendations.length,
      responseTime,
      timestamp: new Date().toISOString(),
      algorithm: AdvancedMatchingEngine.getAlgorithmVersion(userId)
    };
    
    // Analytics service'e gönder
    console.log('Matching metrics:', metrics);
  }

  static trackUserEngagement(userId: string, action: string, targetUserId?: string) {
    const engagement = {
      userId,
      action,
      targetUserId,
      timestamp: new Date().toISOString(),
      sessionId: this.getSessionId()
    };
    
    console.log('User engagement:', engagement);
  }

  private static getSessionId(): string {
    return sessionStorage.getItem('sessionId') || Math.random().toString(36).substring(2);
  }
}