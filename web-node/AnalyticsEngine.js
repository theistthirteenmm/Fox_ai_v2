// Advanced Analytics System
class AnalyticsEngine {
  constructor(advancedLearning, ratingSystem, responseCache, behaviorAnalyzer) {
    this.advancedLearning = advancedLearning;
    this.ratingSystem = ratingSystem;
    this.responseCache = responseCache;
    this.behaviorAnalyzer = behaviorAnalyzer;
  }
  
  // تولید گزارش کامل
  generateComprehensiveReport() {
    return {
      overview: this.getOverviewStats(),
      learning: this.getLearningAnalytics(),
      ratings: this.getRatingAnalytics(),
      cache: this.getCacheAnalytics(),
      behavior: this.getBehaviorAnalytics(),
      trends: this.getTrendAnalytics(),
      recommendations: this.getRecommendations()
    };
  }
  
  // آمار کلی
  getOverviewStats() {
    const learningStats = this.advancedLearning.getLearningStats();
    const ratingStats = this.ratingSystem.getRatingStats();
    const cacheStats = this.responseCache.getCacheStats();
    const behaviorStats = this.behaviorAnalyzer.getBehaviorStats();
    
    return {
      totalConversations: learningStats.totalConversations,
      totalRatings: ratingStats.total,
      cachedResponses: cacheStats.total,
      activeUsers: behaviorStats.activeUsers,
      avgResponseQuality: learningStats.avgQuality,
      avgUserRating: ratingStats.average,
      cacheHitRate: this.calculateCacheHitRate()
    };
  }
  
  // تحلیل یادگیری
  getLearningAnalytics() {
    const stats = this.advancedLearning.getLearningStats();
    const successPatterns = this.advancedLearning.autoLearnFromPatterns();
    
    return {
      totalPatterns: stats.patterns.length,
      avgQuality: stats.avgQuality,
      topPatterns: stats.patterns.slice(0, 5),
      successfulPatterns: successPatterns,
      learningTrend: this.calculateLearningTrend()
    };
  }
  
  // تحلیل امتیازات
  getRatingAnalytics() {
    const stats = this.ratingSystem.getRatingStats();
    
    return {
      totalRatings: stats.total,
      averageRating: stats.average,
      distribution: stats.distribution,
      satisfactionRate: this.calculateSatisfactionRate(stats),
      ratingTrend: this.calculateRatingTrend()
    };
  }
  
  // تحلیل کش
  getCacheAnalytics() {
    const stats = this.responseCache.getCacheStats();
    
    return {
      totalCached: stats.total,
      totalHits: stats.totalHits,
      avgRating: stats.avgRating,
      topHits: stats.topHits,
      patternDistribution: stats.patterns,
      efficiency: this.calculateCacheEfficiency()
    };
  }
  
  // تحلیل رفتار
  getBehaviorAnalytics() {
    const stats = this.behaviorAnalyzer.getBehaviorStats();
    
    return {
      totalUsers: stats.totalUsers,
      avgInteractions: stats.avgInteractions,
      topTopics: stats.topTopics,
      activeUsers: stats.activeUsers,
      userEngagement: this.calculateUserEngagement()
    };
  }
  
  // تحلیل روندها
  getTrendAnalytics() {
    return {
      qualityTrend: this.calculateQualityTrend(),
      usageTrend: this.calculateUsageTrend(),
      topicTrends: this.calculateTopicTrends(),
      performanceTrend: this.calculatePerformanceTrend()
    };
  }
  
  // محاسبه نرخ موفقیت کش
  calculateCacheHitRate() {
    const cacheStats = this.responseCache.getCacheStats();
    const learningStats = this.advancedLearning.getLearningStats();
    
    if (learningStats.totalConversations === 0) return 0;
    
    return ((cacheStats.totalHits / learningStats.totalConversations) * 100).toFixed(1);
  }
  
  // محاسبه نرخ رضایت
  calculateSatisfactionRate(ratingStats) {
    if (ratingStats.total === 0) return 0;
    
    const positiveRatings = ratingStats.distribution.excellent + ratingStats.distribution.good;
    return ((positiveRatings / ratingStats.total) * 100).toFixed(1);
  }
  
