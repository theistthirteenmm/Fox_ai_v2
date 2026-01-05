// Rating System for Fox AI
class RatingSystem {
  constructor(advancedLearning) {
    this.advancedLearning = advancedLearning;
    this.ratings = new Map(); // ذخیره امتیازات
    this.pendingRatings = new Map(); // پیام‌های منتظر امتیاز
  }
  
  // ثبت پیام برای امتیازدهی
  recordMessageForRating(userId, userMessage, botResponse) {
    const messageId = Date.now().toString();
    this.pendingRatings.set(messageId, {
      userId: userId,
      userMessage: userMessage,
      botResponse: botResponse,
      timestamp: Date.now()
    });
    
    // نگهداری فقط 10 پیام اخیر برای هر کاربر
    const userMessages = Array.from(this.pendingRatings.entries())
      .filter(([id, msg]) => msg.userId === userId)
      .sort((a, b) => b[1].timestamp - a[1].timestamp);
    
    if (userMessages.length > 10) {
      userMessages.slice(10).forEach(([id]) => {
        this.pendingRatings.delete(id);
      });
    }
    
    return messageId;
  }
  
  // تشخیص امتیازدهی از پیام کاربر
  detectRating(message, userId) {
    const msg = message.toLowerCase().trim();
    
    // امتیاز مثبت
    if (msg === '👍' || msg === '+' || msg === 'خوب بود' || msg === 'عالی' || msg === 'درست') {
      return { type: 'positive', score: 8 };
    }
    
    // امتیاز منفی
    if (msg === '👎' || msg === '-' || msg === 'بد بود' || msg === 'اشتباه' || msg === 'نه') {
      return { type: 'negative', score: 3 };
    }
    
    // امتیاز عالی
    if (msg === '👌' || msg === '💯' || msg === 'فوق العاده' || msg === 'بی نظیر') {
      return { type: 'excellent', score: 10 };
    }
    
    // امتیاز متوسط
    if (msg === '😐' || msg === 'متوسط' || msg === 'قابل قبول') {
      return { type: 'average', score: 5 };
    }
    
    return null;
  }
  
  // ثبت امتیاز
  recordRating(rating, userId) {
    // پیدا کردن آخرین پیام این کاربر
    const userMessages = Array.from(this.pendingRatings.entries())
      .filter(([id, msg]) => msg.userId === userId)
      .sort((a, b) => b[1].timestamp - a[1].timestamp);
    
    if (userMessages.length === 0) {
      return "پیامی برای امتیازدهی پیدا نکردم. لطفاً ابتدا سوالی بپرسید.";
    }
    
    const [messageId, messageData] = userMessages[0];
    
    // ثبت امتیاز
    const ratingRecord = {
      messageId: messageId,
      userId: userId,
      userMessage: messageData.userMessage,
      botResponse: messageData.botResponse,
      rating: rating.score,
      ratingType: rating.type,
      timestamp: Date.now()
    };
    
    this.ratings.set(messageId, ratingRecord);
    
    // حذف از pending
    this.pendingRatings.delete(messageId);
    
    // اطلاع به سیستم یادگیری
    this.advancedLearning.recordRating(ratingRecord);
    
    // پاسخ متناسب
    const responses = {
      'positive': 'ممنون! 😊 از امتیاز مثبت شما خوشحالم. سعی می‌کنم همیشه بهتر باشم!',
      'negative': 'متأسفم 😔 سعی می‌کنم بهتر شم. می‌تونید بگید چی اشتباه بود؟',
      'excellent': 'واای چقدر خوشحالم! 🎉 ممنون از امتیاز عالی! انگیزه گرفتم!',
      'average': 'ممنون از صداقتتون 😊 روی بهتر شدن کار می‌کنم!'
    };
    
    return responses[rating.type];
  }
  
  // آمار امتیازات
  getRatingStats() {
    const ratings = Array.from(this.ratings.values());
    
    if (ratings.length === 0) {
      return {
        total: 0,
        average: 0,
        distribution: {}
      };
    }
    
    const total = ratings.length;
    const average = ratings.reduce((sum, r) => sum + r.rating, 0) / total;
    
    const distribution = {
      excellent: ratings.filter(r => r.rating >= 9).length,
      good: ratings.filter(r => r.rating >= 7 && r.rating < 9).length,
      average: ratings.filter(r => r.rating >= 5 && r.rating < 7).length,
      poor: ratings.filter(r => r.rating < 5).length
    };
    
    return {
      total: total,
      average: average.toFixed(2),
      distribution: distribution,
      recent: ratings.slice(-5).map(r => ({
        rating: r.rating,
        type: r.ratingType,
        timestamp: new Date(r.timestamp).toLocaleString('fa-IR')
      }))
    };
  }
}

module.exports = RatingSystem;
