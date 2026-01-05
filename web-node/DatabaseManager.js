// SQLite Database Manager for Fox AI
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class DatabaseManager {
  constructor() {
    this.dbPath = path.join(__dirname, '..', 'data', 'database', 'personal_ai.db');
    this.db = null;
    this.initDatabase();
  }
  
  // اتصال به دیتابیس
  initDatabase() {
    this.db = new sqlite3.Database(this.dbPath, (err) => {
      if (err) {
        console.error('❌ Database connection error:', err);
      } else {
        console.log('✅ Connected to SQLite database');
        this.createTables();
      }
    });
  }
  
  // ساخت جداول
  createTables() {
    // جدول مکالمات
    this.db.run(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        user_message TEXT NOT NULL,
        bot_response TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        importance INTEGER DEFAULT 1,
        category TEXT DEFAULT 'general'
      )
    `);
    
    // جدول کاربران
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        relationship TEXT DEFAULT 'user',
        trust_level INTEGER DEFAULT 5,
        interaction_count INTEGER DEFAULT 0,
        first_met DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_interaction DATETIME DEFAULT CURRENT_TIMESTAMP,
        personality_traits TEXT,
        interests TEXT,
        preferences TEXT
      )
    `);
    
    // جدول یادگیری Fox
    this.db.run(`
      CREATE TABLE IF NOT EXISTS fox_growth (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        age_days INTEGER DEFAULT 0,
        intelligence_level REAL DEFAULT 1.0,
        experience_points INTEGER DEFAULT 0,
        wisdom REAL DEFAULT 1.0,
        empathy REAL DEFAULT 1.0,
        knowledge REAL DEFAULT 1.0,
        humor REAL DEFAULT 1.0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // جدول دیتاست یادگیری
    this.db.run(`
      CREATE TABLE IF NOT EXISTS learned_responses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        category TEXT DEFAULT 'general',
        weight REAL DEFAULT 1.0,
        source TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('📊 Database tables initialized');
  }
  
  // ذخیره مکالمه
  saveConversation(userId, userMessage, botResponse, importance = 1, category = 'general') {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT INTO fox_conversations (user_id, user_message, bot_response, importance, category) 
         VALUES (?, ?, ?, ?, ?)`,
        [userId, userMessage, botResponse, importance, category],
        function(err) {
          if (err) {
            console.error('❌ Error saving conversation:', err);
            reject(err);
          } else {
            console.log(`💾 Conversation saved (ID: ${this.lastID})`);
            resolve(this.lastID);
          }
        }
      );
    });
  }
  
  // ذخیره/بروزرسانی کاربر
  saveUser(userId, userData) {
    return new Promise((resolve, reject) => {
      const {
        name, relationship = 'user', trust_level = 5,
        personality_traits = [], interests = [], preferences = {}
      } = userData;
      
      this.db.run(
        `INSERT OR REPLACE INTO users 
         (id, name, relationship, trust_level, personality_traits, interests, preferences, last_interaction)
         VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [
          userId, name, relationship, trust_level,
          JSON.stringify(personality_traits),
          JSON.stringify(interests),
          JSON.stringify(preferences)
        ],
        function(err) {
          if (err) {
            console.error('❌ Error saving user:', err);
            reject(err);
          } else {
            console.log(`👤 User saved: ${name}`);
            resolve();
          }
        }
      );
    });
  }
  
  // دریافت کاربر
  getUser(userId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        `SELECT * FROM users WHERE id = ?`,
        [userId],
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            if (row) {
              // تبدیل JSON strings به objects
              row.personality_traits = JSON.parse(row.personality_traits || '[]');
              row.interests = JSON.parse(row.interests || '[]');
              row.preferences = JSON.parse(row.preferences || '{}');
            }
            resolve(row);
          }
        }
      );
    });
  }
  
  // دریافت مکالمات اخیر
  getRecentConversations(userId, limit = 10) {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT * FROM conversations WHERE user_id = ? 
         ORDER BY timestamp DESC LIMIT ?`,
        [userId, limit],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
  
  // ذخیره رشد Fox
  saveFoxGrowth(growthData) {
    return new Promise((resolve, reject) => {
      const {
        age_days, intelligence_level, experience_points,
        wisdom, empathy, knowledge, humor
      } = growthData;
      
      this.db.run(
        `INSERT OR REPLACE INTO fox_growth 
         (id, age_days, intelligence_level, experience_points, wisdom, empathy, knowledge, humor, updated_at)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [age_days, intelligence_level, experience_points, wisdom, empathy, knowledge, humor],
        function(err) {
          if (err) {
            console.error('❌ Error saving Fox growth:', err);
            reject(err);
          } else {
            console.log('🦊 Fox growth saved');
            resolve();
          }
        }
      );
    });
  }
  
  // دریافت رشد Fox
  getFoxGrowth() {
    return new Promise((resolve, reject) => {
      this.db.get(
        `SELECT * FROM fox_growth WHERE id = 1`,
        (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
  
  // آمار کلی
  getStats() {
    return new Promise((resolve, reject) => {
      this.db.all(`
        SELECT 
          (SELECT COUNT(*) FROM fox_conversations) as total_conversations,
          (SELECT COUNT(*) FROM users) as total_users,
          (SELECT COUNT(*) FROM learned_responses) as total_learned
      `, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows[0]);
        }
      });
    });
  }
  
  // دریافت لیست همه کاربران
  getAllUsers() {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT user_id, MAX(created_at) as last_activity, COUNT(*) as conversation_count 
         FROM fox_conversations 
         GROUP BY user_id 
         ORDER BY last_activity DESC`,
        [],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
  
  // حذف کاربر و تمام داده‌هایش
  deleteUser(userId) {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        this.db.get(
          `SELECT COUNT(*) as count FROM fox_conversations WHERE user_id = ?`,
          [userId],
          (err, row) => {
            if (err) {
              reject(err);
              return;
            }
            
            if (row.count === 0) {
              resolve({ success: false });
              return;
            }
            
            const deletedConversations = row.count;
            
            this.db.run(
              `DELETE FROM fox_conversations WHERE user_id = ?`,
              [userId],
              function(err) {
                if (err) {
                  reject(err);
                } else {
                  resolve({
                    success: true,
                    deletedConversations: deletedConversations,
                    deletedData: `${deletedConversations} مکالمه`
                  });
                }
              }
            );
          }
        );
      });
    });
  }
  
  // دریافت لیست همه کاربران
  getAllUsers() {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT user_id, MAX(created_at) as last_activity, COUNT(*) as conversation_count 
         FROM fox_conversations 
         GROUP BY user_id 
         ORDER BY last_activity DESC`,
        [],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
  
  // حذف کاربر و تمام داده‌هایش
  deleteUser(userId) {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        this.db.get(
          `SELECT COUNT(*) as count FROM fox_conversations WHERE user_id = ?`,
          [userId],
          (err, row) => {
            if (err) {
              reject(err);
              return;
            }
            
            if (row.count === 0) {
              resolve({ success: false });
              return;
            }
            
            const deletedConversations = row.count;
            
            this.db.run(
              `DELETE FROM fox_conversations WHERE user_id = ?`,
              [userId],
              function(err) {
                if (err) {
                  reject(err);
                } else {
                  resolve({
                    success: true,
                    deletedConversations: deletedConversations,
                    deletedData: `${deletedConversations} مکالمه`
                  });
                }
              }
            );
          }
        );
      });
    });
  }
  getRecentConversations(userId, limit = 20, offset = 0) {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT user_message, bot_response, created_at as timestamp 
         FROM fox_conversations 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [userId, limit, offset],
        (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows || []);
          }
        }
      );
    });
  }
  
  // بستن اتصال
  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error('❌ Error closing database:', err);
        } else {
          console.log('✅ Database connection closed');
        }
      });
    }
  }
}

module.exports = DatabaseManager;