  // محاسبه کارایی کش
  calculateCacheEfficiency() {
    const cacheStats = this.responseCache.getCacheStats();
    
    if (cacheStats.total === 0) return 0;
    
    // کارایی = (تعداد استفاده × میانگین امتیاز) / تعداد کل
    return ((cacheStats.totalHits * parseFloat(cacheStats.avgRating)) / cacheStats.total).toFixed(2);
  }
  
  // محاسبه درگیری کاربر
  calculateUserEngagement() {
    const behaviorStats = this.behaviorAnalyzer.getBehaviorStats();
    
    if (behaviorStats.totalUsers === 0) return 0;
    
    return ((behaviorStats.activeUsers / behaviorStats.totalUsers) * 100).toFixed(1);
  }
  
  // محاسبه روند کیفیت
  calculateQualityTrend() {
    const conversations = this.advancedLearning.conversationHistory.slice(-20);
    
    if (conversations.length < 10) return 'insufficient_data';
    
    const firstHalf = conversations.slice(0, Math.floor(conversations.length / 2));
    const secondHalf = conversations.slice(Math.floor(conversations.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, c) => sum + c.quality, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, c) => sum + c.quality, 0) / secondHalf.length;
    
    const improvement = ((secondAvg - firstAvg) / firstAvg * 100).toFixed(1);
    
    if (improvement > 5) return 'improving';
    if (improvement < -5) return 'declining';
    return 'stable';
  }
  
  // محاسبه روند یادگیری
  calculateLearningTrend() {
    const patterns = this.advancedLearning.learningPatterns;
    
    if (patterns.size < 3) return 'early_stage';
    
    const recentPatterns = Array.from(patterns.values())
      .filter(p => p.responses.length > 0)
      .sort((a, b) => b.responses[b.responses.length - 1].timestamp - a.responses[a.responses.length - 1].timestamp)
      .slice(0, 5);
    
    const avgQuality = recentPatterns.reduce((sum, p) => sum + p.avgQuality, 0) / recentPatterns.length;
    
    if (avgQuality > 7.5) return 'excellent';
    if (avgQuality > 6.5) return 'good';
    if (avgQuality > 5.5) return 'average';
    return 'needs_improvement';
  }
  
  // محاسبه روند استفاده
  calculateUsageTrend() {
    // این باید از دیتابیس واقعی محاسبه بشه
    return 'stable'; // placeholder
  }
  
  // محاسبه روند موضوعات
  calculateTopicTrends() {
    const behaviorStats = this.behaviorAnalyzer.getBehaviorStats();
    return behaviorStats.topTopics.slice(0, 3);
  }
  
  // محاسبه روند عملکرد
  calculatePerformanceTrend() {
    const cacheHitRate = parseFloat(this.calculateCacheHitRate());
    const satisfactionRate = parseFloat(this.calculateSatisfactionRate(this.ratingSystem.getRatingStats()));
    
    const overallPerformance = (cacheHitRate + satisfactionRate) / 2;
    
    if (overallPerformance > 80) return 'excellent';
    if (overallPerformance > 60) return 'good';
    if (overallPerformance > 40) return 'average';
    return 'needs_improvement';
  }
  
  // تولید توصیه‌ها
  getRecommendations() {
    const recommendations = [];
    
    const ratingStats = this.ratingSystem.getRatingStats();
    const cacheStats = this.responseCache.getCacheStats();
    const learningStats = this.advancedLearning.getLearningStats();
    
    // توصیه بر اساس امتیازات
    if (parseFloat(ratingStats.average) < 6) {
      recommendations.push({
        type: 'quality',
        priority: 'high',
        message: 'کیفیت پاسخ‌ها نیاز به بهبود دارد. روی الگوهای موفق تمرکز کنید.'
      });
    }
    
    // توصیه بر اساس کش
    if (parseFloat(this.calculateCacheHitRate()) < 20) {
      recommendations.push({
        type: 'cache',
        priority: 'medium',
        message: 'نرخ استفاده از کش پایین است. پاسخ‌های موفق بیشتری کش کنید.'
      });
    }
    
    // توصیه بر اساس یادگیری
    if (learningStats.totalConversations > 50 && learningStats.patterns.length < 5) {
      recommendations.push({
        type: 'learning',
        priority: 'medium',
        message: 'الگوهای یادگیری کم هستند. تنوع بیشتری در سوالات ایجاد کنید.'
      });
    }
    
    return recommendations;
  }
}

module.exports = AnalyticsEngine;
