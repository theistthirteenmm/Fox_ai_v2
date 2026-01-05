// Master-Centric Relationship Manager
class RelationshipManager {
  constructor(database = null) {
    this.database = database;
    this.relationships = new Map();
    this.mainUser = 'master_hamed';
    this.currentActiveUser = 'master_hamed';
    this.lastActivity = new Map();
    this.inactivityTimeout = 3 * 60 * 1000; // 3 minutes
    
    // Load relationships from database
    this.loadFromDatabase();
    
    // تنظیم حامد به عنوان مستر اصلی
    if (!this.relationships.has('master_hamed')) {
      this.relationships.set('master_hamed', {
        name: 'حامد',
        relationship: 'master',
        intimacy: 10,
        trust_level: 10,
        isMaster: true
      });
      this.saveToDatabase('master_hamed');
    }
    
    this.startInactivityChecker();
  }
  
  async loadFromDatabase() {
    if (!this.database) return;
    
    try {
      const users = await this.database.getAllUsers();
      users.forEach(user => {
        this.relationships.set(user.id, {
          name: user.name,
          relationship: user.relationship,
          intimacy: user.trust_level,
          trust_level: user.trust_level,
          isMaster: user.relationship === 'master',
          interactions: user.interaction_count || 0
        });
      });
      console.log(`✅ Loaded ${users.length} relationships from database`);
    } catch (error) {
      console.log('📝 No existing relationships, starting fresh');
    }
  }
  
  async saveToDatabase(userId) {
    if (!this.database) return;
    
    const user = this.relationships.get(userId);
    if (!user) return;
    
    try {
      await this.database.saveUser(userId, {
        name: user.name,
        relationship: user.relationship,
        trust_level: user.trust_level
      });
      console.log(`💾 Saved relationship: ${user.name} (${user.relationship})`);
    } catch (error) {
      console.error('❌ Error saving relationship:', error);
    }
  }
  
  startInactivityChecker() {
    setInterval(() => {
      if (this.currentActiveUser !== 'master_hamed') {
        const lastActivity = this.lastActivity.get(this.currentActiveUser);
        if (lastActivity && Date.now() - lastActivity > this.inactivityTimeout) {
          console.log(`🔄 Auto-switching back to master due to inactivity`);
          this.currentActiveUser = 'master_hamed';
        }
      }
    }, 30000);
  }
  
  recordActivity(userId) {
    // ثبت فعالیت و رشد اعتماد
    if (this.relationships.has(userId)) {
      const user = this.relationships.get(userId);
      user.interactions = (user.interactions || 0) + 1;
      user.last_interaction = new Date();
      
      // رشد تدریجی اعتماد (از 1 تا 10)
      if (user.trust_level < 10) {
        // هر 5 تعامل، اعتماد 1 واحد افزایش می‌یابد
        const newTrustLevel = Math.min(10, Math.floor(user.interactions / 5) + 1);
        if (newTrustLevel > user.trust_level) {
          user.trust_level = newTrustLevel;
          console.log(`📈 Trust level increased for ${user.name}: ${user.trust_level}/10`);
        }
      }
      
      // ذخیره در دیتابیس
      this.saveToDatabase(userId);
    }
    
    this.lastActivity.set(userId, Date.now());
  }
  
  setActiveUser(userId) {
    this.currentActiveUser = userId;
    this.recordActivity(userId);
  }
  
  getActiveUser() {
    return 'master_hamed'; // همیشه مستر
  }
  
  // تشخیص معرفی شخص جدید
  detectPersonIntroduction(message) {
    const introPatterns = [
      /^من\s+([آ-ی\w]+)م$/u,           // "من رادینم"
      /^اسمم\s+([آ-ی\w]+)$/u,          // "اسمم رادین"
      /^اسم من\s+([آ-ی\w]+)$/u,        // "اسم من رادین"
      /^نامم\s+([آ-ی\w]+)$/u,          // "نامم رادین"
      /^من\s+([آ-ی\w]+)\s+هستم$/u,    // "من رادین هستم"
      /^سلام من\s+([آ-ی\w]+)م$/u       // "سلام من رادینم"
    ];
    
    const message_clean = message.toLowerCase().trim();
    
    for (let pattern of introPatterns) {
      const match = message_clean.match(pattern);
      if (match) {
        return {
          isIntroduction: true,
          name: match[1],
          originalMessage: message
        };
      }
    }
    
    return null;
  }
  
