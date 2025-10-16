// Gelişmiş Eşleşme Sistemi - Tek Seferde Bir Eşleşme + Bekleyen Beğeniler
export interface ActiveMatch {
  id: string;
  userId: string;
  matchedUserId: string;
  matchedUserName: string;
  compatibility: number;
  status: 'active' | 'completed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
  reason?: 'success' | 'incompatible' | 'user_cancelled' | 'mutual_agreement';
}

export interface PendingLike {
  id: string;
  likerId: string;
  likedUserId: string;
  likedUserName: string;
  compatibility: number;
  timestamp: Date;
  status: 'pending' | 'matched' | 'expired';
}

export class MatchingSystem {
  private static activeMatches: ActiveMatch[] = [];
  private static pendingLikes: PendingLike[] = [];
  
  // Kullanıcının aktif eşleşmesi var mı kontrol et
  static hasActiveMatch(userId: string): boolean {
    const hasMatch = this.activeMatches.some(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    );
    console.log('🔍 hasActiveMatch check for user:', userId, 'Result:', hasMatch);
    return hasMatch;
  }
  
  // Aktif eşleşme bilgisini getir
  static getActiveMatch(userId: string): ActiveMatch | null {
    const activeMatch = this.activeMatches.find(match => 
      (match.userId === userId || match.matchedUserId === userId) && 
      match.status === 'active'
    ) || null;
    console.log('📊 getActiveMatch for user:', userId, 'Result:', activeMatch);
    return activeMatch;
  }
  
  // Yeni beğeni yapabilir mi kontrol et
  static canCreateNewLike(userId: string): {
    canLike: boolean;
    reason?: string;
    activeMatch?: ActiveMatch;
  } {
    console.log('🤔 Checking if user can create new like:', userId);
    
    const activeMatch = this.getActiveMatch(userId);
    
    if (activeMatch) {
      const otherUserName = activeMatch.userId === userId 
        ? activeMatch.matchedUserName 
        : activeMatch.matchedUserName;
        
      console.log('❌ Cannot like - active match exists with:', otherUserName);
      return {
        canLike: false,
        reason: `${otherUserName} ile aktif eşleşmeniz var`,
        activeMatch: activeMatch
      };
    }
    
    console.log('✅ Can create new like - no active match');
    return { canLike: true };
  }
  
  // Bekleyen beğeni oluştur
  static createPendingLike(likerId: string, likedUserId: string, likedUserName: string, compatibility: number): PendingLike {
    console.log('💙 Creating pending like:', { likerId, likedUserId, likedUserName });
    
    const newPendingLike: PendingLike = {
      id: Math.random().toString(36).substring(2, 10),
      likerId,
      likedUserId,
      likedUserName,
      compatibility,
      timestamp: new Date(),
      status: 'pending'
    };
    
    this.pendingLikes.push(newPendingLike);
    this.saveToStorage();
    
    console.log('✅ Pending like created:', newPendingLike);
    return newPendingLike;
  }
  
  // Karşılıklı beğeni kontrolü ve eşleşme oluşturma
  static checkMutualLikeAndCreateMatch(likerId: string, likedUserId: string, likedUserName: string, compatibility: number): {
    isMatch: boolean;
    match?: ActiveMatch;
    pendingLike?: PendingLike;
  } {
    console.log('💕 Checking mutual like:', { likerId, likedUserId });
    
    // Karşı tarafın bu kullanıcıyı beğenip beğenmediğini kontrol et
    const mutualLike = this.pendingLikes.find(like => 
      like.likerId === likedUserId && 
      like.likedUserId === likerId && 
      like.status === 'pending'
    );
    
    if (mutualLike) {
      console.log('🎉 Mutual like found! Creating match...');
      
      // Eşleşme oluştur
      const newMatch = this.createMatch(likerId, likedUserId, likedUserName, compatibility);
      
      // Bekleyen beğenileri eşleşme olarak işaretle
      mutualLike.status = 'matched';
      
      // Sadece bu spesifik beğeniyi matched olarak işaretle, diğerlerini silme
      
      this.saveToStorage();
      
      return { isMatch: true, match: newMatch };
    } else {
      console.log('💙 No mutual like, creating pending like...');
      
      // Bekleyen beğeni oluştur
      const pendingLike = this.createPendingLike(likerId, likedUserId, likedUserName, compatibility);
      
      return { isMatch: false, pendingLike };
    }
  }
  
  // Eşleşme oluştur
  static createMatch(userId: string, matchedUserId: string, matchedUserName: string, compatibility: number): ActiveMatch {
    console.log('🎯 Creating new match:', { userId, matchedUserId, matchedUserName });
    
    const newMatch: ActiveMatch = {
      id: Math.random().toString(36).substring(2, 10),
      userId,
      matchedUserId,
      matchedUserName,
      compatibility,
      status: 'active',
      startedAt: new Date()
    };
    
    this.activeMatches.push(newMatch);
    this.saveToStorage();
    
    console.log('✅ Match created:', newMatch);
    return newMatch;
  }
  
  // Kullanıcının bekleyen beğenilerini temizle
  static clearUserPendingLikes(userId: string): void {
    console.log('🧹 Clearing pending likes for user:', userId);
    
    const beforeCount = this.pendingLikes.length;
    this.pendingLikes = this.pendingLikes.filter(like => 
      like.likerId !== userId && like.likedUserId !== userId
    );
    const afterCount = this.pendingLikes.length;
    
    console.log(`🗑️ Cleared ${beforeCount - afterCount} pending likes for user ${userId}`);
  }
  
