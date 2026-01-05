// Dataset Learning System for Fox AI - Fixed Version
const fs = require('fs');
const path = require('path');

class DatasetLearning {
  constructor() {
    this.datasets = [];
    this.learnedResponses = new Map();
    this.loadDatasets();
  }
  
  // بارگذاری تمام دیتاستها
  loadDatasets() {
    try {
      const datasetsPath = path.join(__dirname, '..', 'datasets');
      const files = fs.readdirSync(datasetsPath);
      
      files.forEach(file => {
        if (file.endsWith('.json')) {
          try {
            const filePath = path.join(datasetsPath, file);
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            
            console.log(`📚 Dataset loaded: ${file} (${data.length} entries)`);
          
            // اضافه کردن به حافظه یادگیری با وزندهی
            data.forEach(item => {
              if (item.q && item.a) {
                const weight = this.calculateWeight(item);
                this.learnedResponses.set(item.q.toLowerCase(), {
                  answer: item.a,
                  weight: weight,
                  category: item.category || 'general',
                  source: file,
                  learned_at: new Date()
                });
              }
            });
            
            this.datasets.push({
              name: file,
              data: data,
              loaded_at: new Date(),
              category: this.detectCategory(file)
            });
          } catch (error) {
            console.log(`❌ Error loading ${file}: ${error.message}`);
          }
        }
      });
      
      console.log(`🧠 Total learned responses: ${this.learnedResponses.size}`);
      this.analyzeDatasets();
    } catch (error) {
      console.error('❌ Error loading datasets:', error);
    }
  }
  
  // محاسبه وزن اهمیت هر پاسخ
  calculateWeight(item) {
    let weight = 1;
    
    // پاسخهای احساسی وزن بیشتر
    if (item.a.includes('❤️') || item.a.includes('😊') || item.a.includes('💙')) weight += 0.5;
    
    // پاسخهای آموزشی وزن بیشتر
    if (item.category === 'educational' || item.a.length > 100) weight += 0.3;
    
    // پاسخهای شخصی وزن بیشتر
    if (item.a.includes('حامد') || item.a.includes('Fox')) weight += 0.4;
    
    return Math.min(weight, 2); // حداکثر وزن 2
  }
  
  // تشخیص دسته‌بندی فایل
  detectCategory(filename) {
    if (filename.includes('emotional')) return 'emotional';
    if (filename.includes('health')) return 'health';
    if (filename.includes('culture')) return 'culture';
    if (filename.includes('knowledge')) return 'knowledge';
    if (filename.includes('wikipedia')) return 'wikipedia';
    if (filename.includes('persian')) return 'language';
    return 'general';
  }
  
  // تحلیل دیتاستها برای بهبود
  analyzeDatasets() {
    const categories = {};
    let totalWeight = 0;
    
    for (let [question, data] of this.learnedResponses) {
      const category = data.category;
      if (!categories[category]) categories[category] = 0;
      categories[category]++;
      totalWeight += data.weight;
    }
    
    console.log('📊 Dataset Analysis:');
    Object.keys(categories).forEach(cat => {
      console.log(`   ${cat}: ${categories[cat]} entries`);
    });
    console.log(`   Total weight: ${totalWeight.toFixed(1)}`);
  }
  
  // جستجو در دیتاستها با هوش بیشتر
  findResponse(message) {
    const query = message.toLowerCase().trim();
    
    // تشخیص معرفی شخص
    if (this.isPersonIntroduction(query)) {
      return null; // اجازه به سیستم اصلی برای پاسخ
    }
    
    // اگر پیام خیلی کوتاه یا عمومی هست، پاسخ نده
    if (query.length < 10 || 
        query.includes('تست') || 
        query.includes('سلام') ||
        query.includes('چطوری') ||
        query.includes('چند سال')) {
      return null; // بذار Ollama پاسخ بده
    }
    
    // جستجوی دقیق
    if (this.learnedResponses.has(query)) {
      const data = this.learnedResponses.get(query);
      return typeof data === 'string' ? data : data.answer;
    }
    
    // جستجوی فازی با وزندهی
    let bestMatch = null;
    let bestScore = 0;
    
    for (let [question, data] of this.learnedResponses) {
      const score = this.calculateMatchScore(query, question, data);
      if (score > bestScore && score > 0.8) { // افزایش حد آستانه به 80%
        bestScore = score;
        bestMatch = data;
      }
    }
    
    if (bestMatch) {
      return typeof bestMatch === 'string' ? bestMatch : bestMatch.answer;
    }
    
    return null;
  }
  
  // تشخیص معرفی شخص
  isPersonIntroduction(message) {
    const introPatterns = [
      /^من\s+\w+م$/,           // "من رادینم"
      /^اسمم\s+\w+$/,          // "اسمم رادین"
      /^اسم من\s+\w+$/,        // "اسم من رادین"
      /^نامم\s+\w+$/,          // "نامم رادین"
      /^من\s+\w+\s+هستم$/,    // "من رادین هستم"
      /^سلام من\s+\w+م$/       // "سلام من رادینم"
    ];
    
    return introPatterns.some(pattern => pattern.test(message));
  }
  
  // محاسبه امتیاز تطبیق
  calculateMatchScore(input, pattern, data) {
    const inputWords = input.split(' ');
    const patternWords = pattern.split(' ');
    
    // تطبیق کلمات
    let matchCount = 0;
    inputWords.forEach(word => {
      if (patternWords.includes(word)) {
        matchCount++;
      }
    });
    
    let baseScore = matchCount / Math.max(inputWords.length, patternWords.length);
    
    // اضافه کردن وزن اهمیت
    if (typeof data === 'object' && data.weight) {
      baseScore *= data.weight;
    }
    
    return baseScore;
  }
  
  // جستجو در دیتاست برای دستور /search
  searchInDatasets(query) {
    const results = [];
    const searchQuery = query.toLowerCase();
    
    for (let [question, data] of this.learnedResponses) {
      if (question.includes(searchQuery) || 
          (typeof data === 'object' && data.answer.toLowerCase().includes(searchQuery))) {
        results.push({
          question: question,
          answer: typeof data === 'object' ? data.answer : data,
          source: typeof data === 'object' ? data.source : 'unknown',
          category: typeof data === 'object' ? data.category : 'general'
        });
        
        if (results.length >= 5) break; // محدود به 5 نتیجه
      }
    }
    
    return results;
  }
  
  // آمار دیتاستها
  getStats() {
    return {
      totalDatasets: this.datasets.length,
      totalResponses: this.learnedResponses.size,
      datasets: this.datasets.map(d => ({
        name: d.name,
        entries: d.data.length,
        category: d.category,
        loaded_at: d.loaded_at
      }))
    };
  }
}

module.exports = DatasetLearning;