  // سوییچ به کاربر جدید
  switchToUser(name, currentUserId) {
    const userId = `user_${name.toLowerCase()}`;
    
    // اضافه کردن کاربر جدید اگر وجود نداره
    if (!this.relationships.has(userId)) {
      this.relationships.set(userId, {
        name: name,
        relationship: 'friend',
        intimacy: 5,
        trust_level: 5,
        isMaster: false,
        created_at: new Date()
      });
      console.log(`👤 New user registered: ${name} (${userId})`);
    }
    
    // سوییچ به کاربر جدید
    this.setActiveUser(userId);
    
    const userInfo = this.relationships.get(userId);
    
    return {
      success: true,
      newUserId: userId,
      message: `سلام ${name}! 😊 خوشحالم که آشنا شدیم. من Fox هستم، دستیار هوش مصنوعی شما.\n\n🦊 حالا روی پروفایل شما تنظیم شدم و تمام مکالمات ما ذخیره می‌شه.\n\n💙 چطور می‌تونم کمکتون کنم؟`
    };
  }
  
  // تشخیص کاربر - همیشه به مستر متصل
  async identifyUser(message, userId) {
    this.recordActivity(userId);
    
    // همیشه به مستر وصل کن
    const masterUserId = 'master_hamed';
    
    // چک کن اگر کاربر قبلاً ثبت شده و رابطه‌ش مشخص هست
    const existingUser = this.relationships.get(userId);
    if (existingUser && existingUser.relationship && existingUser.relationship !== 'guest' && !existingUser.temp) {
      // کاربر قبلاً ثبت شده، نیازی به سوال نیست
      this.setActiveUser(masterUserId);
      return null;
    }
    
    // اگر کسی خودش رو معرفی کرد، اطلاعاتش رو ذخیره کن
    const realIntroduction = (
      message.includes('اسم من') ||
      message.includes('نام من') ||
      (message.includes('من') && message.includes('هستم')) ||
      (message.includes('من') && message.includes('ام') && message.length < 20)
    );
    
    console.log('🔍 Introduction check:', { message, realIntroduction });
    
    if (realIntroduction) {
      let name = null;
      // استخراج نام از جملات مختلف
      if (message.includes('من') && message.includes('هستم')) {
        const match = message.match(/من\s+(.+?)\s+هستم/);
        if (match) {
          name = match[1].trim();
        }
      } else if (message.includes('من') && (message.includes('ام') || message.includes('م'))) {
        const match = message.match(/من\s+(.+)/);
        if (match) {
          let extracted = match[1].trim();
          if (extracted.endsWith('ام')) {
            name = extracted.slice(0, -2);
          } else if (extracted.endsWith('م') && extracted.length > 2) {
            name = extracted.slice(0, -1);
          }
        }
      }
      
      if (name && name.includes('حامد')) {
        // اگر حامد خودش رو معرفی کرد، مستقیماً به مستر وصل کن
        this.relationships.set(userId, {
          name: 'حامد',
          relationship: 'master',
          intimacy: 10,
          trust_level: 10,
          connectedToMaster: true,
          temp: false
        });
        this.setActiveUser('master_hamed');
        return `سلام حامد عزیز! 😊\nخوشحالم که تو رو میبینم. تو سازنده و مستر منی!\nچطور میتونم کمکت کنم؟ 🦊💙`;
      }
      
      if (name && !name.includes('حامد')) {
        // ذخیره اطلاعات مهمان ولی همیشه به مستر وصل
        this.relationships.set(userId, {
          name: name,
          relationship: 'guest',
          intimacy: 3,
          trust_level: 1, // شروع از غریبه
          connectedToMaster: true,
          temp: true
        });
        return `سلام ${name}! من Fox هستم، دستیار حامد.\nهمه چیز از طریق پروفایل حامد (مستر اصلی) پردازش می‌شه.\nچه نسبتی با حامد داری؟`;
      }
    }
    
    // همیشه مستر فعال باشه
    this.setActiveUser(masterUserId);
    return null;
  }
  
