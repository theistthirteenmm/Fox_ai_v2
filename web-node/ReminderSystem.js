// Reminder & Follow-up System
class ReminderSystem {
  constructor(database, personalMemory) {
    this.database = database;
    this.personalMemory = personalMemory;
    this.reminders = new Map();
    this.followUps = new Map();
    this.initializeReminderTables();
    this.startReminderChecker();
  }

  async initializeReminderTables() {
    try {
      await this.database.db.exec(`
        CREATE TABLE IF NOT EXISTS reminders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          reminder_text TEXT NOT NULL,
          reminder_time DATETIME NOT NULL,
          is_completed INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE TABLE IF NOT EXISTS follow_ups (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          topic TEXT NOT NULL,
          last_asked DATETIME NOT NULL,
          next_followup DATETIME NOT NULL,
          importance INTEGER DEFAULT 1
        );
      `);
    } catch (error) {
      console.log('Reminder tables already exist');
    }
  }

  // تشخیص درخواست یادآور
  detectReminderRequest(message) {
    const patterns = [
      /یادآوری کن|یادم بنداز|یادآور باش/,
      /فردا|پس‌فردا|هفته آینده|ماه آینده/,
      /ساعت (\d+)|(\d+) روز دیگه|(\d+) ساعت دیگه/
    ];

    for (let pattern of patterns) {
      if (pattern.test(message)) {
        return this.extractReminderDetails(message);
      }
    }
    return null;
  }

  // استخراج جزئیات یادآور
  extractReminderDetails(message) {
    let reminderTime = new Date();
    let reminderText = message;

    // تشخیص زمان
    if (message.includes('فردا')) {
      reminderTime.setDate(reminderTime.getDate() + 1);
    } else if (message.includes('پس‌فردا')) {
      reminderTime.setDate(reminderTime.getDate() + 2);
    } else if (message.includes('هفته آینده')) {
      reminderTime.setDate(reminderTime.getDate() + 7);
    }

    // تشخیص ساعت
    const hourMatch = message.match(/ساعت (\d+)/);
    if (hourMatch) {
      reminderTime.setHours(parseInt(hourMatch[1]), 0, 0, 0);
    }

    return {
      text: reminderText,
      time: reminderTime,
      extracted: true
    };
  }

  // ذخیره یادآور
  async saveReminder(userId, reminderText, reminderTime) {
    try {
      await this.database.db.run(
        'INSERT INTO reminders (user_id, reminder_text, reminder_time) VALUES (?, ?, ?)',
        [userId, reminderText, reminderTime.toISOString()]
      );
      
      return `✅ یادآور ثبت شد برای ${reminderTime.toLocaleDateString('fa-IR')} ساعت ${reminderTime.toLocaleTimeString('fa-IR')}`;
    } catch (error) {
      return '❌ خطا در ثبت یادآور';
    }
  }

  // تشخیص موضوعات برای پیگیری
  detectFollowUpTopics(message) {
    const topics = {
      project: ['پروژه', 'کار', 'تسک', 'کاری که'],
      health: ['دکتر', 'پزشک', 'درمان', 'دارو'],
      study: ['درس', 'امتحان', 'مطالعه', 'یادگیری'],
      personal: ['خانواده', 'دوست', 'رابطه', 'ملاقات']
    };

    for (let [topic, keywords] of Object.entries(topics)) {
      if (keywords.some(keyword => message.includes(keyword))) {
        return topic;
      }
    }
    return null;
  }

  // ذخیره موضوع برای پیگیری
  async saveFollowUp(userId, topic, message) {
    const nextFollowup = new Date();
    nextFollowup.setDate(nextFollowup.getDate() + 3); // 3 روز بعد پیگیری

    try {
      await this.database.db.run(
        'INSERT OR REPLACE INTO follow_ups (user_id, topic, last_asked, next_followup) VALUES (?, ?, CURRENT_TIMESTAMP, ?)',
        [userId, topic, nextFollowup.toISOString()]
      );
    } catch (error) {
      console.log('Error saving follow-up:', error);
    }
  }

  // بررسی یادآورها
  async checkReminders() {
    try {
      const now = new Date().toISOString();
      const dueReminders = await this.database.db.all(
        'SELECT * FROM reminders WHERE reminder_time <= ? AND is_completed = 0',
        [now]
      );

      if (dueReminders && Array.isArray(dueReminders)) {
        for (let reminder of dueReminders) {
          // علامت‌گذاری به عنوان انجام شده
          await this.database.db.run(
            'UPDATE reminders SET is_completed = 1 WHERE id = ?',
            [reminder.id]
          );

          // ذخیره برای ارسال به کاربر
          if (!this.reminders.has(reminder.user_id)) {
            this.reminders.set(reminder.user_id, []);
          }
          this.reminders.get(reminder.user_id).push(reminder.reminder_text);
        }
      }
    } catch (error) {
      console.log('Error checking reminders:', error.message);
    }
  }

  // بررسی پیگیری‌ها
  async checkFollowUps() {
    try {
      const now = new Date().toISOString();
      const dueFollowUps = await this.database.db.all(
        'SELECT * FROM follow_ups WHERE next_followup <= ?',
        [now]
      );

      if (dueFollowUps && Array.isArray(dueFollowUps)) {
        for (let followUp of dueFollowUps) {
          // به‌روزرسانی زمان پیگیری بعدی
          const nextTime = new Date();
          nextTime.setDate(nextTime.getDate() + 7); // هفته بعد
          
          await this.database.db.run(
            'UPDATE follow_ups SET next_followup = ? WHERE id = ?',
            [nextTime.toISOString(), followUp.id]
          );

          // ذخیره برای پیگیری
          if (!this.followUps.has(followUp.user_id)) {
            this.followUps.set(followUp.user_id, []);
          }
          this.followUps.get(followUp.user_id).push(followUp.topic);
        }
      }
    } catch (error) {
      console.log('Error checking follow-ups:', error.message);
    }
  }

  // دریافت یادآورهای کاربر
  getPendingReminders(userId) {
    const userReminders = this.reminders.get(userId) || [];
    this.reminders.delete(userId); // پاک کردن بعد از دریافت
    return userReminders;
  }

  // دریافت پیگیری‌های کاربر
  getPendingFollowUps(userId) {
    const userFollowUps = this.followUps.get(userId) || [];
    this.followUps.delete(userId); // پاک کردن بعد از دریافت
    return userFollowUps;
  }

  // شروع چکر خودکار
  startReminderChecker() {
    // هر دقیقه چک کن
    setInterval(() => {
      this.checkReminders();
      this.checkFollowUps();
    }, 60000);
  }

  // تولید پیام پیگیری
  generateFollowUpMessage(topic) {
    const messages = {
      project: 'سلام! چطوره پروژه‌ات؟ پیشرفت داشتی؟ 🚀',
      health: 'حالت چطوره؟ به دکتر رفتی؟ 🏥',
      study: 'درس‌هات چطوره؟ مطالعه می‌کنی؟ 📚',
      personal: 'چه خبر از خانواده و دوستات؟ 👨‍👩‍👧‍👦'
    };
    return messages[topic] || 'چه خبر؟ همه چی خوبه؟';
  }
}

module.exports = ReminderSystem;
