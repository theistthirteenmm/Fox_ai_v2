// Fox Age and Growth System
class FoxAgeSystem {
  constructor() {
    this.foxData = {
      birth_date: new Date(),
      age_in_days: 0,
      intelligence_level: 1,
      experience_points: 0,
      personality_development: {
        wisdom: 1,
        empathy: 1,
        knowledge: 1,
        humor: 1
      },
      milestones: []
    };
    
    this.loadFoxData();
    this.updateAge();
  }
  
  // گرفتن سن Fox به ماه
  getAgeInMonths() {
    return this.foxData.age_in_days; // هر روز = 1 ماه
  }
  
  // گرفتن سن Fox به صورت متن
  getAgeText() {
    const months = this.getAgeInMonths();
    if (months === 0) return "تازه متولد شده";
    if (months === 1) return "1 ماهه";
    if (months < 12) return `${months} ماهه`;
    
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    
    if (remainingMonths === 0) {
      return years === 1 ? "1 ساله" : `${years} ساله`;
    } else {
      return `${years} سال و ${remainingMonths} ماهه`;
    }
  }

  // محاسبه سن Fox (هر روز = 1 ماه)
  updateAge() {
    const now = new Date();
    const daysPassed = Math.floor((now - this.foxData.birth_date) / (1000 * 60 * 60 * 24));
    this.foxData.age_in_days = daysPassed;
    
    // هر روز = 1 ماه رشد
    const monthsOld = daysPassed;
    this.foxData.intelligence_level = Math.min(10, 1 + (monthsOld * 0.1));
  }
  
  // رشد از طریق تعامل
  growFromInteraction(message, response) {
    this.foxData.experience_points += 1;
    
    // رشد شخصیت بر اساس نوع تعامل
    if (message.includes('؟')) {
      this.foxData.personality_development.knowledge += 0.01;
    }
    
    if (message.includes('احساس') || message.includes('حس')) {
      this.foxData.personality_development.empathy += 0.01;
    }
    
    if (message.includes('شوخی') || message.includes('خنده')) {
      this.foxData.personality_development.humor += 0.01;
    }
    
    // چک کردن milestone ها
    this.checkMilestones();
    
    // ذخیره تغییرات
    this.saveFoxData();
  }
  
  checkMilestones() {
    const exp = this.foxData.experience_points;
    
    if (exp === 100 && !this.hasMilestone('first_hundred')) {
      this.addMilestone('first_hundred', '🎉 اولین 100 تعامل!');
    }
    
    if (exp === 500 && !this.hasMilestone('experienced')) {
      this.addMilestone('experienced', '🧠 Fox تجربه‌کار شد!');
    }
    
    if (this.foxData.age_in_days === 7 && !this.hasMilestone('one_week')) {
      this.addMilestone('one_week', '📅 Fox یک هفته‌ای شد! (معادل 7 ماه)');
    }
  }
  
  addMilestone(id, description) {
    this.foxData.milestones.push({
      id: id,
      description: description,
      achieved_at: new Date(),
      experience_at_time: this.foxData.experience_points
    });
  }
  
  hasMilestone(id) {
    return this.foxData.milestones.some(m => m.id === id);
  }
  
  // تولید پاسخ بر اساس سن و تجربه
  generateAgeBasedResponse(baseResponse) {
    const age = this.foxData.age_in_days;
    const wisdom = this.foxData.personality_development.wisdom;
    
    if (age < 1) {
      return `${baseResponse}\n\n🦊 من هنوز جوونم و دارم یاد می‌گیرم!`;
    } else if (age < 7) {
      return `${baseResponse}\n\n🦊 من ${age} روزه‌ام (معادل ${age} ماه) و هر روز باتجربه‌تر می‌شم!`;
    } else {
      return `${baseResponse}\n\n🦊 من الان ${age} روزه‌ام و خیلی تجربه کسب کردم! (${this.foxData.experience_points} تعامل)`;
    }
  }
  
  // گزارش وضعیت Fox
  getStatusReport() {
    return {
      age_days: this.foxData.age_in_days,
      age_equivalent_months: this.foxData.age_in_days,
      intelligence_level: this.foxData.intelligence_level.toFixed(1),
      experience_points: this.foxData.experience_points,
      personality: this.foxData.personality_development,
      recent_milestones: this.foxData.milestones.slice(-3)
    };
  }
  
  saveFoxData() {
    const fs = require('fs');
    const path = require('path');
    
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      const filePath = path.join(dataDir, 'fox_age.json');
      fs.writeFileSync(filePath, JSON.stringify(this.foxData, null, 2));
      console.log('💾 Fox age data saved');
    } catch (error) {
      console.log('❌ Error saving Fox age:', error.message);
    }
  }
  
  loadFoxData() {
    const fs = require('fs');
    const path = require('path');
    
    try {
      const filePath = path.join(__dirname, '..', 'data', 'fox_age.json');
      
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // تبدیل birth_date از string به Date
        if (data.birth_date) {
          data.birth_date = new Date(data.birth_date);
        }
        
        this.foxData = { ...this.foxData, ...data };
        console.log('📂 Fox age data loaded');
      } else {
        console.log('🆕 New Fox born! Creating age file...');
        this.saveFoxData();
      }
    } catch (error) {
      console.log('❌ Error loading Fox age:', error.message);
    }
  }
}

module.exports = FoxAgeSystem;
