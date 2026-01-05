const fs = require('fs');

// Read server.js
let content = fs.readFileSync('server.js', 'utf8');

// Find and replace the help command
const helpStart = content.indexOf("if (cmd === '/help') {");
const helpEnd = content.indexOf('  }', helpStart) + 4;

const oldHelp = content.substring(helpStart, helpEnd);

const newHelp = `if (cmd === '/help') {
    return \`🦊 **راهنمای Fox AI**

**📊 دستورات اطلاعات:**
• \\\`/help\\\` - این راهنما
• \\\`/status\\\` - وضعیت کامل سیستم  
• \\\`/dbstats\\\` - آمار دیتابیس

**🌐 دستورات اینترنت:**
• \\\`/web <سوال>\\\` - جستجو در اینترنت
• \\\`/ask <سوال>\\\` - پرسش از هوش مصنوعی دیگر

**🔧 مدیریت API:**
• \\\`/aiconfig\\\` - وضعیت API ها
• \\\`/addapi\\\` - راهنمای اضافه کردن API
• \\\`/setkey <نوع> <key>\\\` - اضافه کردن API Key

**📁 مدیریت داده:**
• \\\`/import <فایل>\\\` - وارد کردن مکالمات JSON
• \\\`/datasets\\\` - آمار دیتاست‌ها
• \\\`/reload\\\` - بارگذاری مجدد دیتاست‌ها

**⚙️ سیستم:**
• \\\`/restart\\\` - راه‌اندازی مجدد سرور

💡 **نکته:** می‌توانید بدون \\\`/\\\` هم صحبت کنید!
🤖 **مثال:** "از هوش مصنوعی بپرس..." یا "سرچ کن..."\`;
  }`;

content = content.replace(oldHelp, newHelp);

// Write back
fs.writeFileSync('server.js', content);
console.log('✅ Help command updated with better formatting!');
console.log('🔄 Restart server to apply changes');
