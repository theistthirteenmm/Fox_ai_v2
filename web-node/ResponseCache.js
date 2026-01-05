// Response Cache System
class ResponseCache {
  constructor() {
    this.cache = new Map(); // کش پاسخ‌ها
    this.questionPatterns = new Map(); // الگوهای سوال
    this.successfulResponses = new Map(); // پاسخ‌های موفق
  }
  
  // تولید کلید کش از سوال
  generateCacheKey(question) {
    return question.toLowerCase()
      .replace(/[؟!.،]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  
  // تشخیص الگوی سوال
  detectQuestionPattern(question) {
    const q = question.toLowerCase();
    
    if (q.includes('چطور') || q.includes('چگونه')) return 'how_to';
    if (q.includes('چی') || q.includes('چه')) return 'what_is';
    if (q.includes('کی') || q.includes('چه وقت')) return 'when';
    if (q.includes('کجا') || q.includes('کدام')) return 'where';
    if (q.includes('چرا') || q.includes('علت')) return 'why';
    if (q.includes('چند') || q.includes('کدام')) return 'how_many';
    if (q.includes('سلام') || q.includes('درود')) return 'greeting';
    if (q.includes('ممنون') || q.includes('متشکر')) return 'thanks';
    
    return 'general';
  }
  
  // جستجو در کش
  searchCache(question) {
    const cacheKey = this.generateCacheKey(question);
    
    // جستجوی دقیق
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      cached.hitCount++;
      cached.lastUsed = Date.now();
      return cached.response;
    }
    
    // جستجوی فازی (شباهت بالا)
    const pattern = this.detectQuestionPattern(question);
    const similarQuestions = Array.from(this.cache.entries())
      .filter(([key, data]) => data.pattern === pattern)
      .map(([key, data]) => ({
        key,
        data,
        similarity: this.calculateSimilarity(cacheKey, key)
      }))
      .filter(item => item.similarity > 0.8)
      .sort((a, b) => b.similarity - a.similarity);
    
    if (similarQuestions.length > 0) {
      const best = similarQuestions[0];
      best.data.hitCount++;
      best.data.lastUsed = Date.now();
      return best.data.response;
    }
    
    return null;
  }
  
  // محاسبه شباهت دو متن
  calculateSimilarity(text1, text2) {
    const words1 = text1.split(' ');
    const words2 = text2.split(' ');
    
    const commonWords = words1.filter(word => 
      words2.includes(word) && word.length > 2
    ).length;
    
    const totalWords = Math.max(words1.length, words2.length);
    
    return commonWords / totalWords;
  }
  
  // ذخیره در کش
  cacheResponse(question, response, rating = 5) {
    const cacheKey = this.generateCacheKey(question);
    const pattern = this.detectQuestionPattern(question);
    
    this.cache.set(cacheKey, {
      question: question,
      response: response,
      pattern: pattern,
      rating: rating,
      hitCount: 0,
      createdAt: Date.now(),
      lastUsed: Date.now()
    });
    
    // حفظ حداکثر 1000 آیتم در کش
    if (this.cache.size > 1000) {
      this.cleanupCache();
    }
  }
  
  // به‌روزرسانی امتیاز پاسخ کش شده
  updateCacheRating(question, newRating) {
    const cacheKey = this.generateCacheKey(question);
    
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey);
      cached.rating = newRating;
      
      // اگر امتیاز خیلی پایین شد، حذف کن
      if (newRating < 3) {
        this.cache.delete(cacheKey);
      }
    }
  }
  
  // پاکسازی کش
  cleanupCache() {
    const entries = Array.from(this.cache.entries())
      .sort((a, b) => {
        // اولویت: امتیاز بالا + استفاده اخیر + تعداد استفاده
        const scoreA = a[1].rating * 0.4 + (a[1].hitCount * 0.3) + 
                     ((Date.now() - a[1].lastUsed) / 86400000 * -0.3);
        const scoreB = b[1].rating * 0.4 + (b[1].hitCount * 0.3) + 
                     ((Date.now() - b[1].lastUsed) / 86400000 * -0.3);
        return scoreB - scoreA;
      });
    
    // حذف 200 آیتم ضعیف‌تر
    entries.slice(800).forEach(([key]) => {
      this.cache.delete(key);
    });
  }
  
  // آمار کش
  getCacheStats() {
    const entries = Array.from(this.cache.values());
    
    if (entries.length === 0) {
      return {
        total: 0,
        avgRating: 0,
        totalHits: 0,
        patterns: {}
      };
    }
    
    const totalHits = entries.reduce((sum, e) => sum + e.hitCount, 0);
    const avgRating = entries.reduce((sum, e) => sum + e.rating, 0) / entries.length;
    
    const patterns = {};
    entries.forEach(e => {
      patterns[e.pattern] = (patterns[e.pattern] || 0) + 1;
    });
    
    const topHits = entries
      .sort((a, b) => b.hitCount - a.hitCount)
      .slice(0, 5)
      .map(e => ({
        question: e.question.substring(0, 50) + '...',
        hits: e.hitCount,
        rating: e.rating
      }));
    
    return {
      total: entries.length,
      avgRating: avgRating.toFixed(2),
      totalHits: totalHits,
      patterns: patterns,
      topHits: topHits
    };
  }
}

module.exports = ResponseCache;
