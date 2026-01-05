// Complete Relationship Management System with Database
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class RelationshipManager {
  constructor() {
    this.relationships = new Map();
    this.mainUser = 'master_hamed';
    this.currentActiveUser = 'master_hamed';
    this.lastActivity = new Map();
    this.inactivityTimeout = 3 * 60 * 1000; // 3 minutes
    
    // Initialize database
    this.initializeDatabase();
    
    this.startInactivityChecker();
  }
  
  async initializeDatabase() {
    const dbPath = path.join(__dirname, '../data/database/personal_ai.db');
    this.db = new sqlite3.Database(dbPath);
    
    // Create relationships table
    await this.runQuery(`
      CREATE TABLE IF NOT EXISTS relationships (
        user_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        relationship TEXT NOT NULL,
        intimacy INTEGER DEFAULT 5,
        trust_level INTEGER DEFAULT 1,
        is_master INTEGER DEFAULT 0,
        interactions INTEGER DEFAULT 0,
        connected_to_master INTEGER DEFAULT 1,
        temp INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Load existing relationships
    await this.loadRelationshipsFromDB();
    
    // Ensure master exists
    await this.ensureMasterExists();
    
    console.log('✅ Relationship database initialized');
  }
  
  runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  }
  
  getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
  
  allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
  
  async loadRelationshipsFromDB() {
    try {
      const relationships = await this.allQuery('SELECT * FROM relationships');
      relationships.forEach(rel => {
        this.relationships.set(rel.user_id, {
          name: rel.name,
          relationship: rel.relationship,
          intimacy: rel.intimacy,
          trust_level: rel.trust_level,
          isMaster: rel.is_master === 1,
          interactions: rel.interactions || 0,
          connectedToMaster: rel.connected_to_master === 1,
          temp: rel.temp === 1,
          created_at: rel.created_at,
          last_interaction: rel.last_interaction
        });
      });
      console.log(`✅ Loaded ${relationships.length} relationships from database`);
    } catch (error) {
      console.error('❌ Error loading relationships:', error);
    }
  }
  
  async ensureMasterExists() {
    if (!this.relationships.has('master_hamed')) {
      await this.saveRelationship('master_hamed', {
        name: 'حامد',
        relationship: 'master',
        intimacy: 10,
        trust_level: 10,
        isMaster: true,
        interactions: 0,
        connectedToMaster: true,
        temp: false
      });
    }
  }
  
  async saveRelationship(userId, relationshipData) {
    try {
      await this.runQuery(`
        INSERT OR REPLACE INTO relationships 
        (user_id, name, relationship, intimacy, trust_level, is_master, interactions, 
         connected_to_master, temp, last_interaction)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        userId,
        relationshipData.name,
        relationshipData.relationship,
        relationshipData.intimacy,
        relationshipData.trust_level,
        relationshipData.isMaster ? 1 : 0,
        relationshipData.interactions || 0,
        relationshipData.connectedToMaster ? 1 : 0,
        relationshipData.temp ? 1 : 0,
        new Date().toISOString()
      ]);
      
      // Update memory
      this.relationships.set(userId, relationshipData);
      
      console.log(`💾 Saved relationship: ${relationshipData.name} (${relationshipData.relationship})`);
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
  
  async recordActivity(userId) {
    if (this.relationships.has(userId)) {
      const user = this.relationships.get(userId);
      user.interactions = (user.interactions || 0) + 1;
      user.last_interaction = new Date();
      
      // Trust level growth
      if (user.trust_level < 10) {
        const newTrustLevel = Math.min(10, Math.floor(user.interactions / 5) + 1);
        if (newTrustLevel > user.trust_level) {
          user.trust_level = newTrustLevel;
          console.log(`📈 Trust level increased for ${user.name}: ${user.trust_level}/10`);
        }
      }
      
      // Save to database
      await this.saveRelationship(userId, user);
    }
    
    this.lastActivity.set(userId, Date.now());
  }
  
  setActiveUser(userId) {
    this.currentActiveUser = userId;
    this.recordActivity(userId);
  }
  
  // User identification with database persistence
  async identifyUser(message, userId) {
    await this.recordActivity(userId);
    
    const masterUserId = 'master_hamed';
    
    // Check existing user
    const existingUser = this.relationships.get(userId);
    if (existingUser && existingUser.relationship && existingUser.relationship !== 'guest' && !existingUser.temp) {
      this.setActiveUser(masterUserId);
      return null;
    }
    
    // Real introduction detection
    const realIntroduction = (
      message.includes('اسم من') ||
      message.includes('نام من') ||
      (message.includes('من') && message.includes('هستم')) ||
      (message.includes('من') && message.includes('ام') && message.length < 20)
    );
    
    if (realIntroduction) {
      let name = null;
      
      // Extract name
      if (message.includes('من') && message.includes('هستم')) {
        const match = message.match(/من\\s+(.+?)\\s+هستم/);
        if (match) name = match[1].trim();
      } else if (message.includes('من') && (message.includes('ام') || message.includes('م'))) {
        const match = message.match(/من\\s+(.+)/);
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
        await this.saveRelationship(userId, {
          name: 'حامد',
          relationship: 'master',
          intimacy: 10,
          trust_level: 10,
          isMaster: true,
          connectedToMaster: true,
          temp: false
        });
        
        this.setActiveUser('master_hamed');
        return `سلام حامد عزیز! 😊\\nخوشحالم که تو رو میبینم. تو سازنده و مستر منی!\\nچطور میتونم کمکت کنم؟ 🦊💙`;
      }
      
      if (name && !name.includes('حامد')) {
        await this.saveRelationship(userId, {
          name: name,
          relationship: 'guest',
          intimacy: 3,
          trust_level: 1,
          connectedToMaster: true,
          temp: true
        });
        
        return `سلام ${name}! من Fox هستم، دستیار حامد.\\nهمه چیز از طریق پروفایل حامد (مستر اصلی) پردازش میشه.\\nچه نسبتی با حامد داری؟`;
      }
    }
    
    this.setActiveUser(masterUserId);
    return null;
  }
  
  // Handle relationship response with database
  async handleRelationshipResponse(message, userId) {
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
    
    // Save relationship to database
    await this.saveRelationship(userId, {
      name: user.name,
      relationship: relationship,
      intimacy: intimacy,
      trust_level: intimacy,
      connectedToMaster: true,
      temp: false
    });
    
    return `متوجه شدم که ${user.name} ${relationship} حامد هست.\\nاز این به بعد همه چیز از طریق پروفایل حامد پردازش میشه! 🦊`;
  }
  
  // Get relationships report
  getRelationshipsReport() {
    const totalUsers = this.relationships.size;
    const masterUser = this.relationships.get('master_hamed');
    
    let report = `👥 **گزارش روابط:**\\n\\n`;
    report += `**کاربر اصلی:** ${masterUser ? masterUser.name : 'حامد'} (Master)\\n`;
    report += `**تعداد کل افراد:** ${totalUsers}\\n\\n`;
    report += `**لیست روابط:**\\n`;
    
    this.relationships.forEach((user, userId) => {
      const interactions = user.interactions || 0;
      const trustLevel = user.trust_level || 1;
      report += `• ${user.name} (${user.relationship}) - ${interactions} تعامل - اعتماد: ${trustLevel}/10\\n`;
    });
    
    return report;
  }
  
  personalizeResponseByRelationship(response, userId) {
    return response;
  }
  
  getMainUserName() {
    return 'حامد';
  }
}

module.exports = RelationshipManager;
