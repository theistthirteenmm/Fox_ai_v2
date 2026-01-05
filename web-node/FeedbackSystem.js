// Feedback and Response Correction System
class FeedbackSystem {
  constructor(advancedLearning) {
    this.advancedLearning = advancedLearning;
    this.pendingFeedback = new Map(); // ذخیره پیام‌های منتظر فیدبک
    this.corrections = new Map(); // ذخیره اصلاحات
    this.feedbackPatterns = new Map(); // الگوهای فیدبک
    this.lastBotMessage = new Map(); // آخرین پیام هر کاربر
    
    this.initializeFeedbackPatterns();
  }
  
  // تعریف الگوهای فیدبک
  initializeFeedbackPatterns() {
    // ترتیب مهم هست - ابتدا الگوهای دقیق‌تر
    this.feedbackPatterns.set('remove', [
      /دیگه (.+) نگو/,
      /(.+) رو حذف کن/,
      /(.+) رو نگو/,
      /(.+) رو برداش/,
      /دیگه (.+) نیار/
    ]);
    
    this.feedbackPatterns.set('replace', [
      /به جای (.+) بگو (.+)/,
      /(.+) رو با (.+) عوض کن/,
      /بجای (.+) بنویس (.+)/
    ]);
    
    this.feedbackPatterns.set('add', [
      /(.+) رو اضافه کن/,
      /(.+) هم بگو/,
      /(.+) رو هم بنویس/,
      /بیشتر (.+) باش/
    ]);
    
    this.feedbackPatterns.set('tone', [
      /مودبانه تر باش/,
      /صمیمی تر باش/,
      /جدی تر باش/,
      /شوخ تر باش/,
      /رسمی تر باش/,
      /دوستانه تر باش/
    ]);
    
    this.feedbackPatterns.set('length', [
      /کوتاه تر بنویس/,
      /طولانی تر بنویس/,
      /خلاصه تر باش/,
      /بیشتر توضیح بده/
    ]);
  }
  
  // ذخیره آخرین پیام bot
  recordBotMessage(userId, message) {
    this.lastBotMessage.set(userId, {
      content: message,
      timestamp: Date.now()
    });
  }
  
  // تشخیص فیدبک از پیام کاربر
  detectFeedback(userMessage, userId) {
    const msg = userMessage.toLowerCase();
    
    // چک کردن الگوهای مختلف فیدبک
    for (const [type, patterns] of this.feedbackPatterns) {
      for (const pattern of patterns) {
        const match = msg.match(pattern);
        if (match) {
          return {
            type: type,
            match: match,
            originalMessage: this.lastBotMessage.get(userId)
          };
        }
      }
    }
    
    return null;
  }
  
  // پردازش فیدبک و اصلاح پاسخ
  processFeedback(feedback, userId) {
    if (!feedback.originalMessage) {
      return "متأسفم، آخرین پیامم رو پیدا نکردم. لطفاً دوباره بگید چی رو تغییر بدم.";
    }
    
    const originalContent = feedback.originalMessage.content;
    let correctedContent = originalContent;
    let feedbackResponse = "";
    
    switch (feedback.type) {
      case 'replace':
        const oldText = feedback.match[1];
        const newText = feedback.match[2] || feedback.match[1];
        correctedContent = originalContent.replace(new RegExp(oldText, 'gi'), newText);
        feedbackResponse = `✅ "${oldText}" رو با "${newText}" عوض کردم:`;
        break;
        
      case 'remove':
        const removeText = feedback.match[1];
        correctedContent = originalContent.replace(new RegExp(removeText, 'gi'), '').replace(/\s+/g, ' ').trim();
        feedbackResponse = `✅ "${removeText}" رو حذف کردم:`;
        break;
        
      case 'add':
        const addText = feedback.match[1];
        correctedContent = originalContent + `\n\n${addText}`;
        feedbackResponse = `✅ "${addText}" رو اضافه کردم:`;
        break;
        
      case 'tone':
        correctedContent = this.adjustTone(originalContent, feedback.match[0]);
        feedbackResponse = `✅ سبک نوشتارم رو تغییر دادم:`;
        break;
        
      case 'length':
        correctedContent = this.adjustLength(originalContent, feedback.match[0]);
        feedbackResponse = `✅ طول پیامم رو تنظیم کردم:`;
        break;
    }
    
    // ذخیره اصلاح برای یادگیری
    this.recordCorrection(originalContent, correctedContent, feedback, userId);
    
    // به‌روزرسانی آخرین پیام
    this.recordBotMessage(userId, correctedContent);
    
    return `${feedbackResponse}\n\n${correctedContent}`;
  }
  
