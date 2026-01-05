// Dataset Management System
class DatasetManager {
  constructor(database, datasetLearning) {
    this.database = database;
    this.datasetLearning = datasetLearning;
    this.supportedFormats = ['json', 'csv', 'txt'];
    this.categories = [
      'general', 'technology', 'science', 'history', 'literature',
      'medicine', 'law', 'business', 'education', 'entertainment',
      'sports', 'cooking', 'travel', 'philosophy', 'psychology'
    ];
  }
  
  // اضافه کردن دیتاست جدید
  async addDataset(name, data, category = 'general', source = 'manual') {
    try {
      // اعتبارسنجی
      if (!this.validateDataset(data)) {
        throw new Error('فرمت دیتاست نامعتبر است');
      }
      
      // پردازش و تمیز کردن داده‌ها
      const processedData = this.processDataset(data, category);
      
      // ذخیره در فایل
      const filePath = `datasets/${name}_${Date.now()}.json`;
      await this.saveDatasetFile(filePath, processedData);
      
      // ثبت در دیتابیس
      await this.database.query(`
        INSERT INTO datasets (name, category, source, file_path, entry_count, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [name, category, source, filePath, processedData.length, new Date().toISOString()]);
      
      // بارگذاری مجدد دیتاست‌ها
      this.datasetLearning.loadDatasets();
      
      return {
        success: true,
        message: `دیتاست "${name}" با ${processedData.length} ورودی اضافه شد`,
        entries: processedData.length,
        category: category
      };
      
    } catch (error) {
      return {
        success: false,
        message: `خطا در اضافه کردن دیتاست: ${error.message}`
      };
    }
  }
  
  // اضافه کردن مکالمات به دیتابیس
  async addConversations(conversations, source = 'import') {
    try {
      let addedCount = 0;
      
      for (const conv of conversations) {
        if (this.validateConversation(conv)) {
          // ذخیره در جدول مکالمات
          await this.database.query(`
            INSERT INTO fox_conversations (user_message, bot_response, user_id, created_at, source)
            VALUES (?, ?, ?, ?, ?)
          `, [
            conv.user || conv.question || conv.q,
            conv.bot || conv.answer || conv.a,
            conv.user_id || 'imported_user',
            conv.timestamp || new Date().toISOString(),
            source
          ]);
          
          addedCount++;
        }
      }
      
      return {
        success: true,
        message: `${addedCount} مکالمه به دیتابیس اضافه شد`,
        count: addedCount
      };
      
    } catch (error) {
      return {
        success: false,
        message: `خطا در اضافه کردن مکالمات: ${error.message}`
      };
    }
  }
  
  // پردازش دیتاست
  processDataset(data, category) {
    const processed = [];
    
    data.forEach((item, index) => {
      try {
        let processedItem = {};
        
        // تشخیص فرمت
        if (item.q && item.a) {
          processedItem = { q: item.q.trim(), a: item.a.trim() };
        } else if (item.question && item.answer) {
          processedItem = { q: item.question.trim(), a: item.answer.trim() };
        } else if (item.user && item.bot) {
          processedItem = { q: item.user.trim(), a: item.bot.trim() };
        } else if (Array.isArray(item) && item.length >= 2) {
          processedItem = { q: item[0].trim(), a: item[1].trim() };
        }
        
        // اضافه کردن متادیتا
        if (processedItem.q && processedItem.a) {
          processedItem.category = category;
          processedItem.id = `${category}_${index}`;
          processedItem.weight = this.calculateWeight(processedItem);
          processed.push(processedItem);
        }
        
      } catch (error) {
        console.log(`خطا در پردازش آیتم ${index}:`, error.message);
      }
    });
    
    return processed;
  }
  
  // محاسبه وزن آیتم
  calculateWeight(item) {
    let weight = 1;
    
    // طول مناسب سوال و جواب
    if (item.q.length > 10 && item.q.length < 200) weight += 0.5;
    if (item.a.length > 20 && item.a.length < 500) weight += 0.5;
    
    // وجود کلمات کلیدی مفید
    const keywords = ['چطور', 'چرا', 'چی', 'کی', 'کجا', 'چند'];
    if (keywords.some(kw => item.q.includes(kw))) weight += 0.3;
    
    // فارسی بودن
    if (this.isPersian(item.q) && this.isPersian(item.a)) weight += 0.2;
    
    return Math.min(weight, 3);
  }
  
  // تشخیص فارسی بودن
  isPersian(text) {
    const persianRegex = /[\u0600-\u06FF]/;
    const persianChars = text.match(/[\u0600-\u06FF]/g) || [];
    return persianChars.length / text.length > 0.3;
  }
  
  // اعتبارسنجی دیتاست
  validateDataset(data) {
    if (!Array.isArray(data)) return false;
    if (data.length === 0) return false;
    
    // چک کردن حداقل 50% آیتم‌ها معتبر باشن
    let validCount = 0;
    const sampleSize = Math.min(10, data.length);
    
    for (let i = 0; i < sampleSize; i++) {
      const item = data[i];
      if (this.validateDatasetItem(item)) {
        validCount++;
      }
    }
    
    return validCount / sampleSize >= 0.5;
  }
  
  // اعتبارسنجی آیتم دیتاست
  validateDatasetItem(item) {
    if (!item) return false;
    
    // فرمت‌های مختلف
    if (item.q && item.a) return true;
    if (item.question && item.answer) return true;
    if (item.user && item.bot) return true;
    if (Array.isArray(item) && item.length >= 2) return true;
    
    return false;
  }
  
  // اعتبارسنجی مکالمه
  validateConversation(conv) {
    if (!conv) return false;
    
    const userMsg = conv.user || conv.question || conv.q;
    const botMsg = conv.bot || conv.answer || conv.a;
    
    return userMsg && botMsg && 
           typeof userMsg === 'string' && 
           typeof botMsg === 'string' &&
           userMsg.trim().length > 0 && 
           botMsg.trim().length > 0;
  }
  
  // ذخیره فایل دیتاست
  async saveDatasetFile(filePath, data) {
    const fs = require('fs').promises;
    const path = require('path');
    
    // ایجاد پوشه در صورت عدم وجود
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    
    // ذخیره فایل
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
  }
  
  // دریافت لیست دیتاست‌ها
  async getDatasetsList() {
    try {
      const datasets = await this.database.query(`
        SELECT name, category, entry_count, created_at, source
        FROM datasets 
        ORDER BY created_at DESC
      `);
      
      return {
        success: true,
        datasets: datasets,
        total: datasets.length
      };
      
    } catch (error) {
      return {
        success: false,
        message: `خطا در دریافت لیست: ${error.message}`
      };
    }
  }
  
  // حذف دیتاست
  async removeDataset(name) {
    try {
      const result = await this.database.query(`
        DELETE FROM datasets WHERE name = ?
      `, [name]);
      
      if (result.changes > 0) {
        // بارگذاری مجدد
        this.datasetLearning.loadDatasets();
        
        return {
          success: true,
          message: `دیتاست "${name}" حذف شد`
        };
      } else {
        return {
          success: false,
          message: `دیتاست "${name}" پیدا نشد`
        };
      }
      
    } catch (error) {
      return {
        success: false,
        message: `خطا در حذف: ${error.message}`
      };
    }
  }
  
  // آمار دیتاست‌ها
  async getDatasetStats() {
    try {
      const stats = await this.database.query(`
        SELECT 
          category,
          COUNT(*) as count,
          SUM(entry_count) as total_entries,
          AVG(entry_count) as avg_entries
        FROM datasets 
        GROUP BY category
        ORDER BY total_entries DESC
      `);
      
      const totalDatasets = await this.database.query(`
        SELECT COUNT(*) as total FROM datasets
      `);
      
      const totalEntries = await this.database.query(`
        SELECT SUM(entry_count) as total FROM datasets
      `);
      
      return {
        success: true,
        totalDatasets: totalDatasets[0]?.total || 0,
        totalEntries: totalEntries[0]?.total || 0,
        byCategory: stats,
        supportedCategories: this.categories
      };
      
    } catch (error) {
      return {
        success: false,
        message: `خطا در دریافت آمار: ${error.message}`
      };
    }
  }
  
  // پیشنهاد دیتاست‌های مفید
  suggestDatasets() {
    return {
      general: [
        'مکالمات روزمره فارسی',
        'سوال و جواب عمومی',
        'احوال‌پرسی و تعارفات'
      ],
      technology: [
        'برنامه‌نویسی و کدنویسی',
        'هوش مصنوعی و یادگیری ماشین',
        'شبکه و امنیت'
      ],
      science: [
        'فیزیک و ریاضی',
        'شیمی و زیست‌شناسی',
        'نجوم و زمین‌شناسی'
      ],
      education: [
        'آموزش زبان فارسی',
        'تاریخ ایران',
        'ادبیات کلاسیک'
      ]
    };
  }
}

module.exports = DatasetManager;