  // Eşleşmeyi tamamen sonlandır
  static completeMatch(matchId: string, reason: 'success' | 'incompatible' | 'user_cancelled' | 'mutual_agreement'): boolean {
    console.log('🔄 Completing match:', matchId, 'Reason:', reason);
    console.log('📊 Current active matches before completion:', this.activeMatches);
    
    const matchIndex = this.activeMatches.findIndex(match => match.id === matchId);
    
    if (matchIndex === -1) {
      console.warn('⚠️ Match not found:', matchId);
      return false;
    }
    
    // Eşleşmeyi tamamen sil
    const completedMatch = this.activeMatches[matchIndex];
    console.log('🗑️ Removing match:', completedMatch);
    
    // Aktif eşleşmeler listesinden çıkar
    this.activeMatches.splice(matchIndex, 1);
    console.log('📊 Active matches after removal:', this.activeMatches);
    
    // localStorage'ı güncelle
    this.saveToStorage();
    
    // Storage event'i tetikle
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'demo_active_match',
      newValue: 'false'
    }));
    
    console.log('✅ Match completed and removed from active matches');
    return true;
  }
  
  // Kullanıcının bekleyen beğenilerini getir
  static getUserPendingLikes(userId: string): PendingLike[] {
    return this.pendingLikes.filter(like => 
      like.likerId === userId && like.status === 'pending'
    );
  }
  
  // Kullanıcıya gelen bekleyen beğenileri getir
  static getUserReceivedLikes(userId: string): PendingLike[] {
    return this.pendingLikes.filter(like => 
      like.likedUserId === userId && like.status === 'pending'
    );
  }
  
  // localStorage'a kaydet
  private static saveToStorage(): void {
    try {
      console.log('💾 Saving to storage:', {
        activeMatches: this.activeMatches.length,
        pendingLikes: this.pendingLikes.length
      });
      
      localStorage.setItem('demo_active_matches', JSON.stringify(this.activeMatches));
      localStorage.setItem('demo_pending_likes', JSON.stringify(this.pendingLikes));
      
      // Aktif eşleşme durumu için basit flag
      const hasActiveMatch = this.activeMatches.length > 0;
      localStorage.setItem('demo_active_match', hasActiveMatch.toString());
      
      if (hasActiveMatch) {
        const activeMatch = this.activeMatches[0];
        localStorage.setItem('demo_match_data', JSON.stringify({
          matchedUserName: activeMatch.matchedUserName,
          compatibility: activeMatch.compatibility,
          id: activeMatch.id
        }));
      } else {
        localStorage.removeItem('demo_match_data');
      }
      
      console.log('✅ Data saved to localStorage');
    } catch (error) {
      console.error('❌ Error saving to storage:', error);
    }
  }
  
  // localStorage'dan yükle
  static loadFromStorage(): void {
    try {
      console.log('📦 Loading from storage...');
      
      const savedMatches = localStorage.getItem('demo_active_matches');
      const savedLikes = localStorage.getItem('demo_pending_likes');
      
      if (savedMatches) {
        this.activeMatches = JSON.parse(savedMatches).map((match: any) => ({
          ...match,
          startedAt: new Date(match.startedAt),
          completedAt: match.completedAt ? new Date(match.completedAt) : undefined
        }));
      } else {
        this.activeMatches = [];
      }
      
      if (savedLikes) {
        this.pendingLikes = JSON.parse(savedLikes).map((like: any) => ({
          ...like,
          timestamp: new Date(like.timestamp)
        }));
      } else {
        this.pendingLikes = [];
      }
      
      console.log('✅ Loaded from storage:', {
        activeMatches: this.activeMatches.length,
        pendingLikes: this.pendingLikes.length
      });
    } catch (error) {
      console.error('❌ Error loading from storage:', error);
      this.activeMatches = [];
      this.pendingLikes = [];
    }
  }
  
  // Sistem başlatma
  static initialize(): void {
    console.log('🚀 Matching system initializing...');
    this.loadFromStorage();
    
    // Demo için başlangıçta aktif eşleşme olmasın
    if (this.activeMatches.length === 0) {
      console.log('🧹 No active matches found - user can freely like');
    }
    
    console.log('🎯 Matching system initialized');
    console.log('📊 Active matches:', this.activeMatches.length);
    console.log('💙 Pending likes:', this.pendingLikes.length);
  }
  
  // Temizlik (development için)
  static clearAllData(): void {
    this.activeMatches = [];
    this.pendingLikes = [];
    localStorage.removeItem('demo_active_matches');
    localStorage.removeItem('demo_pending_likes');
    localStorage.removeItem('demo_active_match');
    localStorage.removeItem('demo_match_data');
    console.log('🧹 All matching data cleared');
  }
  
  // Debug bilgileri
  static getDebugInfo(): any {
    return {
      activeMatchesCount: this.activeMatches.length,
      pendingLikesCount: this.pendingLikes.length,
      activeMatches: this.activeMatches,
      pendingLikes: this.pendingLikes
    };
  }
}

// Sistem başlatma
MatchingSystem.initialize();