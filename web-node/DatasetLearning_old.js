// Dataset Learning System for Fox AI
const fs = require('fs');
const path = require('path');

class DatasetLearning {
  constructor() {
    this.datasets = [];
    this.learnedResponses = new Map();
    this.loadDatasets();
  }
  
  // بارگذاری تمام دیتاست‌ها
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
          
          // اضافه کردن به حافظه یادگیری با وزن‌دهی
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
    
    // پاسخ‌های احساسی وزن بیشتر
    if (item.a.includes('❤️') || item.a.includes('😊') || item.a.includes('💙')) weight += 0.5;
    
    // پاسخ‌های آموزشی وزن بیشتر
    if (item.category === 'educational' || item.a.length > 100) weight += 0.3;
    
    // پاسخ‌های شخصی وزن بیشتر
    if (item.a.includes('حامد') || item.a.includes('Fox')) weight += 0.4;
    
    return Math.min(weight, 2); // حداکثر وزن 2
  }
  
  // تشخیص دسته‌بندی دیتاست
  detectCategory(filename) {
    if (filename.includes('emotion')) return 'emotional';
    if (filename.includes('knowledge')) return 'educational';
    if (filename.includes('personal')) return 'personal';
    if (filename.includes('persian')) return 'language';
    return 'general';
  }
  
  // تحلیل دیتاست‌ها برای بهبود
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
  
  // جستجو در دیتاست‌ها با هوش بیشتر
  findResponse(message) {
    const query = message.toLowerCase().trim();
    
    // جستجوی دقیق
    if (this.learnedResponses.has(query)) {
      const data = this.learnedResponses.get(query);
      return typeof data === 'string' ? data : data.answer;
    }
    
    // جستجوی فازی با وزن‌دهی
    let bestMatch = null;
    let bestScore = 0;
    
    for (let [question, data] of this.learnedResponses) {
      const score = this.calculateMatchScore(query, question, data);
      if (score > bestScore && score > 0.3) { // کاهش حد آستانه به 30%
        bestScore = score;
        bestMatch = data;
      }
    }
    
    if (bestMatch) {
      return typeof bestMatch === 'string' ? bestMatch : bestMatch.answer;
    }
    
    return null;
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
    
    // بونوس برای دسته‌بندی‌های مهم
    if (typeof data === 'object') {
      if (data.category === 'emotional') baseScore += 0.1;
      if (data.category === 'personal') baseScore += 0.15;
    }
    
    return Math.min(baseScore, 1);
  }
  
  // اضافه کردن پاسخ جدید با یادگیری
  addResponse(question, answer, category = 'learned') {
    const weight = this.calculateWeight({ q: question, a: answer, category });
    
    this.learnedResponses.set(question.toLowerCase(), {
      answer: answer,
      weight: weight,
      category: category,
      source: 'user_taught',
      learned_at: new Date()
    });
    
    // ذخیره در فایل
    this.saveNewResponse(question, answer, category);
    
    // کمک به رشد Fox
    this.contributeToGrowth(question, answer);
  }
  
  // کمک به رشد Fox از طریق دیتاست
  contributeToGrowth(question, answer) {
    // اگر سوال احساسی باشه، همدلی Fox رشد کنه
    if (question.includes('حس') || question.includes('احساس') || answer.includes('😊')) {
      console.log('🧠 Fox empathy increased from dataset');
    }
    
    // اگر سوال آموزشی باشه، دانش Fox رشد کنه
    if (answer.length > 100 || question.includes('چی') || question.includes('چطور')) {
      console.log('📚 Fox knowledge increased from dataset');
    }
    
    // اگر سوال شوخی باشه، شوخ‌طبعی Fox رشد کنه
    if (answer.includes('😄') || answer.includes('😂') || question.includes('شوخی')) {
      console.log('😄 Fox humor increased from dataset');
    }
  }
  
  // بارگذاری مجدد دیتاست‌ها
  reloadDatasets() {
    this.learnedResponses.clear();
    this.datasets = [];
    this.loadDatasets();
    console.log('🔄 Datasets reloaded successfully');
  }
  
  // ذخیره پاسخ جدید در فایل
  saveNewResponse(question, answer) {
    try {
      const newEntry = { q: question, a: answer, learned_at: new Date() };
      const learnedPath = path.join(__dirname, '..', 'datasets', 'learned_responses.json');
      
      let learnedData = [];
      if (fs.existsSync(learnedPath)) {
        learnedData = JSON.parse(fs.readFileSync(learnedPath, 'utf8'));
      }
      
      learnedData.push(newEntry);
      fs.writeFileSync(learnedPath, JSON.stringify(learnedData, null, 2));
      
      console.log(`💾 New response saved: ${question} -> ${answer}`);
    } catch (error) {
      console.error('❌ Error saving response:', error);
    }
  }
  
  // آمار دیتاست‌ها
  getStats() {
    return {
      total_datasets: this.datasets.length,
      total_responses: this.learnedResponses.size,
      datasets: this.datasets.map(d => ({
        name: d.name,
        entries: d.data.length,
        loaded_at: d.loaded_at
      }))
    };
  }
  
  // جستجو در موضوعات
  searchByTopic(topic) {
    const results = [];
    const topicLower = topic.toLowerCase();
    
    for (let [question, answer] of this.learnedResponses) {
      if (question.includes(topicLower) || answer.toLowerCase().includes(topicLower)) {
        results.push({ question, answer });
      }
    }
    
    return results.slice(0, 5); // فقط 5 نتیجه اول
  }
}

module.exports = DatasetLearning;
