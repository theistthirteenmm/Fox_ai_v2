// Advanced Learning System with Ollama Integration
class AdvancedLearning {
  constructor() {
    this.conversationHistory = [];
    this.learningPatterns = new Map();
    this.responseQuality = new Map();
    this.userPreferences = new Map();
    this.contextMemory = [];
    this.maxContextSize = 10;
  }
  
  // ذخیره مکالمه با کیفیت‌سنجی
  recordConversation(userMessage, botResponse, userId, feedback = null) {
    const conversation = {
      user: userMessage,
      bot: botResponse,
      userId: userId,
      timestamp: Date.now(),
      feedback: feedback,
      quality: this.assessResponseQuality(userMessage, botResponse)
    };
    
    this.conversationHistory.push(conversation);
    this.updateLearningPatterns(conversation);
    this.updateContextMemory(conversation);
    
    // حفظ حداکثر 1000 مکالمه
    if (this.conversationHistory.length > 1000) {
      this.conversationHistory.shift();
    }
  }
  
  // ارزیابی کیفیت پاسخ
  assessResponseQuality(userMessage, botResponse) {
    let score = 5; // امتیاز پایه
    
    // طول مناسب پاسخ
    if (botResponse.length > 20 && botResponse.length < 500) score += 1;
    
    // وجود ایموجی
    if (botResponse.includes('🦊') || /[😊🎯✅❤️💙]/.test(botResponse)) score += 1;
    
    // پاسخ فارسی
    if (this.isPersian(botResponse)) score += 1;
    
    // مرتبط بودن با سوال
    if (this.isRelevant(userMessage, botResponse)) score += 2;
    
    return Math.min(score, 10);
  }
  
  // تشخیص فارسی بودن
  isPersian(text) {
    const persianRegex = /[\u0600-\u06FF]/;
    return persianRegex.test(text);
  }
  
  // تشخیص مرتبط بودن
  isRelevant(question, answer) {
    const questionWords = question.toLowerCase().split(' ');
    const answerWords = answer.toLowerCase().split(' ');
    
    let commonWords = 0;
    questionWords.forEach(word => {
      if (answerWords.includes(word) && word.length > 2) {
        commonWords++;
      }
    });
    
    return commonWords > 0;
  }
  
  // به‌روزرسانی الگوهای یادگیری
  updateLearningPatterns(conversation) {
    const pattern = this.extractPattern(conversation.user);
    
    if (!this.learningPatterns.has(pattern)) {
      this.learningPatterns.set(pattern, {
        count: 0,
        responses: [],
        avgQuality: 0
      });
    }
    
    const patternData = this.learningPatterns.get(pattern);
    patternData.count++;
    patternData.responses.push({
      response: conversation.bot,
      quality: conversation.quality,
      timestamp: conversation.timestamp
    });
    
    // محاسبه میانگین کیفیت
    const totalQuality = patternData.responses.reduce((sum, r) => sum + r.quality, 0);
    patternData.avgQuality = totalQuality / patternData.responses.length;
  }
  
  // استخراج الگو از پیام
  extractPattern(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('سلام') || msg.includes('درود')) return 'greeting';
    if (msg.includes('چطور') || msg.includes('حال')) return 'how_are_you';
    if (msg.includes('کی هست') || msg.includes('چی هست')) return 'what_is';
    if (msg.includes('کمک') || msg.includes('راهنما')) return 'help_request';
    if (msg.includes('ممنون') || msg.includes('متشکر')) return 'thanks';
    if (msg.includes('خداحافظ') || msg.includes('بای')) return 'goodbye';
    
