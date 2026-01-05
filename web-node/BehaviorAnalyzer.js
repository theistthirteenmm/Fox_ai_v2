// User Behavior Analysis System
class BehaviorAnalyzer {
  constructor() {
    this.userProfiles = new Map(); // پروفایل رفتاری کاربران
    this.interactionHistory = new Map(); // تاریخچه تعاملات
    this.topicInterests = new Map(); // علایق موضوعی
  }
  
  // تحلیل پیام کاربر
  analyzeUserMessage(userId, message, timestamp = Date.now()) {
    if (!this.userProfiles.has(userId)) {
      this.initializeUserProfile(userId);
    }
    
    const profile = this.userProfiles.get(userId);
    
    // تحلیل طول پیام
    this.analyzeMessageLength(profile, message);
    
    // تحلیل موضوع
    this.analyzeTopics(profile, message);
    
    // تحلیل سبک نوشتار
    this.analyzeWritingStyle(profile, message);
    
    // تحلیل زمان فعالیت
    this.analyzeActivityTime(profile, timestamp);
    
    // تحلیل نوع سوال
    this.analyzeQuestionType(profile, message);
    
    // ذخیره تعامل
    this.recordInteraction(userId, message, timestamp);
    
    return profile;
  }
  
  // مقداردهی اولیه پروفایل کاربر
  initializeUserProfile(userId) {
    this.userProfiles.set(userId, {
      userId: userId,
      messageCount: 0,
      avgMessageLength: 0,
      writingStyle: {
        formal: 0,
        casual: 0,
        emoji_usage: 0,
        question_marks: 0
      },
      topics: new Map(),
      questionTypes: new Map(),
      activityTimes: {
        morning: 0,   // 6-12
        afternoon: 0, // 12-18
        evening: 0,   // 18-24
        night: 0      // 0-6
      },
      preferences: {
        responseLength: 'medium', // short, medium, long
        tone: 'friendly',         // formal, friendly, casual
        detail: 'balanced'        // brief, balanced, detailed
      },
      lastActivity: Date.now(),
      createdAt: Date.now()
    });
  }
  
  // تحلیل طول پیام
  analyzeMessageLength(profile, message) {
    profile.messageCount++;
    const currentLength = message.length;
    profile.avgMessageLength = 
      (profile.avgMessageLength * (profile.messageCount - 1) + currentLength) / profile.messageCount;
    
    // تشخیص ترجیح طول پاسخ
    if (profile.avgMessageLength < 50) {
      profile.preferences.responseLength = 'short';
    } else if (profile.avgMessageLength > 150) {
      profile.preferences.responseLength = 'long';
    }
  }
  
  // تحلیل موضوعات
  analyzeTopics(profile, message) {
    const topics = this.extractTopics(message);
    
    topics.forEach(topic => {
      const currentCount = profile.topics.get(topic) || 0;
      profile.topics.set(topic, currentCount + 1);
    });
  }
  
  // استخراج موضوعات از پیام
  extractTopics(message) {
    const msg = message.toLowerCase();
    const topics = [];
    
    // موضوعات فنی
    if (msg.includes('برنامه') || msg.includes('کد') || msg.includes('سایت')) topics.push('technology');
    if (msg.includes('هوش مصنوعی') || msg.includes('ai') || msg.includes('یادگیری')) topics.push('ai');
    
    // موضوعات شخصی
    if (msg.includes('احساس') || msg.includes('حال') || msg.includes('خسته')) topics.push('personal');
    if (msg.includes('کار') || msg.includes('شغل') || msg.includes('پروژه')) topics.push('work');
    
    // موضوعات آموزشی
    if (msg.includes('یاد') || msg.includes('آموزش') || msg.includes('چطور')) topics.push('learning');
    
    // موضوعات سرگرمی
    if (msg.includes('فیلم') || msg.includes('بازی') || msg.includes('موزیک')) topics.push('entertainment');
    
    return topics.length > 0 ? topics : ['general'];
  }
  
