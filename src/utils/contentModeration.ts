// AI Tabanlı İçerik Moderasyon Sistemi
export interface ModerationResult {
  approved: boolean;
  confidence: number;
  flags: string[];
  suggestedAction: 'approve' | 'review' | 'reject' | 'auto_fix';
  modifiedContent?: string;
}

export interface ImageModerationResult {
  approved: boolean;
  flags: string[];
  confidence: number;
  detectedObjects: string[];
  isAppropriate: boolean;
  requiresHumanReview: boolean;
}

export class ContentModerationEngine {
  // Metin moderasyonu - Perspective API benzeri
  static moderateText(text: string, context: 'message' | 'bio' | 'comment'): ModerationResult {
    const flags: string[] = [];
    let confidence = 0.95;
    
    // Uygunsuz kelime tespiti
    const inappropriateWords = this.getInappropriateWords();
    const foundInappropriate = inappropriateWords.filter(word => 
      text.toLowerCase().includes(word.toLowerCase())
    );
    
    if (foundInappropriate.length > 0) {
      flags.push('inappropriate_language');
      confidence = 0.9;
    }

    // Spam tespiti
    if (this.detectSpam(text)) {
      flags.push('spam_content');
      confidence = 0.85;
    }

    // Kişisel bilgi tespiti
    if (this.detectPersonalInfo(text)) {
      flags.push('personal_information');
      confidence = 0.8;
    }

    // Toxicity skoru hesaplama
    const toxicityScore = this.calculateToxicity(text);
    if (toxicityScore > 0.7) {
      flags.push('high_toxicity');
      confidence = 0.75;
    }

    // Otomatik düzeltme
    let modifiedContent = text;
    if (foundInappropriate.length > 0) {
      modifiedContent = this.autoFixContent(text, foundInappropriate);
    }

    return {
      approved: flags.length === 0 || (flags.length === 1 && flags[0] === 'personal_information'),
      confidence,
      flags,
      suggestedAction: this.getSuggestedAction(flags, confidence),
      modifiedContent: modifiedContent !== text ? modifiedContent : undefined
    };
  }

  // Görsel moderasyonu
  static async moderateImage(imageUrl: string): Promise<ImageModerationResult> {
    // Simulated AI image moderation
    const mockAnalysis = {
      approved: Math.random() > 0.1, // %90 onay oranı
      flags: [],
      confidence: 0.92,
      detectedObjects: ['person', 'face'],
      isAppropriate: true,
      requiresHumanReview: false
    };

    // Deepfake tespiti
    const deepfakeScore = await this.detectDeepfake(imageUrl);
    if (deepfakeScore > 0.7) {
      mockAnalysis.flags.push('potential_deepfake');
      mockAnalysis.requiresHumanReview = true;
    }

    // Uygunsuz içerik tespiti
    const inappropriateScore = await this.detectInappropriateContent(imageUrl);
    if (inappropriateScore > 0.8) {
      mockAnalysis.flags.push('inappropriate_content');
      mockAnalysis.approved = false;
    }

    // Yüz tespiti
    const faceCount = await this.detectFaces(imageUrl);
    if (faceCount === 0) {
      mockAnalysis.flags.push('no_face_detected');
    } else if (faceCount > 1) {
      mockAnalysis.flags.push('multiple_faces');
      mockAnalysis.requiresHumanReview = true;
    }

    return mockAnalysis;
  }

  // Uygunsuz kelimeler listesi
  private static getInappropriateWords(): string[] {
    return [
      // Cinsel içerik
      'seks', 'sex', 'cinsel', 'porno', 'nude', 'çıplak',
      
      // Küfür ve hakaret
      'amk', 'orospu', 'piç', 'göt', 'sik', 'fuck', 'shit',
      
      // Uyuşturucu ve alkol
      'esrar', 'kokain', 'uyuşturucu', 'sarhoş', 'içki',
      
      // Dolandırıcılık
      'para gönder', 'kredi kartı', 'bitcoin', 'yatırım fırsatı',
      
      // Platform dışı iletişim
      'whatsapp', 'telegram', 'instagram', 'snapchat', 'numaram'
    ];
  }