  // تنظیم لحن پیام
  adjustTone(content, toneRequest) {
    if (toneRequest.includes('مودبانه')) {
      return content.replace(/!/g, '.').replace(/😊/g, '🙏') + '\n\nبا احترام، Fox';
    } else if (toneRequest.includes('صمیمی')) {
      return content.replace(/\./g, '!') + ' 😊💙';
    } else if (toneRequest.includes('جدی')) {
      return content.replace(/[😊🦊💙!]/g, '').replace(/\n\n.*روز.*ماه.*/g, '');
    } else if (toneRequest.includes('شوخ')) {
      return content + '\n\n😄 امیدوارم خندیده باشی!';
    } else if (toneRequest.includes('رسمی')) {
      return content.replace(/[😊🦊💙]/g, '').replace(/تو/g, 'شما');
    } else if (toneRequest.includes('دوستانه')) {
      return content + '\n\n🤝 همیشه در خدمتتم دوست عزیز!';
    }
    
    return content;
  }
  
  // تنظیم طول پیام
  adjustLength(content, lengthRequest) {
    if (lengthRequest.includes('کوتاه') || lengthRequest.includes('خلاصه')) {
      // حذف جملات اضافی
      return content.split('\n')[0].substring(0, 100) + '...';
    } else if (lengthRequest.includes('طولانی') || lengthRequest.includes('بیشتر')) {
      // اضافه کردن توضیحات
      return content + '\n\nبرای اطلاعات بیشتر، می‌تونید سوالات دیگه‌تون رو بپرسید. من همیشه آماده کمک هستم!';
    }
    
    return content;
  }
  
  // ذخیره اصلاح برای یادگیری
  recordCorrection(original, corrected, feedback, userId) {
    const correction = {
      original: original,
      corrected: corrected,
      feedbackType: feedback.type,
      feedbackText: feedback.match[0],
      userId: userId,
      timestamp: Date.now(),
      quality: this.calculateCorrectionQuality(original, corrected)
    };
    
    this.corrections.set(Date.now().toString(), correction);
    
    // اطلاع به سیستم یادگیری
    this.advancedLearning.recordCorrection(correction);
    
    console.log(`📝 Correction recorded: ${feedback.type} - Quality: ${correction.quality}`);
  }
  
  // محاسبه کیفیت اصلاح
  calculateCorrectionQuality(original, corrected) {
    let score = 5;
    
    // اگر طول بهتر شده
    if (Math.abs(corrected.length - 150) < Math.abs(original.length - 150)) score += 1;
    
    // اگر ایموجی مناسب داره
    if (corrected.includes('✅')) score += 1;
    
    // اگر محتوا بهتر شده
    if (corrected.length > original.length * 0.8) score += 1;
    
    return Math.min(score, 10);
  }
  
  // آمار اصلاحات
  getCorrectionStats() {
    const corrections = Array.from(this.corrections.values());
    const totalCorrections = corrections.length;
    
    if (totalCorrections === 0) {
      return {
        total: 0,
        avgQuality: 0,
        types: {}
      };
    }
    
    const avgQuality = corrections.reduce((sum, c) => sum + c.quality, 0) / totalCorrections;
    
    const types = {};
    corrections.forEach(c => {
      types[c.feedbackType] = (types[c.feedbackType] || 0) + 1;
    });
    
    return {
      total: totalCorrections,
      avgQuality: avgQuality.toFixed(2),
      types: types,
      recent: corrections.slice(-5).map(c => ({
        type: c.feedbackType,
        quality: c.quality,
        timestamp: new Date(c.timestamp).toLocaleString('fa-IR')
      }))
    };
  }
}

module.exports = FeedbackSystem;