  // تحلیل سبک نوشتار
  analyzeWritingStyle(profile, message) {
    // رسمی یا غیررسمی
    if (message.includes('شما') || message.includes('جناب')) {
      profile.writingStyle.formal++;
    } else if (message.includes('تو') || message.includes('داداش')) {
      profile.writingStyle.casual++;
    }
    
    // استفاده از ایموجی
    const emojiCount = (message.match(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/gu) || []).length;
    profile.writingStyle.emoji_usage += emojiCount;
    
    // علامت سوال
    profile.writingStyle.question_marks += (message.match(/\؟/g) || []).length;
    
    // تشخیص لحن ترجیحی
    if (profile.writingStyle.formal > profile.writingStyle.casual) {
      profile.preferences.tone = 'formal';
    } else if (profile.writingStyle.casual > profile.writingStyle.formal) {
      profile.preferences.tone = 'casual';
    }
  }
  
  // تحلیل زمان فعالیت
  analyzeActivityTime(profile, timestamp) {
    const hour = new Date(timestamp).getHours();
    
    if (hour >= 6 && hour < 12) profile.activityTimes.morning++;
    else if (hour >= 12 && hour < 18) profile.activityTimes.afternoon++;
    else if (hour >= 18 && hour < 24) profile.activityTimes.evening++;
    else profile.activityTimes.night++;
    
    profile.lastActivity = timestamp;
  }
  
  // تحلیل نوع سوال
  analyzeQuestionType(profile, message) {
    if (message.includes('؟')) {
      const type = this.detectQuestionType(message);
      const currentCount = profile.questionTypes.get(type) || 0;
      profile.questionTypes.set(type, currentCount + 1);
    }
  }
  
  // تشخیص نوع سوال
  detectQuestionType(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('چطور') || msg.includes('چگونه')) return 'how_to';
    if (msg.includes('چی') || msg.includes('چه چیز')) return 'what';
    if (msg.includes('چرا') || msg.includes('علت')) return 'why';
    if (msg.includes('کی') || msg.includes('چه وقت')) return 'when';
    if (msg.includes('کجا') || msg.includes('کدام مکان')) return 'where';
    
    return 'general';
  }
  
  // ذخیره تعامل
  recordInteraction(userId, message, timestamp) {
    if (!this.interactionHistory.has(userId)) {
      this.interactionHistory.set(userId, []);
    }
    
    const history = this.interactionHistory.get(userId);
    history.push({
      message: message,
      timestamp: timestamp,
      length: message.length
    });
    
    // حفظ فقط 100 تعامل اخیر
    if (history.length > 100) {
      history.shift();
    }
  }
  
  // دریافت پروفایل کاربر
  getUserProfile(userId) {
    return this.userProfiles.get(userId) || null;
  }
  
  // تولید توصیه برای پاسخ
  generateResponseRecommendation(userId) {
    const profile = this.getUserProfile(userId);
    if (!profile) return null;
    
    const topTopics = Array.from(profile.topics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
    
    return {
      preferredLength: profile.preferences.responseLength,
      preferredTone: profile.preferences.tone,
      topInterests: topTopics,
      mostActiveTime: this.getMostActiveTime(profile),
      totalInteractions: profile.messageCount
    };
  }
  
  // دریافت زمان فعال‌ترین
  getMostActiveTime(profile) {
    const times = profile.activityTimes;
    const maxTime = Math.max(times.morning, times.afternoon, times.evening, times.night);
    
    if (times.morning === maxTime) return 'morning';
    if (times.afternoon === maxTime) return 'afternoon';
    if (times.evening === maxTime) return 'evening';
    return 'night';
  }
  
  // آمار رفتاری
  getBehaviorStats() {
    const profiles = Array.from(this.userProfiles.values());
    
    if (profiles.length === 0) {
      return { totalUsers: 0, avgInteractions: 0, topTopics: [] };
    }
    
    const totalInteractions = profiles.reduce((sum, p) => sum + p.messageCount, 0);
    const avgInteractions = totalInteractions / profiles.length;
    
    // موضوعات محبوب
    const allTopics = new Map();
    profiles.forEach(profile => {
      profile.topics.forEach((count, topic) => {
        allTopics.set(topic, (allTopics.get(topic) || 0) + count);
      });
    });
    
    const topTopics = Array.from(allTopics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));
    
    return {
      totalUsers: profiles.length,
      avgInteractions: avgInteractions.toFixed(1),
      topTopics: topTopics,
      activeUsers: profiles.filter(p => Date.now() - p.lastActivity < 86400000).length
    };
  }
}

module.exports = BehaviorAnalyzer;