  // Spam tespiti
  private static detectSpam(text: string): boolean {
    const spamIndicators = [
      /\b\d{10,}\b/, // Telefon numarası
      /@\w+\.\w+/, // Email adresi
      /bit\.ly|tinyurl|goo\.gl/, // Kısaltılmış linkler
      /\$\d+|\d+\$/, // Para miktarları
      /(buy|sell|click|visit).*(now|here|link)/i // Spam cümleler
    ];

    return spamIndicators.some(pattern => pattern.test(text));
  }

  // Kişisel bilgi tespiti
  private static detectPersonalInfo(text: string): boolean {
    const personalInfoPatterns = [
      /\b\d{11}\b/, // TC kimlik no
      /\b\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\b/, // Kredi kartı
      /\b\d{3}-\d{2}-\d{4}\b/, // SSN benzeri
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/ // Email
    ];

    return personalInfoPatterns.some(pattern => pattern.test(text));
  }

  // Toxicity skoru hesaplama
  private static calculateToxicity(text: string): number {
    const toxicWords = ['öl', 'gebер', 'nefret', 'tiksiniyorum', 'iğrenç'];
    const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
    const exclamationCount = (text.match(/!/g) || []).length;
    
    let score = 0;
    
    // Toxic kelimeler
    toxicWords.forEach(word => {
      if (text.toLowerCase().includes(word)) score += 0.3;
    });
    
    // Aşırı büyük harf
    if (capsRatio > 0.5) score += 0.2;
    
    // Aşırı ünlem
    if (exclamationCount > 3) score += 0.1;
    
    return Math.min(1, score);
  }

  // Otomatik içerik düzeltme
  private static autoFixContent(text: string, inappropriateWords: string[]): string {
    let fixed = text;
    
    inappropriateWords.forEach(word => {
      const regex = new RegExp(word, 'gi');
      fixed = fixed.replace(regex, '*'.repeat(word.length));
    });
    
    return fixed;
  }

  // Önerilen aksiyon belirleme
  private static getSuggestedAction(flags: string[], confidence: number): 'approve' | 'review' | 'reject' | 'auto_fix' {
    if (flags.length === 0) return 'approve';
    
    if (flags.includes('inappropriate_language') && confidence > 0.8) {
      return 'auto_fix';
    }
    
    if (flags.includes('high_toxicity') || flags.includes('spam_content')) {
      return 'reject';
    }
    
    if (confidence < 0.7) {
      return 'review';
    }
    
    return 'review';
  }

  // Deepfake tespiti (simulated)
  private static async detectDeepfake(imageUrl: string): Promise<number> {
    // Gerçek uygulamada AI model kullanılır
    return Math.random() * 0.3; // %30'dan düşük deepfake skoru
  }

  // Uygunsuz içerik tespiti (simulated)
  private static async detectInappropriateContent(imageUrl: string): Promise<number> {
    // AWS Rekognition benzeri servis
    return Math.random() * 0.2; // %20'den düşük uygunsuz içerik skoru
  }

  // Yüz tespiti (simulated)
  private static async detectFaces(imageUrl: string): Promise<number> {
    // Face detection API
    return Math.floor(Math.random() * 2) + 1; // 1-2 yüz
  }
}

// Real-time moderation queue
export class ModerationQueue {
  private static queue: any[] = [];
  
  static addToQueue(content: any, priority: 'low' | 'medium' | 'high' | 'critical') {
    this.queue.push({
      id: Math.random().toString(36).substring(2),
      content,
      priority,
      timestamp: new Date().toISOString(),
      status: 'pending'
    });
    
    this.processQueue();
  }
  
  private static async processQueue() {
    const sortedQueue = this.queue
      .filter(item => item.status === 'pending')
      .sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
    
    for (const item of sortedQueue.slice(0, 5)) { // Process top 5
      await this.processItem(item);
    }
  }
  
  private static getPriorityWeight(priority: string): number {
    const weights = { critical: 4, high: 3, medium: 2, low: 1 };
    return weights[priority] || 1;
  }
  
  private static async processItem(item: any) {
    item.status = 'processing';
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    item.status = 'completed';
    item.result = 'approved'; // or 'rejected'
  }
}