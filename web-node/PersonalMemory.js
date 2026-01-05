// Personal Memory & Emotional Intelligence System
class PersonalMemory {
  constructor(database) {
    this.database = database;
    this.userMemories = new Map();
    this.emotionalStates = new Map();
    this.initializeMemoryTables();
  }

  async initializeMemoryTables() {
    try {
      await this.database.db.exec(`
        CREATE TABLE IF NOT EXISTS user_memories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          memory_type TEXT NOT NULL,
          memory_key TEXT NOT NULL,
          memory_value TEXT NOT NULL,
          importance INTEGER DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE IF NOT EXISTS emotional_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          emotion TEXT NOT NULL,
          confidence REAL NOT NULL,
          message TEXT,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } catch (error) {
      console.log('Memory tables already exist');
    }
  }

  // تشخیص حالت عاطفی
  detectEmotion(message) {
    const emotions = {
      happy: ['خوشحال', 'شاد', '😊', '😄', '🎉', 'عالی', 'فوق‌العاده', 'خیلی خوب'],
      sad: ['ناراحت', 'غمگین', '😢', '😭', 'بد', 'افسرده', 'دلگیر'],
      angry: ['عصبانی', 'خشمگین', '😠', '😡', 'کلافه', 'آزرده'],
      excited: ['هیجان‌زده', 'پرانرژی', '🚀', '⚡', 'فوری', 'سریع'],
      worried: ['نگران', 'استرس', 'مضطرب', 'ترس', 'نگرانی'],
      tired: ['خسته', 'کوفته', '😴', 'بی‌حال', 'کسل']
    };

    let detectedEmotion = 'neutral';
    let maxScore = 0;

    for (let [emotion, keywords] of Object.entries(emotions)) {
      let score = 0;
      keywords.forEach(keyword => {
        if (message.includes(keyword)) score++;
      });
      if (score > maxScore) {
        maxScore = score;
        detectedEmotion = emotion;
      }
    }

    return { emotion: detectedEmotion, confidence: maxScore / 10 };
  }

  // ذخیره حالت عاطفی
  async saveEmotion(userId, emotion, confidence, message) {
    try {
      await this.database.db.run(
        'INSERT INTO emotional_history (user_id, emotion, confidence, message) VALUES (?, ?, ?, ?)',
        [userId, emotion, confidence, message]
      );
      this.emotionalStates.set(userId, { emotion, confidence, timestamp: Date.now() });
    } catch (error) {
      console.log('Error saving emotion:', error);
    }
  }

  // ذخیره خاطره شخصی
  async saveMemory(userId, type, key, value, importance = 1) {
    try {
      await this.database.db.run(
        'INSERT OR REPLACE INTO user_memories (user_id, memory_type, memory_key, memory_value, importance, updated_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)',
        [userId, type, key, value, importance]
      );
      
      if (!this.userMemories.has(userId)) {
        this.userMemories.set(userId, new Map());
      }
      this.userMemories.get(userId).set(`${type}:${key}`, { value, importance });
    } catch (error) {
      console.log('Error saving memory:', error);
    }
  }

  // بازیابی خاطره
  async getMemory(userId, type, key) {
    try {
      const result = await this.database.db.get(
        'SELECT memory_value, importance FROM user_memories WHERE user_id = ? AND memory_type = ? AND memory_key = ?',
        [userId, type, key]
      );
      return result ? result.memory_value : null;
    } catch (error) {
      return null;
    }
  }

  // تحلیل پیام برای استخراج اطلاعات شخصی
  async analyzePersonalInfo(userId, message) {
    const patterns = {
      job: /کارم|شغلم|کار می‌کنم|هستم ([^.!?]+)/,
      hobby: /علاقه دارم|دوست دارم|هوایم ([^.!?]+)/,
      family: /خانواده|همسرم|بچه‌هام|پدرم|مادرم ([^.!?]+)/,
      location: /زندگی می‌کنم|ساکن|شهرم ([^.!?]+)/,
      age: /سالمه|ساله هستم|(\d+) سال/
    };

    for (let [type, pattern] of Object.entries(patterns)) {
      const match = message.match(pattern);
      if (match) {
        await this.saveMemory(userId, 'personal', type, match[1] || match[0], 3);
      }
    }
  }

  // تولید پاسخ عاطفی
  generateEmotionalResponse(emotion, confidence) {
    const responses = {
      happy: ['خوشحالم که خوشحالی! 😊', 'عالیه! منم خوشحال شدم! 🎉'],
      sad: ['متأسفم که ناراحتی... 😔', 'امیدوارم حالت بهتر بشه 💙'],
      angry: ['درکت می‌کنم... گاهی همه عصبانی می‌شیم 😌', 'بیا آروم باش، قضیه چیه؟'],
      excited: ['وای چه هیجان‌انگیز! 🚀', 'منم هیجان‌زده شدم! ⚡'],
      worried: ['نگران نباش، همه چی درست می‌شه 🤗', 'بگو ببینم چی نگرانته؟'],
      tired: ['استراحت کن عزیزم 😴', 'خسته‌ای؟ بیا کمی ریلکس کن']
    };

    if (confidence > 0.3 && responses[emotion]) {
      return responses[emotion][Math.floor(Math.random() * responses[emotion].length)];
    }
    return null;
  }

  // بازیابی خاطرات مهم کاربر
  async getUserMemories(userId) {
    try {
      const memories = await this.database.db.all(
        'SELECT memory_type, memory_key, memory_value, importance FROM user_memories WHERE user_id = ? ORDER BY importance DESC, updated_at DESC LIMIT 10',
        [userId]
      );
      return memories;
    } catch (error) {
      return [];
    }
  }
}

module.exports = PersonalMemory;
