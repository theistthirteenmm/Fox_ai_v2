const fs = require('fs');

// Read server.js
let content = fs.readFileSync('server.js', 'utf8');

// Find and replace the status command
const oldStatusPattern = /if \(cmd === '\/status'\) \{[\s\S]*?return `🦊 \*\*وضعیت Fox AI\*\*[\s\S]*?`;[\s\S]*?\}/;

const newStatusCode = `if (cmd === '/status') {
    try {
      // آمار واقعی از دیتابیس
      const dbStats = await database.getStats();
      const datasetStats = datasetLearning.getStats();
      
      return \`🦊 **وضعیت Fox AI**

**🤖 سیستم:**
• مدل: qwen2:7b (Ollama)
• وضعیت: فعال و آماده
• یادگیری: فعال
• حافظه: فعال

**📊 آمار واقعی:**
• کل مکالمات: \${dbStats.total_conversations}
• کل کاربران: \${dbStats.total_users}
• پاسخ‌های یادگیری شده: \${dbStats.total_learned}
• کاربران آنلاین: \${memory.stats.activeUsers}
• دیتاست‌ها: \${datasetStats.total_datasets}

**🧠 قابلیتها:**
• یادگیری هوشمند ✅
• حافظه دائمی ✅
• شخصیت تطبیقی ✅
• دسترسی اینترنت ✅
• پردازش دستورات ✅\`;
    } catch (error) {
      return \`❌ خطا در دریافت آمار: \${error.message}\`;
    }
  }`;

content = content.replace(oldStatusPattern, newStatusCode);

// Also update health endpoint
const oldHealthPattern = /stats: memory\.stats/;
const newHealthCode = `stats: {
      totalMessages: memory.stats.totalMessages,
      activeUsers: memory.stats.activeUsers,
      realStats: await database.getStats().catch(() => null)
    }`;

content = content.replace(oldHealthPattern, newHealthCode);

// Write back
fs.writeFileSync('server.js', content);
console.log('✅ Updated status command to use real database stats!');
console.log('🔄 Restart server to apply changes');
