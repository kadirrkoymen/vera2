// Node.js Streams Error Handler ve Memory Management
export interface StreamOptions {
  maxSize?: number;
  timeout?: number;
  encoding?: string;
}

export interface UploadResult {
  success: boolean;
  urls?: string[];
  error?: string;
}

export class StreamHandler {
  private static readonly DEFAULT_MAX_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly DEFAULT_TIMEOUT = 30000; // 30 seconds

  // Güvenli stream okuma
  static async readStream(stream: ReadableStream, options: StreamOptions = {}): Promise<Buffer> {
    const { maxSize = this.DEFAULT_MAX_SIZE, timeout = this.DEFAULT_TIMEOUT } = options;
    const chunks: Uint8Array[] = [];
    let totalSize = 0;

    return new Promise((resolve, reject) => {
      const reader = stream.getReader();
      
      // Timeout kontrolü
      const timeoutId = setTimeout(() => {
        reader.cancel();
        reject(new Error('İşlem zaman aşımına uğradı'));
      }, timeout);

      const readChunk = async () => {
        try {
          const { done, value } = await reader.read();
          
          if (done) {
            clearTimeout(timeoutId);
            const result = Buffer.concat(chunks.map(chunk => Buffer.from(chunk)));
            resolve(result);
            return;
          }

          if (value) {
            totalSize += value.length;
            
            // Memory limit kontrolü
            if (totalSize > maxSize) {
              clearTimeout(timeoutId);
              reader.cancel();
              reject(new Error('Dosya çok büyük. Maksimum 10MB desteklenir.'));
              return;
            }
            
            chunks.push(value);
          }
          
          readChunk();
        } catch (error) {
          clearTimeout(timeoutId);
          console.error('Stream read error:', error);
          reject(new Error('Veri akışı hatası: ' + error.message));
        }
      };

      readChunk();
    });
  }

  // Güvenli dosya yükleme
  static async uploadFiles(files: File[]): Promise<UploadResult> {
    try {
      // Dosya validasyonu
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (file.size > this.DEFAULT_MAX_SIZE) {
          throw new Error(`Dosya ${i + 1} çok büyük. Maksimum 10MB desteklenir.`);
        }
        
        if (!this.isValidFileType(file.type)) {
          throw new Error(`Dosya ${i + 1} desteklenmeyen format. Sadece JPG, PNG, WEBP desteklenir.`);
        }
      }

      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`photo_${index}`, file);
      });

      const response = await fetch('/api/upload-photos', {
        method: 'POST',
        body: formData,
        headers: {
          'X-Upload-Count': files.length.toString()
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Yükleme başarısız');
      }

      const result = await response.json();
      return {
        success: true,
        urls: result.urls
      };

    } catch (error: any) {
      console.error('File upload error:', error);
      return {
        success: false,
        error: error.message || 'Dosya yükleme hatası'
      };
    }
  }

  // Dosya tipi kontrolü
  private static isValidFileType(mimeType: string): boolean {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/webp',
      'application/pdf'
    ];
    return allowedTypes.includes(mimeType);
  }

  // Memory temizleme
  static cleanup(obj: any): void {
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(key => {
        delete obj[key];
      });
    }
  }

  // Memory usage monitoring
  static logMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsage = {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
      };

      console.log('Memory Usage:', memoryUsage);
      
      // Yüksek memory kullanımı uyarısı
      if (memoryUsage.used > memoryUsage.limit * 0.8) {
        console.warn('⚠️ High memory usage detected:', memoryUsage);
        this.forceGarbageCollection();
      }
    }
  }

  // Garbage collection tetikleme
  private static forceGarbageCollection(): void {
    // Browser'da garbage collection tetikleme
    if (typeof window !== 'undefined') {
      // Force cleanup of large objects
      window.dispatchEvent(new Event('beforeunload'));
    }
  }
}

// Chunk-based data processing
export class ChunkProcessor {
  static async processInChunks<T>(
    data: T[], 
    chunkSize: number = 100,
    processor: (chunk: T[]) => Promise<any>
  ): Promise<any[]> {
    const results = [];
    
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      
      try {
        const chunkResult = await processor(chunk);
        results.push(chunkResult);
        
        // Memory temizleme
        StreamHandler.cleanup(chunk);
        
        // Kısa bekleme (UI donmasını önler)
        await new Promise(resolve => setTimeout(resolve, 10));
        
      } catch (error) {
        console.error(`Chunk ${i / chunkSize + 1} processing error:`, error);
        throw new Error(`Veri işleme hatası: ${error.message}`);
      }
    }
    
    return results;
  }
}

// Initialize memory monitoring
if (typeof window !== 'undefined') {
  // Browser environment
  setInterval(() => {
    StreamHandler.logMemoryUsage();
  }, 60000); // Her dakika
}