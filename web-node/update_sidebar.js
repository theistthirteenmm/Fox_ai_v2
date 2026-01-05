const fs = require('fs');

// Read index.html
let content = fs.readFileSync('public/index.html', 'utf8');

// Find the internet section and replace it
const oldSection = `                <h4>🌐 اینترنت</h4>
                <button class="command-btn" onclick="sendQuickCommand('/ask چطور برنامهنویسی یاد بگیرم؟')">🤖 پرسش از AI</button>
                <button class="command-btn" onclick="sendQuickCommand('/news')">📰 اخبار</button>
                <button class="command-btn" onclick="sendQuickCommand('/weather تهران')">🌤️ آب و هوا</button>`;

const newSection = `                <h4>🌐 اینترنت</h4>
                <button class="command-btn" onclick="sendQuickCommand('/web آب و هوای تهران')">🌐 جستجو وب</button>
                <button class="command-btn" onclick="sendQuickCommand('/ask چطور برنامه‌نویسی یاد بگیرم؟')">🤖 پرسش از AI</button>
                
                <h4>🔧 مدیریت API</h4>
                <button class="command-btn" onclick="sendQuickCommand('/aiconfig')">⚙️ وضعیت API</button>
                <button class="command-btn" onclick="sendQuickCommand('/addapi')">🔑 اضافه کردن API</button>
                
                <h4>📁 مدیریت داده</h4>
                <button class="command-btn" onclick="sendQuickCommand('/import')">📥 وارد کردن JSON</button>
                <button class="command-btn" onclick="sendQuickCommand('/datasets')">📚 آمار دیتاست‌ها</button>
                <button class="command-btn" onclick="sendQuickCommand('/dbstats')">💾 آمار دیتابیس</button>
                
                <h4>⚙️ سیستم</h4>
                <button class="command-btn" onclick="sendQuickCommand('/restart')">🔄 ریست سیستم</button>`;

content = content.replace(oldSection, newSection);

// Write back
fs.writeFileSync('public/index.html', content);
console.log('✅ Sidebar updated with new command buttons!');
console.log('🔄 Refresh browser to see changes');