  // شخصیسازی پاسخ - همیشه بر اساس مستر
  personalizeResponseByRelationship(response, userId) {
    // همیشه به عنوان حامد پاسخ بده
    return response;
  }
  
  getMainUserName() {
    return 'حامد';
  }
  
  // پردازش رابطه - ذخیره اطلاعات ولی به مستر وصل
  handleRelationshipResponse(message, userId) {
    const user = this.relationships.get(userId);
    if (!user || !user.temp) return null;
    
    let relationship = 'دوست';
    let intimacy = 5;
    
    const msg = message.toLowerCase();
    
    if (msg.includes('همسر')) { relationship = 'همسر'; intimacy = 10; }
    else if (msg.includes('پسر')) { relationship = 'پسر'; intimacy = 10; }
    else if (msg.includes('دختر')) { relationship = 'دختر'; intimacy = 10; }
    else if (msg.includes('مادر')) { relationship = 'مادر'; intimacy = 10; }
    else if (msg.includes('پدر')) { relationship = 'پدر'; intimacy = 10; }
    else if (msg.includes('برادر')) { relationship = 'برادر'; intimacy = 9; }
    else if (msg.includes('خواهر')) { relationship = 'خواهر'; intimacy = 9; }
    else if (msg.includes('دوست صمیمی')) { relationship = 'دوست صمیمی'; intimacy = 8; }
    else if (msg.includes('دوست')) { relationship = 'دوست'; intimacy = 6; }
    else if (msg.includes('همکار')) { relationship = 'همکار'; intimacy = 4; }
    
    // ذخیره رابطه ولی همیشه به مستر وصل
    this.relationships.set(userId, {
      name: user.name,
      relationship: relationship,
      intimacy: intimacy,
      trust_level: intimacy,
      connectedToMaster: true,
      temp: false
    });
    
    return `متوجه شدم که ${user.name} ${relationship} حامد هست.\nاز این به بعد همه چیز از طریق پروفایل حامد پردازش می‌شه! 🦊`;
  }
  
  // تغییر نام - فقط برای مستر
  checkNameChangeRequest(message, userId) {
    // فقط مستر می‌تونه اسم تغییر بده
    if (userId !== 'master_hamed') return null;
    
    const patterns = [
      /اسم من رو به (.+) تغییر بده/,
      /اسمم رو (.+) بذار/,
      /من رو (.+) صدا کن/
    ];
    
    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        const newName = match[1].trim();
        this.relationships.get('master_hamed').name = newName;
        return `اسم مستر از "حامد" به "${newName}" تغییر کرد! ✅`;
      }
    }
    
    return null;
  }
  
  // سوییچ کاربر - غیرفعال (همیشه مستر)
  checkUserSwitchRequest(message, userId) {
    return null; // سوییچ غیرفعال
  }
  
  handleUserIdentificationResponse(message, userId) {
    return null; // غیرفعال
  }
  
  getRelationshipsReport() {
    const relationships = Array.from(this.relationships.values());
    return {
      total_users: this.relationships.size,
      main_user: 'حامد (Master)',
      active_user: 'حامد (همیشه فعال)',
      relationships: relationships.map(r => ({
        name: r.name,
        relationship: r.relationship,
        intimacy: r.intimacy,
        trust_level: r.trust_level || 1, // پیش‌فرض غریبه
        interactions: r.interactions || 0,
        isMaster: r.isMaster || false,
        connectedToMaster: r.connectedToMaster || false
      }))
    };
  }
}

module.exports = RelationshipManager;