    return 'general';
  }
  
  // به‌روزرسانی حافظه زمینه
  updateContextMemory(conversation) {
    this.contextMemory.push({
      user: conversation.user,
      bot: conversation.bot,
      timestamp: conversation.timestamp
    });
    
    if (this.contextMemory.length > this.maxContextSize) {
      this.contextMemory.shift();
    }
  }
  
  // تولید prompt بهبود یافته برای Ollama
  generateEnhancedPrompt(message, userId) {
    let prompt = `تو Fox هستی، دستیار هوش مصنوعی فارسیزبان حامد. همیشه به فارسی پاسخ بده و مفید باش.\n\n`;
    
    // اضافه کردن زمینه از مکالمات قبلی
    if (this.contextMemory.length > 0) {
      prompt += `مکالمات اخیر:\n`;
      this.contextMemory.slice(-3).forEach(conv => {
        prompt += `کاربر: ${conv.user}\nFox: ${conv.bot}\n\n`;
      });
    }
    
    // اضافه کردن الگوهای یادگیری شده
    const pattern = this.extractPattern(message);
    if (this.learningPatterns.has(pattern)) {
      const patternData = this.learningPatterns.get(pattern);
      const bestResponse = patternData.responses
        .sort((a, b) => b.quality - a.quality)[0];
      
      if (bestResponse && bestResponse.quality > 7) {
        prompt += `نمونه پاسخ خوب برای این نوع سوال: "${bestResponse.response}"\n\n`;
      }
    }
    
    prompt += `سوال جدید:\nکاربر: ${message}\nFox:`;
    
    return prompt;
  }
  
  // دریافت آمار یادگیری
  getLearningStats() {
    const totalConversations = this.conversationHistory.length;
    const avgQuality = totalConversations > 0 
      ? this.conversationHistory.reduce((sum, conv) => sum + conv.quality, 0) / totalConversations 
      : 0;
    
    const patterns = Array.from(this.learningPatterns.entries())
      .map(([pattern, data]) => ({
        pattern,
        count: data.count,
        avgQuality: data.avgQuality
      }))
      .sort((a, b) => b.count - a.count);
    
    return {
      totalConversations,
      avgQuality: avgQuality.toFixed(2),
      patterns: patterns.slice(0, 5),
      contextSize: this.contextMemory.length
    };
  }
  
  // ثبت امتیاز برای یادگیری
  recordRating(ratingRecord) {
    // اضافه کردن امتیاز به مکالمه موجود
    const existingConv = this.conversationHistory.find(conv => 
      conv.user === ratingRecord.userMessage && 
      conv.bot === ratingRecord.botResponse
    );
    
    if (existingConv) {
      existingConv.userRating = ratingRecord.rating;
      existingConv.ratingType = ratingRecord.ratingType;
      
      // اگر امتیاز بالا بود، به عنوان نمونه خوب ذخیره کن
      if (ratingRecord.rating >= 8) {
        const pattern = this.extractPattern(ratingRecord.userMessage);
        this.updateLearningPatterns({
          user: ratingRecord.userMessage,
          bot: ratingRecord.botResponse,
          userId: ratingRecord.userId,
          timestamp: ratingRecord.timestamp,
          quality: ratingRecord.rating,
          isHighRated: true
        });
      }
    }
  }
  
  // یادگیری خودکار از الگوهای موفق
  autoLearnFromPatterns() {
    // پیدا کردن پاسخ‌های با امتیاز بالا
    const highRatedResponses = this.conversationHistory
      .filter(conv => conv.userRating && conv.userRating >= 8)
      .slice(-20); // 20 پاسخ اخیر با امتیاز بالا
    
    // گروه‌بندی بر اساس الگو
    const patternGroups = new Map();
    highRatedResponses.forEach(conv => {
      const pattern = this.extractPattern(conv.user);
      if (!patternGroups.has(pattern)) {
        patternGroups.set(pattern, []);
      }
      patternGroups.get(pattern).push(conv);
    });
    
    // استخراج الگوهای موفق
    const successPatterns = [];
    patternGroups.forEach((conversations, pattern) => {
      if (conversations.length >= 2) { // حداقل 2 نمونه موفق
        const avgRating = conversations.reduce((sum, c) => sum + c.userRating, 0) / conversations.length;
        if (avgRating >= 8.5) {
          successPatterns.push({
            pattern: pattern,
            examples: conversations.slice(0, 3), // 3 نمونه برتر
            avgRating: avgRating,
            count: conversations.length
          });
        }
      }
    });
    
    return successPatterns;
  }
  
  // به‌روزرسانی یادگیری از اصلاحات
  updateLearningFromCorrection(correction) {
    const pattern = this.extractPattern(correction.original);
    
    if (!this.learningPatterns.has(pattern)) {
      this.learningPatterns.set(pattern, {
        count: 0,
        responses: [],
        avgQuality: 0,
        corrections: []
      });
    }
    
    const patternData = this.learningPatterns.get(pattern);
    
    // اضافه کردن اصلاح
    patternData.corrections.push({
      original: correction.original,
      corrected: correction.corrected,
      feedbackType: correction.feedbackType,
      quality: correction.quality,
      timestamp: correction.timestamp
    });
    
    // اگر اصلاح کیفیت بالایی داره، به عنوان نمونه خوب ذخیره کن
    if (correction.quality > 7) {
      patternData.responses.push({
        response: correction.corrected,
        quality: correction.quality,
        timestamp: correction.timestamp,
        isFromCorrection: true
      });
      
      // محاسبه مجدد میانگین کیفیت
      const totalQuality = patternData.responses.reduce((sum, r) => sum + r.quality, 0);
      patternData.avgQuality = totalQuality / patternData.responses.length;
    }
  }
}

module.exports = AdvancedLearning;
