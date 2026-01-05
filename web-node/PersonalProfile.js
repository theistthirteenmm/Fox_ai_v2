// Personal Profile System for Fox AI
class PersonalProfileSystem {
  constructor() {
    this.userProfile = {
      name: '',
      personality: {
        traits: [],
        communication_style: '',
        interests: [],
        habits: [],
        preferences: {}
      },
      daily_routine: {},
      relationships: {},
      memories: [],
      interaction_count: 0,
      first_met: new Date(),
      last_interaction: new Date()
    };
    
    this.loadProfile();
  }
  
  // تحلیل شخصیت از مکالمات
  analyzePersonality(message) {
    const traits = {
      friendly: ['سلام', 'ممنون', 'متشکرم', 'عزیز'],
      curious: ['چرا', 'چطور', 'چی', 'کی', '؟'],
      technical: ['کد', 'برنامه', 'سیستم', 'تکنولوژی'],
      emotional: ['احساس', 'حس', 'خوشحال', 'ناراحت']
    };
    
    Object.keys(traits).forEach(trait => {
      if (traits[trait].some(word => message.includes(word))) {
        if (!this.userProfile.personality.traits.includes(trait)) {
          this.userProfile.personality.traits.push(trait);
        }
      }
    });
  }
  
  // ذخیره خاطرات مهم
  saveMemory(message, response, importance = 1) {
    this.userProfile.memories.push({
      timestamp: new Date(),
      user_message: message,
      fox_response: response,
      importance: importance,
      context: this.extractContext(message)
    });
    
    // نگه داشتن فقط 100 خاطره مهم
    if (this.userProfile.memories.length > 100) {
      this.userProfile.memories.sort((a, b) => b.importance - a.importance);
      this.userProfile.memories = this.userProfile.memories.slice(0, 100);
    }
  }
  
  extractContext(message) {
    // استخراج موضوعات مهم
    const topics = [];
    if (message.includes('کار') || message.includes('شغل')) topics.push('work');
    if (message.includes('خانواده') || message.includes('فامیل')) topics.push('family');
    if (message.includes('دوست')) topics.push('friends');
    return topics;
  }
  
  // بروزرسانی پروفایل
  updateProfile(message) {
    this.userProfile.interaction_count++;
    this.userProfile.last_interaction = new Date();
    this.analyzePersonality(message);
    
    // تشخیص علایق جدید
    const interests = ['برنامه‌نویسی', 'موسیقی', 'ورزش', 'فیلم', 'کتاب'];
    interests.forEach(interest => {
      if (message.includes(interest) && !this.userProfile.personality.interests.includes(interest)) {
        this.userProfile.personality.interests.push(interest);
      }
    });
  }
  
  // تولید پاسخ شخصی‌سازی شده
  personalizeResponse(response) {
    const name = this.userProfile.name || 'دوست عزیز';
    const traits = this.userProfile.personality.traits;
    
    if (traits.includes('friendly')) {
      response = response.replace(/سلام/g, `سلام ${name} عزیز`);
    }
    
    if (traits.includes('technical')) {
      response += '\n\n💡 اگه سوال فنی داری، خوشحال می‌شم کمکت کنم!';
    }
    
    return response;
  }
  
  saveProfile() {
    // در پروژه واقعی، این در دیتابیس ذخیره می‌شه
    console.log('Profile saved:', this.userProfile);
  }
  
  loadProfile() {
    // بارگذاری از دیتابیس
    console.log('Profile loaded');
  }
}

module.exports = PersonalProfileSystem;
