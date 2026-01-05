// Conversation Learning System
class ConversationLearning {
  constructor(database, datasetLearning) {
    this.database = database;
    this.datasetLearning = datasetLearning;
    this.learningQueue = [];
    this.initializeLearningTables();
  }

  async initializeLearningTables() {
    try {
      await this.database.db.exec(`
        CREATE TABLE IF NOT EXISTS learned_conversations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_message TEXT NOT NULL,
          bot_response TEXT NOT NULL,
          user_id TEXT NOT NULL,
          quality_score REAL DEFAULT 0,
          usage_count INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } catch (error) {
      console.log('Learning tables already exist');
    }
  }

  // تحلیل کیفیت مکالمه
  analyzeConversationQuality(userMessage, botResponse, userFeedback = null) {
    let score = 0.5; // پایه

    // طول پاسخ (پاسخ‌های بلندتر معمولاً بهتر)
    if (botResponse.length > 100) score += 0.1;
    if (botResponse.length > 300) score += 0.1;

    // وجود اطلاعات مفید
    if (botResponse.includes('✅') || botResponse.includes('📊')) score += 0.1;
    
    // عدم وجود خطا
    if (!botResponse.includes('❌') && !botResponse.includes('خطا')) score += 0.1;

    // فیدبک کاربر
    if (userFeedback) {
      if (userFeedback.includes('عالی') || userFeedback.includes('خوب')) score += 0.3;
      if (userFeedback.includes('بد') || userFeedback.includes('اشتباه')) score -= 0.3;
    }

    return Math.max(0, Math.min(1, score));
  }

  // ذخیره مکالمه برای یادگیری
  async saveConversationForLearning(userMessage, botResponse, userId, feedback = null) {
    const quality = this.analyzeConversationQuality(userMessage, botResponse, feedback);
    
    if (quality > 0.6) { // فقط مکالمات با کیفیت
      try {
        await this.database.db.run(
          'INSERT INTO learned_conversations (user_message, bot_response, user_id, quality_score) VALUES (?, ?, ?, ?)',
          [userMessage, botResponse, userId, quality]
        );
        
        // اضافه کردن به دیتاست فعال
        this.datasetLearning.learnedResponses.set(userMessage.toLowerCase(), {
          answer: botResponse,
          weight: quality * 2,
          category: 'learned',
          source: 'conversation_learning',
          learned_at: new Date()
        });

        console.log(`📚 Learned from conversation: ${quality.toFixed(2)} quality`);
      } catch (error) {
        console.log('Error saving learned conversation:', error);
      }
    }
  }

  // تولید دیتاست از مکالمات یادگیری شده
  async generateDatasetFromLearning() {
    try {
      const conversations = await this.database.db.all(
        'SELECT user_message, bot_response, quality_score FROM learned_conversations WHERE quality_score > 0.7 ORDER BY quality_score DESC LIMIT 1000'
      );

      const dataset = conversations.map(conv => ({
        q: conv.user_message,
        a: conv.bot_response,
        category: 'learned_conversation',
        source: 'Fox_AI_Learning',
        quality: conv.quality_score
      }));

      // ذخیره به فایل
      const fs = require('fs');
      fs.writeFileSync(
        '../datasets/learned_conversations.json',
        JSON.stringify(dataset, null, 2),
        'utf8'
      );

      console.log(`💾 Generated dataset with ${dataset.length} learned conversations`);
      return dataset.length;
    } catch (error) {
      console.log('Error generating dataset:', error);
      return 0;
    }
  }

  // بهبود پاسخ بر اساس یادگیری
  async improveResponse(userMessage, currentResponse) {
    try {
      // جستجو برای پاسخ‌های مشابه با کیفیت بالا
      const similar = await this.database.db.get(
        'SELECT bot_response, quality_score FROM learned_conversations WHERE user_message LIKE ? AND quality_score > 0.8 ORDER BY quality_score DESC LIMIT 1',
        [`%${userMessage.substring(0, 20)}%`]
      );

      if (similar && similar.quality_score > 0.8) {
        return similar.bot_response;
      }
    } catch (error) {
      console.log('Error improving response:', error);
    }
    
    return currentResponse;
  }

  // آمار یادگیری
  async getLearningStats() {
    try {
      const stats = await this.database.db.get(
        'SELECT COUNT(*) as total, AVG(quality_score) as avg_quality, MAX(quality_score) as best_quality FROM learned_conversations'
      );
      return stats || { total: 0, avg_quality: 0, best_quality: 0 };
    } catch (error) {
      return { total: 0, avg_quality: 0, best_quality: 0 };
    }
  }
}

module.exports = ConversationLearning;
